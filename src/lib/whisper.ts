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

/**
 * Records with the microphone and transcribes with Whisper when stopped. Same shape as startRecognition:
 * stop() resolves with the text. onLevel reports the input volume (0–1) so the screen can show it hears you.
 */
export function startWhisperRecording(lang: "en" | "fr", onLevel: (level: number) => void, onError: (msg: string) => void, onTranscribing?: () => void): Recorder {
  let stream: MediaStream | null = null;
  let rec: MediaRecorder | null = null;
  let ctx: AudioContext | null = null;
  let raf = 0;
  let aborted = false;
  const chunks: Blob[] = [];
  let started: Promise<void>;

  const cleanup = () => {
    cancelAnimationFrame(raf);
    stream?.getTracks().forEach((t) => t.stop());
    ctx?.close?.();
  };

  started = (async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
    } catch {
      onError("Microphone access was blocked. Allow it for this site in your browser settings, then try again.");
      throw new Error("no mic");
    }
    if (aborted) return cleanup();
    rec = new MediaRecorder(stream);
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    rec.start(1000);
    // input level for the listening bars
    const Ctx = (window as any).AudioContext || (window as any).webkitAudioContext;
    ctx = new Ctx();
    const an = ctx!.createAnalyser();
    an.fftSize = 512;
    ctx!.createMediaStreamSource(stream).connect(an);
    const data = new Uint8Array(an.fftSize);
    const tick = () => {
      an.getByteTimeDomainData(data);
      let sum = 0;
      for (const v of data) sum += (v - 128) * (v - 128);
      onLevel(Math.min(1, Math.sqrt(sum / data.length) / 40));
      raf = requestAnimationFrame(tick);
    };
    tick();
  })();

  return {
    stop: async () => {
      try {
        await started;
      } catch {
        return "";
      }
      if (!rec) return "";
      const done = new Promise<void>((r) => (rec!.onstop = () => r()));
      rec.stop();
      await done;
      cleanup();
      if (aborted || !chunks.length) return "";
      onTranscribing?.();
      try {
        const audio = await toPcm16k(new Blob(chunks, { type: rec.mimeType || "audio/mp4" }));
        const asr = await loadWhisper();
        const out = await asr(audio, {
          language: lang === "fr" ? "french" : "english",
          task: "transcribe",
          chunk_length_s: 30,
          stride_length_s: 5,
        });
        return String(Array.isArray(out) ? out.map((o: any) => o.text).join(" ") : out.text ?? "").trim();
      } catch (e) {
        onError("Couldn’t understand the recording. Try again, or type your answer.");
        return "";
      }
    },
    abort: () => {
      aborted = true;
      try {
        rec?.state === "recording" && rec.stop();
      } catch {
        /* already stopped */
      }
      cleanup();
    },
  };
}
