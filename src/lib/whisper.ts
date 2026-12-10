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

// One microphone for the whole text session. iPhone often hands a new page a dead microphone when it is
// opened again soon after being closed, so we open it once and keep it until the screen is left.
let shared: MediaStream | null = null;
let deadStreak = 0;
const live = (s: MediaStream | null) => !!s && s.getAudioTracks().some((t) => t.readyState === "live");

async function getMic(): Promise<MediaStream> {
  if (live(shared) && !shared!.getAudioTracks()[0].muted) return shared!;
  releaseMic();
  shared = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } });
  return shared;
}

/** Closes the microphone (when leaving the text screen). */
export function releaseMic() {
  shared?.getTracks().forEach((t) => t.stop());
  shared = null;
}

/** The microphone stayed dead after several tries: only reloading the page brings it back. */
export const micStuck = () => deadStreak >= 2;

/**
 * Records with the microphone and transcribes with Whisper when stopped. Same shape as startRecognition:
 * stop() resolves with the text. onLevel reports the input volume (0–1) so the screen can show it hears you.
 * A microphone that gives no data or a perfectly flat signal for 2 s is dead: it is closed and opened
 * again once, after a pause (opening it again right away gives another dead one on iPhone).
 */
export function startWhisperRecording(lang: "en" | "fr", onLevel: (level: number) => void, onError: (msg: string) => void, onTranscribing?: () => void): Recorder {
  trace = [];
  t0 = Date.now();
  const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext;
  const ctx: AudioContext = new Ctx(); // created right in the tap, so iPhone lets it run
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

  let rec: MediaRecorder | null = null;
  let src: MediaStreamAudioSourceNode | null = null;
  let raf = 0;
  let aborted = false;
  let tries = 0;
  let reopening: Promise<void> | null = null;
  let since = Date.now();
  let flatSince = Date.now();
  let heard = false;
  let ran = false;
  let peak = 0;
  const chunks: Blob[] = [];
  const bytes = () => chunks.reduce((a, c) => a + c.size, 0);

  const stopRec = () => {
    try {
      if (rec && rec.state !== "inactive") rec.stop();
    } catch {
      /* already stopped */
    }
    try {
      src?.disconnect();
    } catch {
      /* not connected */
    }
  };

  const open = async () => {
    tries++;
    let stream: MediaStream;
    const reused = live(shared);
    try {
      stream = await getMic();
    } catch {
      onError("Microphone access was blocked. Allow it for this site in your browser settings, then try again.");
      throw new Error("no mic");
    }
    if (aborted) return;
    const track = stream.getAudioTracks()[0];
    mark(`mic${tries}${reused ? " kept" : ""}${track?.muted ? " muted" : ""}`);
    chunks.length = 0;
    const r = new MediaRecorder(stream);
    r.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    r.start(500);
    rec = r;
    src = ctx.createMediaStreamSource(stream);
    src.connect(an);
    since = flatSince = Date.now();
  };

  const dead = (why: string) => {
    if (reopening || aborted || heard) return;
    mark(why);
    if (tries >= 2) {
      deadStreak++;
      since = flatSince = Date.now() + 1e9; // stop checking
      return;
    }
    stopRec();
    releaseMic();
    reopening = new Promise((r) => setTimeout(r, 1200))
      .then(open)
      .catch(() => undefined)
      .finally(() => (reopening = null));
  };

  const started = open();
  started.catch(() => undefined);

  const tick = () => {
    if (rec && !reopening && !heard && Date.now() - since > 2500 && !bytes()) dead("no data");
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
      if (level > 0.08) {
        heard = true;
        deadStreak = 0;
      }
      if (!flat || !rec || reopening) flatSince = Math.max(flatSince, Date.now());
      else if (Date.now() - flatSince > 2000) dead("flat");
      onLevel(level);
    } else ctx.resume?.().catch(() => undefined);
    raf = requestAnimationFrame(tick);
  };
  tick();

  const cleanup = () => {
    cancelAnimationFrame(raf);
    stopRec();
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
        await Promise.race([done, new Promise((res) => setTimeout(res, 1500))]);
      }
      cleanup();
      const n = bytes();
      mark(`${Math.round(n / 1024)} KB`);
      if (aborted || !n) return "";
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
        // on silence or hiss Whisper invents a word over and over ("Hello. Hello. Hello…"): that is not speech
        const words = text.toLowerCase().match(/[\p{L}']+/gu) ?? [];
        if (words.length >= 6 && new Set(words).size / words.length < 0.3) {
          mark("repeats, dropped");
          return "";
        }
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
