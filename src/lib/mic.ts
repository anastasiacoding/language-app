// The microphone for French Lion: reading, translation and retelling of texts, and word practice.
// Everything goes through the browser's own speech recognition (free, nothing to download).
//
// One rule for iPhone, from weeks of testing on iOS 27: Safari's speech recognition works for the
// FIRST recording on a page and is often deaf for the next ones (WebKit bug 321436). So on iPhone
// every recording happens on a freshly loaded page: when you move on (Next, Again, next word) the
// page reloads with your progress kept, and your next tap is again the first one.
// On Android and computers nothing of this is needed.

export const isIPhone = () =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

const Rec = () => (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
export const micSupported = () => !!Rec();

let used = false;
/** iPhone only: the microphone was already used on this page, so the next recording needs a fresh page. */
export const needsFreshPage = () => isIPhone() && used;

// A short log of the last recording, shown when nothing was heard, so problems can be traced.
let log: string[] = [];
let t0 = 0;
const mark = (m: string) => log.length < 20 && log.push(`${m} ${((Date.now() - t0) / 1000).toFixed(1)}s`);
export const micLog = () => log.join(" · ");

/**
 * The phone's own variant of a language: iPhone dictation may only have English (UK) installed, and then
 * asking for en-US opens the microphone but never returns words. So use the variant the person has set up.
 */
function variant(lang: string): string {
  const base = lang.slice(0, 2).toLowerCase();
  const own = (navigator.languages ?? []).find((l) => l.toLowerCase().startsWith(base + "-"));
  return own ?? lang;
}

export interface Listening {
  /** Stops and resolves with everything heard. */
  stop: () => Promise<string>;
  /** Stops and throws away what was heard. */
  cancel: () => void;
}

/**
 * Starts listening. onText gets the text so far (final + in progress) on every change.
 * onEnd is called when the browser stops by itself (iPhone after a long pause), with everything heard.
 * onError gets a message for the person (microphone blocked).
 */
export function listen(lang: string, onText: (text: string) => void, onEnd: (text: string) => void, onError: (msg: string) => void): Listening {
  used = true;
  log = [];
  t0 = Date.now();
  let kept = ""; // text from earlier recognizers (Android/computer restart after silence)
  let current = "";
  let finals = ""; // final text of the current recognizer
  let stopped = false;
  let rec: any = null;
  let endWaiter: (() => void) | null = null;

  const all = () => [kept, current].join(" ").replace(/\s+/g, " ").trim();

  const begin = () => {
    const R = Rec();
    rec = new R();
    rec.lang = variant(lang);
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    current = "";
    finals = "";
    rec.onstart = () => mark("start " + rec.lang);
    rec.onaudiostart = () => mark("audio");
    rec.onspeechstart = () => mark("speech");
    rec.onresult = (e: any) => {
      // the same counting as the version that worked on iPhone: finals add up, the rest is in progress
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) finals += (finals ? " " : "") + r[0].transcript.trim();
        else live += r[0].transcript;
      }
      if (!current && (finals || live.trim())) mark("words");
      current = [finals, live.trim()].join(" ").trim();
      onText(all());
    };
    rec.onerror = (e: any) => {
      mark("error:" + e.error);
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        stopped = true;
        onError(
          isIPhone()
            ? "The microphone is blocked. On iPhone: Settings › Apps › Safari › Microphone › Allow, and Settings › General › Keyboard › Enable Dictation. Then reload the page."
            : "The microphone is blocked. Allow it for this site in your browser settings, then try again.",
        );
      }
    };
    rec.onend = () => {
      mark("end");
      if (endWaiter) return endWaiter();
      if (stopped) return;
      if (!isIPhone()) {
        // Android and computers stop after a few seconds of silence: carry on listening, keep what was said
        kept = all();
        current = "";
        try {
          begin();
        } catch {
          stopped = true;
          onEnd(all());
        }
        return;
      }
      // iPhone stopped by itself: score what was heard (never start a second recognizer on this page)
      stopped = true;
      onEnd(all());
    };
    rec.start();
  };

  try {
    begin();
  } catch {
    onError("The microphone couldn’t start. Reload the page and try again.");
  }

  return {
    stop: () => {
      if (stopped) return Promise.resolve(all());
      stopped = true;
      mark("stop");
      // iPhone sends the last words only after stop(): wait for the end, at most 2.5 s
      return new Promise<string>((resolve) => {
        const done = () => {
          endWaiter = null;
          resolve(all());
        };
        endWaiter = done;
        setTimeout(() => endWaiter === done && done(), 2500);
        try {
          rec?.stop();
        } catch {
          done();
        }
      });
    },
    cancel: () => {
      stopped = true;
      try {
        rec?.abort();
      } catch {
        /* already ended */
      }
    },
  };
}

/** Says a French word out loud; resolves when it has been spoken (or after 3.5 s if the phone is silent). */
export function say(text: string, lang = "fr-FR"): Promise<void> {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    if (!synth) return resolve();
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      setTimeout(resolve, 300);
    };
    try {
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = lang;
      u.rate = 0.9;
      u.onend = finish;
      u.onerror = finish;
      synth.speak(u);
    } catch {
      finish();
    }
    setTimeout(finish, 3500);
  });
}
