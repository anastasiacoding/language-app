// On-device speech recognition with Whisper (transformers.js), used on iPhone where Safari's own
// speech recognition goes deaf after the first recording on a page (iOS 27 WebKit bug).
// Free: the model and engine (about 60 MB) is downloaded once from Hugging Face and kept in the browser cache.
// The voice never leaves the phone.

import type { Recorder } from "./speech";

const MODEL = "Xenova/whisper-tiny";
const READY_KEY = "fl-whisper-ready";

let pipe: Promise<any> | null = null;

/** True once the model has been downloaded on this device (it stays in the browser cache). */
export const whisperReady = () => {
  try {
    return localStorage.getItem(READY_KEY) === "1";
  } catch {
    return false;
  }
};

/** Downloads (first time) and loads the model. onProgress gets 0–100. */
export function loadWhisper(onProgress?: (pct: number) => void): Promise<any> {
  if (pipe) return pipe;
  const files: Record<string, { loaded: number; total: number }> = {};
  pipe = (async () => {
    const { pipeline, env } = await import("@huggingface/transformers");
    env.allowLocalModels = false;
    env.useBrowserCache = true;
    const p = await pipeline("automatic-speech-recognition", MODEL, {
      dtype: "q8",
      device: "wasm",
      progress_callback: (e: any) => {
        if (e.status === "progress" && e.file) {
          files[e.file] = { loaded: e.loaded ?? 0, total: e.total ?? 0 };
          const loaded = Object.values(files).reduce((a, f) => a + f.loaded, 0);
          const total = Object.values(files).reduce((a, f) => a + f.total, 0);
          if (total) onProgress?.(Math.min(99, Math.round((loaded / total) * 100)));
        }
      },
    });
    try {
      localStorage.setItem(READY_KEY, "1");
    } catch {
      /* private mode */
    }
    onProgress?.(100);
    return p;
  })();
  pipe.catch(() => {
    pipe = null;
  });
  return pipe;
}

/** Decodes a recorded blob and resamples it to 16 kHz mono, the input Whisper expects. */
async function toPcm16k(blob: Blob): Promise<Float32Array> {
  const buf = await blob.arrayBuffer();
  const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext;
  const ctx = new Ctx();
  const decoded: AudioBuffer = await ctx.decodeAudioData(buf);
  ctx.close?.();
  const frames = Math.ceil(decoded.duration * 16000);
  const off = new OfflineAudioContext(1, Math.max(frames, 1), 16000);
  const src = off.createBufferSource();
  src.buffer = decoded;
  src.connect(off.destination);
  src.start();
  const out = await off.startRendering();
  return out.getChannelData(0);
}

let trace: string[] = [];
let t0 = 0;
const mark = (m: string) => trace.push(`${m} ${((Date.now() - t0) / 1000).toFixed(1)}s`);
/** What happened during the last recording, for the "didn't catch" message. */
export const whisperTrace = () => trace.join(" · ");

/**
 * Records with the microphone and transcribes with Whisper when stopped. Same shape as startRecognition:
 * stop() resolves with the text. onLevel reports the input volume (0–1) so the screen can show it hears you.
 *
 * iPhone can hand the page a dead microphone (every sample exactly zero, or a "muted" track), for example
 * after the page has spoken a word aloud. A real microphone always picks up a little noise, so a perfectly
 * flat signal for 1.5 s means it is dead: we drop it and open the microphone again (up to 3 times).
 */
export function startWhisperRecording(lang: "en" | "fr", onLevel: (level: number) => void, onError: (msg: string) => void, onTranscribing?: () => void): Recorder {
  trace = [];
  t0 = Date.now();
  const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext;
  // created right in the tap, so iPhone lets it run
  const ctx: AudioContext = new Ctx();
  ctx.resume?.().catch(() => undefined);
  try {
    if (window.speechSynthesis?.speaking || window.speechSynthesis?.pending) {
      window.speechSynthesis.cancel();
      mark("voice off");
    }
  } catch {
    /* no speech synthesis */
  }
  const an = ctx.createAnalyser();
  an.fftSize = 512;
  const data = new Uint8Array(an.fftSize);

  let stream: MediaStream | null = null;
  let rec: MediaRecorder | null = null;
  let src: MediaStreamAudioSourceNode | null = null;
  let raf = 0;
  let aborted = false;
  let tries = 0;
  let reopening: Promise<void> | null = null;
  let flatSince = Date.now();
  let heard = false;
  let ran = false;
  let peak = 0;
  const chunks: Blob[] = [];

  const release = () => {
    try {
      if (rec && rec.state !== "inactive") rec.stop();
    } catch {
      /* already stopped */
    }
    stream?.getTracks().forEach((t) => t.stop());
    try {
      src?.disconnect();
    } catch {
      /* not connected */
    }
  };

  const open = async () => {
    tries++;
    try {
      // no voice processing: iPhone's echo cancelling can gate quiet moments to pure zeros
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } });
    } catch {
      onError("Microphone access was blocked. Allow it for this site in your browser settings, then try again.");
      throw new Error("no mic");
    }
    if (aborted) return release();
    const track = stream.getAudioTracks()[0];
    mark(`mic${tries}${track?.muted ? " muted" : ""}`);
    track?.addEventListener("mute", () => {
      if (stream?.getAudioTracks()[0] !== track) return;
      mark("mute");
      reopen();
    });
    chunks.length = 0; // nothing useful came from the previous (dead) microphone
    const r = new MediaRecorder(stream);
    r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    r.start(1000);
    rec = r;
    src = ctx.createMediaStreamSource(stream);
    src.connect(an);
    flatSince = Date.now();
    if (track?.muted) reopen();
  };

  const reopen = () => {
    if (reopening || aborted || heard || tries >= 3) return;
    mark("reopen");
    release();
    reopening = new Promise((r) => setTimeout(r, 300))
      .then(open)
      .catch(() => undefined)
      .finally(() => (reopening = null));
  };

  const started = open();
  started.catch(() => undefined);

  const tick = () => {
    if (ctx.state === "running") {
      ran = true;
      an.getByteTimeDomainData(data);
      let sum = 0;
      let flat = true;
      for (const v of data) {
        if (v !== 128) flat = false;
        sum += (v - 128) * (v - 128);
      }
      const level = Math.min(1, Math.sqrt(sum / data.length) / 40);
      peak = Math.max(peak, level);
      if (level > 0.08) heard = true;
      if (!flat || !rec) flatSince = Date.now();
      else if (Date.now() - flatSince > 1500) reopen();
      onLevel(level);
    } else ctx.resume?.().catch(() => undefined);
    raf = requestAnimationFrame(tick);
  };
  tick();

  const cleanup = () => {
    cancelAnimationFrame(raf);
    release();
    ctx.close?.().catch(() => undefined);
  };

  return {
    stop: async () => {
      try {
        await started;
      } catch {
        cleanup();
        return "";
      }
      if (reopening) await reopening;
      mark(`stop peak ${peak.toFixed(2)}${ran ? "" : " meter off"}`);
      const r = rec;
      if (!r) {
        cleanup();
        return "";
      }
      if (r.state !== "inactive") {
        const done = new Promise<void>((res) => (r.onstop = () => res()));
        r.stop();
        await done;
      }
      cleanup();
      const bytes = chunks.reduce((a, c) => a + c.size, 0);
      mark(`${Math.round(bytes / 1024)} KB`);
      if (aborted || !bytes) return "";
      // the meter worked and never moved: the phone gave us silence, Whisper would only invent words
      if (ran && peak < 0.01) return "";
      onTranscribing?.();
      try {
        const audio = await toPcm16k(new Blob(chunks, { type: r.mimeType || "audio/mp4" }));
        mark(`${(audio.length / 16000).toFixed(1)}s audio`);
        const asr = await loadWhisper();
        const out = await asr(audio, {
          language: lang === "fr" ? "french" : "english",
          task: "transcribe",
          chunk_length_s: 30,
          stride_length_s: 5,
        });
        const text = String(Array.isArray(out) ? out.map((o: any) => o.text).join(" ") : out.text ?? "").trim();
        mark(`${text.length} chars`);
        return text;
      } catch (e) {
        mark("error " + String((e as Error)?.message ?? e).slice(0, 40));
        onError(`Couldn’t understand the recording. Try again, or type your answer. (Mic log: ${whisperTrace()})`);
        return "";
      }
    },
    abort: () => {
      aborted = true;
      cleanup();
    },
  };
}
