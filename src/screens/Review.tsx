import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase, type WordRow } from "../lib/supabase";
import { speechSupported, startRecognition, speechTrace, silentInput, silentMessage, isIOS, listenOnce, micUsedOnPage, type Recorder, type OnceRecorder } from "../lib/speech";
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
function takeFresh(): { queue: WordRow[]; i: number; step: Step; said: number; meant: number } | null {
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
  const [typing, setTyping] = useState(!speechSupported());
  const [typed, setTyped] = useState("");
  const [quiet, setQuiet] = useState(false);
  const [trace, setTrace] = useState(""); // listening for a while and nothing heard
  const [said, setSaid] = useState(0); // pronunciation right
  const [meant, setMeant] = useState(0); // meaning right
  const rec = useRef<Recorder | null>(null);
  const once = useRef<OnceRecorder | null>(null); // iPhone: one recognizer per answer, never cut
  const [phase, setPhase] = useState<"cue" | "listening">("listening");
  const startedAt = useRef(0);

  useEffect(() => {
    const saved = takeFresh();
    if (saved) {
      setQueue(saved.queue);
      setI(saved.i);
      setStep(saved.step);
      setSaid(saved.said);
      setMeant(saved.meant);
    } else
      supabase.from("words").select("*").eq("learned", false).order("correct_streak").limit(15).then(({ data }) => setQueue((data ?? []).sort(() => Math.random() - 0.5)));
    return () => {
      rec.current?.abort();
      once.current?.cancel();
    };
  }, []);

  // Tell right away when the microphone runs but nothing comes through.
  useEffect(() => {
    if (!listening) return setQuiet(false);
    const t = setInterval(() => setQuiet(!heardRef.current && Date.now() - startedAt.current > 9000), 500);
    return () => clearInterval(t);
  }, [listening]);
  const heardRef = useRef("");

  const meaning = useMeaning(queue?.[i]?.word, queue?.[i]?.translation ?? "");

  if (!queue) return <div className="screen" style={{ alignItems: "center", paddingTop: 80 }}><Spinner /></div>;
  const w = queue[i];

  /** iPhone: every recording starts on a freshly loaded page, where the microphone works like the first time. */
  const fresh = (next: { i: number; step: Step }): boolean => {
    if (!isIOS() || !micUsedOnPage() || !queue) return false;
    try {
      sessionStorage.setItem(FRESH_KEY, JSON.stringify({ queue, ...next, said, meant, at: Date.now() }));
    } catch {
      return false;
    }
    rec.current?.abort();
    location.reload();
    return true;
  };

  const stopMic = () => {
    rec.current?.abort();
    rec.current = null;
    const o = once.current;
    once.current = null;
    o?.cancel();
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

  const finish = async () => {
    setListening(false);
    const r = rec.current;
    rec.current = null;
    const o = once.current;
    once.current = null;
    let answer: string;
    if (o) {
      o.finish();
      answer = ((await o.done) || heardRef.current).trim();
    } else answer = ((await r?.stop()) ?? heardRef.current).trim();
    setHeard(answer);
    if (!answer) {
      track("mic_empty", "review/" + step, speechTrace());
      setTrace(speechTrace());
      // Don't block the word on a deaf microphone: the meaning can always be typed.
      if (step === "mean") setTyping(true);
      if (silentInput()) return setMicErr(silentMessage());
      setMicErr(
        step === "say" && w && w.word.length <= 4
          ? `We didn’t hear anything. Short words are hard for speech recognition: say it twice, a little slower (“${w.word}… ${w.word}”), or skip.`
          : "We didn’t hear anything. Try again, type your answer, or skip.",
      );
      return;
    }
    check(answer);
  };

  const mic = () => {
    if (rec.current || once.current) return void finish();
    if (fresh({ i, step })) return;
    resetStep();
    startedAt.current = Date.now();
    setListening(true);
    if (isIOS() && w) {
      // iPhone: hear the word, then answer; the recording ends by itself after a pause.
      setPhase("cue");
      const o = listenOnce(
        step === "say" ? "fr-FR" : "en-US",
        { text: w.word, lang: "fr-FR" },
        (t) => {
          heardRef.current = t;
          setHeard(t);
        },
        (p) => {
          setPhase(p);
          if (p === "listening") startedAt.current = Date.now();
        },
      );
      once.current = o;
      o.done.then(() => {
        if (once.current === o) void finish();
      });
      return;
    }
    rec.current = startRecognition(
      step === "say" ? "fr-FR" : "en-US",
      (f, it) => {
        const all = (f + " " + it).trim();
        heardRef.current = all;
        setHeard(all);
      },
      (msg) => {
        setMicErr(msg + " You can also type your answer or skip.");
        setListening(false);
        rec.current = null;
      },
      () => void finish(),
    );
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
    setTyping(!speechSupported());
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
            {speechSupported() && <button className="btn sm" style={{ whiteSpace: "nowrap" }} onClick={() => { setTyping(false); setMicErr(""); }}><Icon name="mic" size={16} /> Use voice</button>}
            <button className="btn sm" style={{ whiteSpace: "nowrap" }} onClick={skip}>{step === "mean" ? "Show the meaning" : "Skip"}</button>
          </div>
        </div>
      ) : (
        <div className="micdock">
          {listening && once.current && (
            <p className={"turn" + (phase === "cue" ? "" : " go")} aria-live="polite">
              {phase === "cue" ? "🔈 Listen…" : "🎙 Your turn: speak now"}
            </p>
          )}
          {listening && <Wave signal={heard} />}
          {quiet && (
            <p className="small center" style={{ color: "var(--scarlet)", margin: 0 }}>
              Nothing is coming through. Tap the button to stop, then try again, type or skip.
            </p>
          )}
          <button className={"mic" + (listening ? " rec" : "")} onClick={mic} aria-label={listening ? "Stop" : "Speak"}>
            {listening ? <span style={{ width: 26, height: 26, borderRadius: 6, background: "#FFF3E6" }} /> : <Icon name="mic" size={34} color="#FFF3E6" />}
          </button>
          <span className="small muted">{!listening ? prompt : once.current ? (phase === "cue" ? "The word first, then you" : "Stops by itself after a pause") : "Listening… tap to finish"}</span>
          {!listening && isIOS() && <span className="xs muted">🔈 Turn the sound on to hear the word before you speak.</span>}
          <div className="row" style={{ gap: 8, justifyContent: "center" }}>
            <button className="btn sm" style={{ whiteSpace: "nowrap" }} onClick={() => { stopMic(); setTyping(true); setMicErr(""); }}><Icon name="pen" size={16} /> Type instead</button>
            <button className="btn sm" style={{ whiteSpace: "nowrap" }} onClick={skip}>{step === "mean" ? "Show the meaning" : "Skip"}</button>
          </div>
        </div>
      )}
    </div>
  );
}
