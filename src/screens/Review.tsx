import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase, type WordRow } from "../lib/supabase";
import { listen, micSupported, needsFreshPage, micLog, isIPhone, say, type Listening } from "../lib/mic";
import { similar, tokenize } from "../lib/score";
import { spellNumbers } from "../lib/numbers";

// Short words that say nothing about the meaning on their own.
/** Singular form, so "countries" matches "country" and "words" matches "word". */
const stem = (t: string) => (t.length > 3 ? t.replace(/ies$/, "y").replace(/(ss|sh|ch|x)es$/, "$1").replace(/([^s])s$/, "$1") : t);
const FILLER = new Set(["to", "a", "an", "the", "of", "in", "on", "at", "or", "is", "it", "by", "for", "and", "one", "s"]);
import { ipa } from "../lib/ipa";
import { Header, Icon, Pron, Spinner, Wave, useMeaning } from "../components/ui";
import { track } from "../lib/analytics";

/** Close enough in sound for a learner: open and closed vowels count as the same. */
const loose = (p: string) => p.replace(/[\/\[\]ˈˌ.‿ː]/g, "").replace(/ɛ/g, "e").replace(/ɔ/g, "o").replace(/ɑ/g, "a").replace(/ə/g, "ø");
async function soundsSame(word: string, said: string): Promise<boolean> {
  const target = await ipa(word);
  if (!target) return false;
  const t = loose(target);
  for (const h of said.split(/\s+/).filter(Boolean)) {
    const p = await ipa(h);
    if (p && loose(p) === t) return true;
  }
  return false;
}

type Step = "say" | "mean";
const FRESH_KEY = "fl-fresh-review";
type Saved = { queue: WordRow[]; i: number; step: Step; said: number; meant: number; tap?: boolean; outcome?: Outcome; heard?: string; micErr?: string; typing?: boolean; trace?: string; scroll?: number; listenNow?: boolean };
function takeFresh(): Saved | null {
  try {
    const raw = sessionStorage.getItem(FRESH_KEY);
    sessionStorage.removeItem(FRESH_KEY);
    const st = raw ? JSON.parse(raw) : null;
    return st && Date.now() - st.at < 10 * 60_000 ? st : null;
  } catch {
    return null;
  }
}
type Outcome = { ok: boolean; skipped?: boolean } | null;

/**
 * Word training. "read": say the word in French, then give its meaning in English.
 * "translate": meaning only. Every step can be typed or skipped, so a deaf microphone never blocks you.
 */
export default function Review() {
  const { mode } = useParams(); // "read" | "translate"
  const nav = useNavigate();
  const steps: Step[] = mode === "translate" ? ["mean"] : ["say", "mean"];
  const [queue, setQueue] = useState<WordRow[] | null>(null);
  const [i, setI] = useState(0);
  const [step, setStep] = useState<Step>(steps[0]);
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState("");
  const [micErr, setMicErr] = useState("");
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [typing, setTyping] = useState(!micSupported());
  const [ready, setReady] = useState(false); // iPhone: page reloaded for the microphone, tap again
  const [typed, setTyped] = useState("");
  const [quiet, setQuiet] = useState(false);
  const [trace, setTrace] = useState(""); // listening for a while and nothing heard
  const [said, setSaid] = useState(0); // pronunciation right
  const [meant, setMeant] = useState(0); // meaning right
  const rec = useRef<Listening | null>(null);
  const [phase, setPhase] = useState<"cue" | "listening">("listening");
  const lastChange = useRef(0);
  const startedAt = useRef(0);

  useEffect(() => {
    const saved = takeFresh();
    if (saved) {
      setQueue(saved.queue);
      setI(saved.i);
      setStep(saved.step);
      setSaid(saved.said);
      setMeant(saved.meant);
      if (saved.tap) setReady(true);
      if (saved.outcome) setOutcome(saved.outcome);
      if (saved.heard) setHeard(saved.heard);
      if (saved.micErr) setMicErr(saved.micErr);
      if (saved.typing) setTyping(true);
      if (saved.trace) setTrace(saved.trace);
      if (saved.scroll) setTimeout(() => window.scrollTo(0, saved.scroll!), 80);
      if (saved.listenNow) autoListen.current = true;
    } else
      supabase.from("words").select("*").eq("learned", false).order("correct_streak").limit(15).then(({ data }) => setQueue((data ?? []).sort(() => Math.random() - 0.5)));
    return () => {
      rec.current?.cancel();
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Tell right away when the microphone runs but nothing comes through.
  useEffect(() => {
    if (!listening) return setQuiet(false);
    const t = setInterval(() => {
      setQuiet(phase === "listening" && !heardRef.current && Date.now() - startedAt.current > 9000);
      // a word is short: once something was heard, stop after a 1.5 s pause
      if (rec.current && heardRef.current && Date.now() - lastChange.current > 1500) void finishRef.current();
    }, 300);
    return () => clearInterval(t);
  }, [listening, phase]);
  const heardRef = useRef("");
  const checking = useRef(false);
  const autoListen = useRef(false); // iPhone: the word was just spoken before a reload, now listen
  const startRef = useRef<(auto?: boolean) => void>(() => undefined);
  const [tapToSpeak, setTapToSpeak] = useState(false); // iPhone refused to start listening by itself

  /**
   * iPhone: as soon as an answer is checked (or a message is shown), reload the page quietly with everything
   * kept, so the next tap on the microphone is always on a fresh page and always works.
   */
  useEffect(() => {
    if (!needsFreshPage() || listening || checking.current || !queue || (!outcome && !micErr)) return;
    const t = setTimeout(() => {
      if (!needsFreshPage() || rec.current || checking.current) return;
      const st: Saved = { queue, i, step, said, meant, outcome, heard, micErr, typing, trace, scroll: window.scrollY };
      try {
        sessionStorage.setItem(FRESH_KEY, JSON.stringify({ ...st, at: Date.now() }));
      } catch {
        return;
      }
      location.reload();
    }, 400);
    return () => clearTimeout(t);
  });
  const finishRef = useRef<(ended?: string) => Promise<void>>(async () => undefined);

  const meaning = useMeaning(queue?.[i]?.word, queue?.[i]?.translation ?? "");

  // iPhone: the word was spoken just before the reload, now it's your turn
  useEffect(() => {
    if (!queue || !autoListen.current) return;
    autoListen.current = false;
    const t = setTimeout(() => startRef.current(true), 150);
    return () => clearTimeout(t);
  }, [queue]);

  if (!queue) return <div className="screen" style={{ alignItems: "center", paddingTop: 80 }}><Spinner /></div>;
  const w = queue[i];

  /** iPhone: every recording starts on a freshly loaded page, where the microphone works like the first time. */
  const fresh = (next: { i: number; step: Step; tap?: boolean }): boolean => {
    if (!needsFreshPage() || !queue) return false;
    try {
      sessionStorage.setItem(FRESH_KEY, JSON.stringify({ queue, ...next, said, meant, at: Date.now() }));
    } catch {
      return false;
    }
    rec.current?.cancel();
    location.reload();
    return true;
  };

  const stopMic = () => {
    rec.current?.cancel();
    rec.current = null;
    window.speechSynthesis?.cancel();
    setListening(false);
  };

  const resetStep = () => {
    setOutcome(null);
    setHeard("");
    heardRef.current = "";
    setMicErr("");
    setTyped("");
  };

  const check = async (answer: string) => {
    if (!w) return;
    checking.current = true;
    try {
      await checkAnswer(answer);
    } finally {
      checking.current = false;
    }
  };
  const checkAnswer = async (answer: string) => {
    if (!w) return;
    let ok: boolean;
    if (step === "say") {
      answer = spellNumbers(answer, "fr");
      ok = tokenize(answer).some((t) => similar(t, tokenize(w.word)[0] ?? w.word, 0.8)) || similar(answer.toLowerCase(), w.word.toLowerCase(), 0.8);
      // Speech recognition writes a homophone for short words ("ses" → "ces", "c'est"): compare the sound instead.
      if (!ok) ok = await soundsSame(w.word, answer);
      if (ok) setSaid((n) => n + 1);
      track("review_word", "review/say", ok ? "right" : "wrong");
    } else {
      answer = spellNumbers(answer, "en");
      // Short meanings count too ("us", "we", "my"), but only as an exact match, and never filler words.
      const ref = tokenize(spellNumbers(meaning + " " + w.translation, "en")).filter((r) => !FILLER.has(r));
      ok = ref.length > 0 && tokenize(answer).some((t) => !FILLER.has(t) && ref.some((r) => (r.length > 2 ? similar(t, r, 0.75) || stem(t) === stem(r) : t === r)));
      if (ok) setMeant((n) => n + 1);
      track("review_word", "review/mean", ok ? "right" : "wrong");
      // Remembering the meaning is what makes a word "learned".
      const streak = ok ? w.correct_streak + 1 : 0;
      await supabase.from("words").update({ reviews: w.reviews + 1, correct_streak: streak, learned: streak >= 3 }).eq("id", w.id);
    }
    setOutcome({ ok });
  };

  const finish = async (ended?: string) => {
    const r = rec.current;
    if (!r && ended === undefined) return;
    rec.current = null;
    setListening(false);
    const answer = (ended ?? (r ? await r.stop() : "") ?? heardRef.current).trim() || heardRef.current.trim();
    setHeard(answer);
    if (!answer) {
      track("mic_empty", "review/" + step, micLog());
      setTrace(micLog());
      // Don't block the word on a deaf microphone: the meaning can always be typed.
      if (step === "mean") setTyping(true);
      setMicErr(
        step === "say" && w && w.word.length <= 4
          ? `We didn’t hear anything. Short words are hard for speech recognition: say it twice, a little slower (“${w.word}… ${w.word}”), or skip.`
          : "We didn’t hear anything. Try again, type your answer, or skip.",
      );
      return;
    }
    check(answer);
  };
  finishRef.current = finish;

  /** Your turn: listen until a short pause (or a tap). */
  const startListening = (auto = false) => {
    setTapToSpeak(false);
    setPhase("listening");
    setListening(true);
    startedAt.current = lastChange.current = Date.now();
    rec.current = listen(
      step === "say" ? "fr-FR" : "en-US",
      (t) => {
        if (t !== heardRef.current) lastChange.current = Date.now();
        heardRef.current = t;
        setHeard(t);
      },
      (t) => void finish(t),
      (msg) => {
        setListening(false);
        rec.current = null;
        // started without a tap and iPhone said no: one tap and you speak (the word was already spoken)
        if (auto) return setTapToSpeak(true);
        setMicErr(msg + " You can also type your answer or skip.");
      },
    );
  };
  startRef.current = startListening;

  /**
   * Hear the word, then your turn. On iPhone, speaking the word leaves Safari's speech recognition deaf on
   * that page, so the word is spoken, the page reloads quietly, and listening starts on the fresh page.
   */
  const mic = async () => {
    if (rec.current) return void finish();
    if (listening) return; // the word is being spoken
    if (tapToSpeak) return startListening();
    setReady(false);
    resetStep();
    setListening(true);
    setPhase("cue");
    await say(w.word);
    if (isIPhone() && queue) {
      try {
        sessionStorage.setItem(FRESH_KEY, JSON.stringify({ queue, i, step, said, meant, typing: false, listenNow: true, scroll: window.scrollY, at: Date.now() }));
        location.reload();
        return;
      } catch {
        /* no storage: listen on this page */
      }
    }
    startListening();
  };

  const advance = () => {
    stopMic();
    resetStep();
    const k = steps.indexOf(step);
    if (k < steps.length - 1) {
      if (fresh({ i, step: steps[k + 1] })) return;
      return setStep(steps[k + 1]);
    }
    if (i + 1 < queue.length && fresh({ i: i + 1, step: steps[0] })) return;
    setStep(steps[0]);
    setTyping(!micSupported());
    setI(i + 1);
  };

  const skip = () => {
    track("review_skip", `review/${step}`);
    if (step === "mean" && w) {
      // Skipping the meaning shows it, and counts as not remembered yet.
      stopMic();
      setOutcome({ ok: false, skipped: true });
      supabase.from("words").update({ reviews: w.reviews + 1, correct_streak: 0 }).eq("id", w.id);
      return;
    }
    advance();
  };

  if (!w)
    return (
      <div className="screen">
        <Header title="Practice words" onBack={() => nav("/words")} />
        <div className="card center" style={{ padding: 30, alignItems: "center" }}>
          <h1>{queue.length ? "Bien joué !" : "Nothing to review"}</h1>
          {queue.length > 0 && (
            <p className="muted">
              {mode !== "translate" && <>Pronunciation: {said} of {queue.length}. </>}
              Meaning: {meant} of {queue.length}. A word counts as learned after you remember its meaning 3 times in a row.
            </p>
          )}
        </div>
        <button className="btn primary" onClick={() => nav("/words")}>Back to My words</button>
      </div>
    );

  const showMeaning = outcome !== null && step === "mean";
  const lastStep = steps.indexOf(step) === steps.length - 1;
  const prompt = step === "say" ? "Say the word in French" : "What does it mean in English?";

  return (
    <div className="screen focus">
      <Header title={mode === "translate" ? "Translate" : "Say it, then translate it"} onBack={() => nav("/words")} />
      <div className="row between">
        <span className="xs muted">{i + 1} of {queue.length}</span>
        {steps.length > 1 && <span className="xs muted">{step === "say" ? "1 · Pronunciation" : "2 · Meaning"}</span>}
      </div>

      <div className="card center" style={{ padding: "32px 20px", alignItems: "center", gap: 12 }}>
        <p style={{ fontSize: 30, fontWeight: 700 }} lang="fr">{w.word}</p>
        <Pron word={w.word} size={19} />
        {showMeaning ? <p className="muted">{meaning}</p> : <p className="small muted">{prompt}</p>}
      </div>

      {heard && <p className="small muted center" style={{ fontStyle: "italic" }}>“{heard}”</p>}
      {micErr && <p className="err center">{micErr}</p>}
      {micErr && trace && <p className="xs muted center" style={{ wordBreak: "break-word" }}>Mic log: {trace}</p>}

      {outcome !== null ? (
        <>
          <div className="card tint row" style={{ flexDirection: "row", gap: 10 }}>
            <Icon name={outcome.ok ? "check" : "x"} size={18} color="#5B4034" />
            <b style={{ color: "#5B4034" }}>
              {outcome.ok
                ? step === "say" ? "Well pronounced" : "Correct"
                : outcome.skipped
                  ? "Here’s what it means. It will come back in your next practice."
                  : step === "say"
                    ? "Not quite. Check the pronunciation above. Now, the meaning."
                    : "Not quite. Here’s what it means."}
            </b>
          </div>
          <button className="btn primary" onClick={advance}>{step === "say" ? "Next: the meaning" : lastStep ? "Next word" : "Next"}</button>
        </>
      ) : typing ? (
        <div className="stack">
          <input
            className="input"
            autoFocus
            placeholder={step === "say" ? "Type the word in French" : "Type the English meaning"}
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && typed.trim() && check(typed)}
          />
          <button className="btn primary" disabled={!typed.trim()} onClick={() => check(typed)}>Check</button>
          <div className="row" style={{ gap: 8, justifyContent: "center" }}>
            {micSupported() && <button className="btn sm" style={{ whiteSpace: "nowrap" }} onClick={() => { setTyping(false); setMicErr(""); }}><Icon name="mic" size={16} /> Use voice</button>}
            <button className="btn sm" style={{ whiteSpace: "nowrap" }} onClick={skip}>{step === "mean" ? "Show the meaning" : "Skip"}</button>
          </div>
        </div>
      ) : (
        <div className="micdock">
          {listening && (
            <p className={"turn" + (phase === "cue" ? "" : " go")} aria-live="polite">
              {phase === "cue" ? "🔈 Listen…" : "🎙 Your turn: speak now"}
            </p>
          )}
          {listening && phase === "listening" && <Wave signal={heard} />}
          {quiet && (
            <p className="small center" style={{ color: "var(--scarlet)", margin: 0 }}>
              Nothing is coming through. Tap the button to stop, then try again, type or skip.
              <span className="xs muted" style={{ display: "block", wordBreak: "break-word" }}>Mic log: {micLog()}</span>
            </p>
          )}
          <button className={"mic" + (listening ? " rec" : "")} onClick={mic} aria-label={listening ? "Stop" : "Speak"}>
            {listening ? <span style={{ width: 26, height: 26, borderRadius: 6, background: "#FFF3E6" }} /> : <Icon name="mic" size={34} color="#FFF3E6" />}
          </button>
          <span className="small muted">{!listening ? (tapToSpeak ? "Your turn: tap and say it" : ready ? "Microphone ready: tap, listen, then speak" : prompt) : phase === "cue" ? "The word first, then you" : "Stops by itself after a pause, or tap"}</span>
          {!listening && isIPhone() && <span className="xs muted">🔈 Turn the sound on to hear the word before you speak.</span>}
          <div className="row" style={{ gap: 8, justifyContent: "center" }}>
            <button className="btn sm" style={{ whiteSpace: "nowrap" }} onClick={() => { stopMic(); setTyping(true); setMicErr(""); }}><Icon name="pen" size={16} /> Type instead</button>
            <button className="btn sm" style={{ whiteSpace: "nowrap" }} onClick={skip}>{step === "mean" ? "Show the meaning" : "Skip"}</button>
          </div>
        </div>
      )}
    </div>
  );
}
