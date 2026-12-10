import { track } from "./analytics";
// Thin wrapper around the browser's Web Speech API.
// Chrome/Android uses Google's service; Safari/iOS uses Apple's. We only ever receive text.

export function speechSupported(): boolean {
  const w = window as any;
  return !!(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export interface Recorder {
  /** Stops listening and resolves with everything heard, waiting briefly for the last words. */
  stop: () => Promise<string>;
  /** Stops immediately and throws away what was heard. */
  abort: () => void;
}

interface Handlers {
  onUpdate: (finalText: string, interim: string) => void;
  /** A real problem the person has to know about (blocked microphone, no internet…). */
  onError?: (msg: string) => void;
  /** The browser stopped listening on its own and can’t be restarted: finish with what was heard. */
  onAutoEnd?: () => void;
}

// Only one recognizer may run at a time: a forgotten one keeps the microphone busy.
let active: Recorder | null = null;

/** The browser opened the microphone but never detected any sound: iOS handed over a silent input. */
export const silentInput = () => trace.some((t) => t.startsWith("audio")) && !trace.some((t) => /^(sound|speech|result)/.test(t));

/** What the browser did during the last recording, for the on-screen hint when nothing was heard. */
let trace: string[] = [];
let traceStart = 0;
const mark = (e: string) => { trace.push(`${e} ${((Date.now() - traceStart) / 1000).toFixed(1)}s`); if (trace.length > 24) trace.shift(); };
export const speechTrace = () => trace.join(" · ");

const standalone = () => !!(navigator as any).standalone || matchMedia("(display-mode: standalone)").matches;
/** What to tell the person when the microphone opened but no words came through. */
export const silentMessage = () =>
  standalone()
    ? "The microphone opened but no words came through. Tap the microphone and try once more. If it keeps happening, swipe French Lion away in the app switcher and open it again."
    : "The microphone opened but no words came through. Tap the microphone and try once more. Tip: so Safari stops asking for the microphone every time, open Settings › Apps › Safari › Microphone and choose Allow.";
let lastEnd = 0;
let cueAt = 0;
/** A recording already ran since this page loaded (on iPhone the next one is often deaf). */
let micUsed = false;
export const micUsedOnPage = () => micUsed;

// iPhone: a second SpeechRecognition object on the same page often gets a silent microphone.
// So the page keeps ONE recognizer, reuses it for every recording (changing the language),
// and never starts it again before the previous session has fully ended.
// One recognizer per language: switching .lang on the same object (fr-FR → en-US for the meaning step)
// leaves iPhone listening without transcribing anything.
const shared: Record<string, any> = {};
let owner: object | null = null; // the recording that currently controls the shared recognizer
let running = false;
let idleWaiters: (() => void)[] = [];
const setIdle = () => {
  running = false;
  const w = idleWaiters;
  idleWaiters = [];
  w.forEach((f) => f());
};
const waitIdle = (ms: number) =>
  running ? new Promise<void>((r) => { idleWaiters.push(r); setTimeout(r, ms); }) : Promise.resolve();

/**
 * Starts continuous recognition. Calls onUpdate(finalText, interimText) as words arrive.
 * Restarts quietly when the browser stops after a pause, until stop() or abort() is called.
 */
export function startRecognition(lang: string, onUpdate: Handlers["onUpdate"], onError?: Handlers["onError"], onAutoEnd?: Handlers["onAutoEnd"]): Recorder {
  // iPhone needs a moment to release the microphone after the previous recognizer
  const hadPrevious = !!active || Date.now() - lastEnd < 400;
  // Keep the countdown's marks (cue, cue end) in the log when the recording follows it.
  if (Date.now() - cueAt > 8000) {
    trace = [];
    traceStart = Date.now();
  }
  mark(`${lang}${standalone() ? " app" : " browser"}`);
  active?.abort();
  const w = window as any;
  const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
  let finalText = "";
  let interim = "";
  let stopped = false;
  let rec: any = null;
  let endWaiter: (() => void) | null = null;
  let segments = 0; // how many times the browser has been (re)started
  let quietRestarts = 0; // restarts in a row without hearing anything
  let busyRetries = 0; // retries when the microphone is still held by the previous recording
  let fastEnds = 0; // recognizer ended almost as soon as it started, without hearing anything
  let segStart = 0;
  let audioStarted = false;
  // iPhone sometimes opens the microphone but never transcribes anything (for example when Safari's
  // permission prompt pops up after recognition has already started). Restart such a session quietly.
  let segHeard = false;
  let stuckTimer: ReturnType<typeof setTimeout> | undefined;
  let stuckRestarts = 0;
  let freshNext = false;

  const recorderToken = {};
  const heardSomething = () => (finalText + interim).trim().length > 0;

  const mine = () => owner === recorderToken;
  const fail = (msg: string) => {
    stopped = true;
    try {
      if (mine()) rec?.abort();
    } catch {
      /* already stopped */
    }
    endWaiter?.();
    onError?.(msg);
  };
  const autoEnd = () => {
    stopped = true;
    endWaiter?.();
    onAutoEnd?.();
  };

  const begin = () => {
    segStart = Date.now();
    if (!mine()) return; // a newer recording took over
    if (freshNext) {
      freshNext = false;
      delete shared[lang]; // the old recognizer stayed deaf: try a brand-new one
    }
    shared[lang] ??= new SR();
    segHeard = false;
    clearTimeout(stuckTimer);
    rec = shared[lang];
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.onsoundstart = () => mark("sound");
    rec.onspeechstart = () => mark("speech");
    rec.onaudiostart = () => {
      mark("audio");
      audioStarted = true;
      clearTimeout(stuckTimer);
      stuckTimer = setTimeout(() => {
        // iPhone: cutting a silent recording (while the person is thinking) leaves every later one deaf.
        if (stopped || segHeard || !mine() || stuckRestarts >= 2 || isIOS()) return;
        stuckRestarts++;
        mark("restart");
        track("mic_restart", "speech", "stuck");
        if (stuckRestarts === 2) freshNext = true;
        try {
          rec?.abort(); // onend follows and starts listening again
        } catch {
          /* already stopped */
        }
      }, 4000);
    };
    rec.onresult = (e: any) => {
      if (!finalText && !interim) mark("result");
      segHeard = true;
      clearTimeout(stuckTimer);
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finalText += (finalText ? " " : "") + r[0].transcript.trim();
        else live += r[0].transcript;
      }
      interim = live.trim();
      quietRestarts = 0;
      onUpdate(finalText, interim);
    };
    rec.onerror = (e: any) => {
      mark("error:" + e.error);
      if (stopped) return;
      if (e.error !== "no-speech" && e.error !== "aborted") track("mic_error", "speech", String(e.error));
      switch (e.error) {
        case "no-speech":
        case "aborted":
          return; // onend follows and restarts
        case "not-allowed":
        case "service-not-allowed":
          // On iPhone a restart after a pause is sometimes refused: that isn't a blocked microphone.
          if (segments > 1) return autoEnd();
          return fail("Microphone access was blocked. Allow it for this site in your browser settings, then try again.");
        case "audio-capture":
          if (busyRetries < 2 && !heardSomething()) {
            busyRetries++;
            quietRestarts--; // the restart below shouldn't count as silence
            return; // onend follows and starts again a bit later
          }
          return fail("The microphone is busy or unavailable. Close other apps that use it and try again. (audio-capture)");
        case "network":
          return heardSomething() ? autoEnd() : fail("Speech recognition needs an internet connection. Check your connection and try again.");
        default:
          return heardSomething() ? autoEnd() : fail(`Recording stopped unexpectedly. Tap the microphone to try again. (${e.error})`);
      }
    };
    rec.onend = () => {
      mark("end");
      clearTimeout(stuckTimer);
      setIdle();
      // Safari sometimes never marks the last words as final: keep them.
      if (interim) {
        finalText += (finalText ? " " : "") + interim;
        interim = "";
        onUpdate(finalText, "");
      }
      lastEnd = Date.now();
      if (stopped) {
        endWaiter?.();
        return;
      }
      // The service refuses silently (Airplane mode, Dictation off, a stuck microphone): it ends right after starting.
      if (!heardSomething() && Date.now() - segStart < 700) {
        if (++fastEnds >= 3) {
          track("mic_error", "speech", audioStarted ? "fast-end" : "fast-end-no-audio");
          return fail(
            "Speech recognition stops as soon as it starts. Turn off Airplane mode, check that Dictation is on (Settings › General › Keyboard), then reload the app.",
          );
        }
      } else fastEnds = 0;
      if (++quietRestarts > 6) return autoEnd(); // long silence: stop instead of restarting forever
      setTimeout(() => {
        if (stopped) return;
        try {
          segments++;
          begin();
        } catch {
          autoEnd();
        }
      }, busyRetries ? 500 : 200);
    };
    mark("start");
    running = true;
    rec.start();
  };

  const recorder: Recorder = {
    stop: () =>
      new Promise<string>((resolve) => {
        const done = () => {
          endWaiter = null;
          if (active === recorder) active = null;
          resolve((finalText + " " + interim).trim());
        };
        if (stopped) return done();
        stopped = true;
        clearTimeout(stuckTimer);
        endWaiter = done;
        // Safari often delivers the last words only after stop(), so wait for onend (max 1.5 s).
        setTimeout(() => endWaiter && done(), 1500);
        try {
          if (mine()) rec?.stop();
          else done();
        } catch {
          done();
        }
      }),
    abort: () => {
      stopped = true;
      clearTimeout(stuckTimer);
      endWaiter?.();
      if (active === recorder) active = null;
      try {
        if (mine()) rec?.abort();
      } catch {
        /* already stopped */
      }
    },
  };
  active = recorder;
  owner = recorderToken;
  micUsed = true;

  const first = () => {
    if (stopped) return;
    try {
      segments = 1;
      begin();
    } catch {
      fail("Could not start the microphone. Close other apps that use it and try again.");
    }
  };
  // Let the previous session end completely, then give iPhone a moment to hand the microphone back.
  waitIdle(1000).then(() => (hadPrevious ? setTimeout(first, 250) : first()));
  return recorder;
}

/** iPhone/iPad (Safari and every iOS browser use WebKit). */
export const isIOS = () =>
  /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

/**
 * iOS 27 workaround for short answers (WebKit bug 321436: after the first recording on a page, later
 * recognizers open the microphone but never transcribe). What reportedly keeps them working:
 * speak a short cue with speechSynthesis, start a NEW recognizer ~0.4 s after it ends, continuous = false,
 * and never cut the session with stop()/abort(): let it end by itself after the pause.
 */
export interface OnceRecorder {
  /** Stop waiting: resolves now with what was heard; the recognizer is left to end by itself. */
  finish: () => void;
  /** Forget this recording (leaving the screen, typing instead); the recognizer still ends by itself. */
  cancel: () => void;
  done: Promise<string>;
}

let onceAlive: any = null; // the last iOS recognizer, until it has ended by itself

export function listenOnce(
  lang: string,
  cue: { text: string; lang: string } | null,
  onUpdate: (text: string) => void,
  onPhase?: (p: "cue" | "listening") => void,
): OnceRecorder {
  trace = [];
  traceStart = Date.now();
  micUsed = true;
  mark(`${lang} ios-once${lastEnd ? ` · gap ${((Date.now() - lastEnd) / 1000).toFixed(0)}s` : " · first"}`);
  const w = window as any;
  const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
  const synth = w.speechSynthesis as SpeechSynthesis | undefined;
  let text = "";
  let settled = false;
  let finishing = false; // the person tapped stop
  let retries = 0; // silent sessions restarted so the person has time to speak
  let current: any = null;
  let resolveDone!: (s: string) => void;
  const done = new Promise<string>((r) => (resolveDone = r));
  const settle = () => {
    if (settled) return;
    settled = true;
    resolveDone(text.trim());
  };

  const start = () => {
    if (settled) return;
    onPhase?.("listening");
    const rec = new SR(); // a new recognizer every time
    current = rec;
    onceAlive = rec;
    const mine = () => current === rec;
    rec.lang = lang;
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    rec.onaudiostart = () => mine() && mark("audio");
    rec.onspeechstart = () => mine() && mark("speech");
    rec.onresult = (e: any) => {
      if (!mine()) return;
      if (!text) mark("result");
      let all = "";
      for (let i = 0; i < e.results.length; i++) all += e.results[i][0].transcript;
      text = all.trim();
      if (!settled) onUpdate(text);
    };
    rec.onerror = (e: any) => mine() && mark("error:" + e.error);
    const last = setTimeout(() => {
      if (mine()) mark("abort 20s");
      try { rec.abort(); } catch { /* ended */ }
    }, 20000);
    rec.onend = () => {
      clearTimeout(last);
      lastEnd = Date.now();
      if (onceAlive === rec) onceAlive = null;
      if (!mine()) return;
      mark("end");
      // Ended before the person said anything: give them more time with a fresh, silent cue.
      if (!text && !finishing && !settled && retries < 2) {
        retries++;
        mark("again");
        cueThen(true);
        return;
      }
      settle();
    };
    mark("start");
    try {
      rec.start();
    } catch {
      mark("start failed");
      settle();
    }
  };

  const cueThen = (silent: boolean) => {
    if (!synth || (!cue && !silent)) return void setTimeout(start, 50);
    if (!silent) onPhase?.("cue");
    let begun = false;
    const go = () => {
      if (begun) return;
      begun = true;
      setTimeout(start, 400);
    };
    try { synth.cancel(); } catch { /* nothing to cancel */ }
    const u = new SpeechSynthesisUtterance(cue?.text || " ");
    u.lang = cue?.lang || lang;
    u.rate = 0.9;
    if (silent) u.volume = 0;
    const voices = synth.getVoices();
    const two = u.lang.slice(0, 2);
    const v = voices.find((x) => x.lang.replace("_", "-").startsWith(two) && /enhanced|premium/i.test(x.name)) ?? voices.find((x) => x.lang.replace("_", "-").startsWith(two));
    if (v) u.voice = v;
    u.onstart = () => mark(silent ? "cue·silent" : "cue");
    u.onend = () => { mark("cue end"); go(); };
    u.onerror = () => { mark("cue error"); go(); };
    synth.speak(u);
    setTimeout(go, 2500 + (cue?.text.length ?? 0) * 120); // the phone never reported the end of the cue
  };

  // A recognizer from the previous answer may still be finishing: let it end by itself first.
  const t0 = Date.now();
  const begin = () => {
    if (settled) return;
    if (onceAlive && Date.now() - t0 < 2500) return void setTimeout(begin, 100);
    if (onceAlive) {
      mark("old abort");
      try { onceAlive.abort(); } catch { /* ended */ }
      onceAlive = null;
    }
    cueThen(false);
  };
  begin();

  return {
    finish: () => {
      finishing = true;
      if (text) return settle();
      // The words often arrive just after the person stops talking: wait a little for them.
      const t = setInterval(() => {
        if (text || settled) {
          clearInterval(t);
          settle();
        }
      }, 100);
      setTimeout(() => { clearInterval(t); settle(); }, 2000);
    },
    cancel: () => { settled = true; resolveDone(""); },
    done,
  };
}

/**
 * iPhone: say a short cue out loud and resolve ~0.4 s after it ends. A spoken cue before a new recognizer
 * is the one thing that kept later recordings working on iOS 27 (word practice).
 */
export function speakCue(text: string, lang: string): Promise<void> {
  return new Promise((resolve) => {
    const synth = (window as any).speechSynthesis as SpeechSynthesis | undefined;
    if (!synth) return resolve();
    let done = false;
    cueAt = Date.now();
    trace = [];
    traceStart = cueAt;
    mark(`countdown${(synth as any).speaking ? " (busy)" : ""}`);
    const finish = () => {
      if (done) return;
      done = true;
      mark("cue end");
      setTimeout(resolve, 400);
    };
    try { synth.cancel(); } catch { /* nothing to cancel */ }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = 1;
    u.onstart = () => mark("cue");
    u.onend = finish;
    u.onerror = finish;
    synth.speak(u);
    setTimeout(finish, 3500); // the phone never reported the end
  });
}
