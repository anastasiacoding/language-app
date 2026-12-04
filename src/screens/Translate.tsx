import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { translateLong, translateFrEn, enFrDictionary, type Dir } from "../lib/translate";
import { gloss, tidyMeaning } from "../lib/ipa";
import { speechSupported, startRecognition, type Recorder } from "../lib/speech";
import { saveWords } from "../lib/supabase";
import { guessGender } from "../data/nouns";
import { tokenize, FR_STOP } from "../lib/score";
import { Header, Icon, Spinner } from "../components/ui";

export default function Translate({ embedded = false }: { embedded?: boolean }) {
  const [params] = useSearchParams();
  const [src, setSrc] = useState(params.get("q") ?? "");
  const [dir, setDirState] = useState<Dir>(() => (params.get("q") ? "fr-en" : ((() => { try { return localStorage.getItem("translateDir"); } catch { return null; } })() as Dir) || "fr-en"));
  const setDir = (d: Dir) => { setDirState(d); try { localStorage.setItem("translateDir", d); } catch { /* private mode */ } };
  const fromFr = dir === "fr-en";
  const swap = () => {
    rec.current?.abort();
    setListening(false);
    setDir(fromFr ? "en-fr" : "fr-en");
    if (out) { setSrc(out); setOut(""); setWords([]); }
  };
  const [out, setOut] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [listening, setListening] = useState(false);
  const [words, setWords] = useState<{ fr: string; en: string; g?: string }[]>([]);
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState(false);
  const [dictHits, setDictHits] = useState<{ fr: string; pos: string; common: boolean }[]>([]);
  const rec = useRef<Recorder | null>(null);

  const run = async (text = src, d: Dir = dir) => {
    if (!text.trim()) return;
    setErr("");
    setBusy(true);
    setWords([]);
    try {
      let res = "";
      if (d === "en-fr") {
        // One word or a short phrase: machine translation is unreliable here ("calm" → "super"),
        // so check it against the dictionary and prefer the dictionary when they disagree.
        const dict = await enFrDictionary(text);
        if (dict.length) {
          const mt = await translateLong(text, d).catch(() => "");
          const mtWord = mt.toLowerCase().replace(/[.!?]$/, "").trim();
          const agrees = dict.some((h) => h.fr === mtWord) || (await gloss(mtWord).catch(() => null))?.toLowerCase().split(/[,;] /).some((g) => g.replace(/^to /, "") === text.toLowerCase().trim().replace(/^to /, ""));
          res = agrees || !dict[0].common ? mt || dict[0].fr : dict.filter((h) => h.common).slice(0, 3).map((h) => h.fr).join(", ");
          setDictHits(dict);
        } else setDictHits([]);
      } else setDictHits([]);
      if (!res) res = await translateLong(text, d);
      setOut(res);
      // The French side of the pair: the input for fr→en, the result for en→fr.
      const french = d === "fr-en" ? text : res;
      const uniq = Array.from(new Set(tokenize(french).filter((w) => w.length > 2 && !FR_STOP.has(w)))).slice(0, 5);
      const ws = await Promise.all(
        uniq.map(async (w) => {
          const g = guessGender(w);
          return { fr: w, en: (await gloss(w)) ?? (g?.sure && g.en ? g.en : tidyMeaning(await translateFrEn(w).catch(() => ""))), g: g?.sure ? (g.g === "m" ? "masculine" : "feminine") : undefined };
        }),
      );
      setWords(ws.filter((w) => w.en && w.en.toLowerCase() !== w.fr));
    } catch (e: any) {
      setErr(e.message || "Translation failed.");
    }
    setBusy(false);
  };

  useEffect(() => {
    if (params.get("q")) run(params.get("q")!);
  }, []);

  const mic = () => {
    if (listening) {
      rec.current?.stop();
      setListening(false);
      return;
    }
    setListening(true);
    rec.current = startRecognition(fromFr ? "fr-FR" : "en-US", (f, i) => setSrc((f + " " + i).trim()));
  };

  return (
    <div className={embedded ? "stack" : "screen"} style={embedded ? { gap: 14 } : undefined}>
      {!embedded && <Header title="Translate" />}
      <div className="row" style={{ justifyContent: "center", gap: 10 }}>
        <span style={{ fontWeight: 600, minWidth: 64, textAlign: "right" }}>{fromFr ? "French" : "English"}</span>
        <button className="btn sm" onClick={swap} aria-label="Swap languages" style={{ padding: "6px 14px" }}>⇄</button>
        <span style={{ fontWeight: 600, minWidth: 64 }}>{fromFr ? "English" : "French"}</span>
      </div>
      <div className="card">
        <div className="row between">
          <span className="label">{fromFr ? "French" : "English"}</span>
          {speechSupported() && <button className="icon-btn" onClick={mic} aria-label="Dictate"><Icon name="mic" size={20} color={listening ? "#A4161A" : "#6B5850"} /></button>}
        </div>
        <textarea className="input" style={{ border: 0, padding: 0, minHeight: 80, fontSize: 18, fontWeight: 500 }} placeholder={fromFr ? "Il était une fois…" : "Once upon a time…"} value={src} onChange={(e) => setSrc(e.target.value)} />
        <button className="btn primary sm" style={{ alignSelf: "flex-end" }} onClick={() => run()} disabled={busy}>Translate</button>
      </div>
      {busy && <div className="row"><Spinner /><span className="small muted">Translating…</span></div>}
      {out && (
        <div className="card tint">
          <div className="row between">
            <span className="label" style={{ color: "#5B4034" }}>{fromFr ? "English" : "French"}</span>
            <button className="btn sm" onClick={async () => { try { await navigator.clipboard.writeText(out); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* not allowed */ } }}>{copied ? "Copied" : "Copy"}</button>
          </div>
          <p lang={fromFr ? "en" : "fr"} style={{ fontSize: 18, fontWeight: 500, color: "#5B4034" }}>{out}</p>
        </div>
      )}
      {!fromFr && out && dictHits.length > 1 && (
        <p className="small muted" style={{ margin: 0 }}>
          In the dictionary:{" "}
          {dictHits.map((h, i) => (
            <span key={h.fr}>{i > 0 && " · "}<b lang="fr" style={{ color: "var(--text)" }}>{h.fr}</b> <span className="xs">({({ n: "noun", v: "verb", adj: "adjective", adv: "adverb", prep: "preposition", pron: "pronoun", conj: "conjunction", num: "number", det: "determiner" } as Record<string, string>)[h.pos] ?? h.pos})</span></span>
          ))}
        </p>
      )}
      {words.length > 0 && (
        <>
          <span className="label">{fromFr ? "Words from this phrase" : "French words in the translation"}</span>
          <div className="card flat">
            {words.map((w) => (
              <div className="list-row" key={w.fr} style={{ cursor: "default" }}>
                <div className="grow"><div className="t">{w.fr}</div><div className="s">{w.en}{w.g ? ` · ${w.g}` : ""}</div></div>
                <button className="icon-btn" aria-label="Add to My words" onClick={async () => { await saveWords([{ word: w.fr, translation: w.en, reason: "meaning" }]); setSaved(new Set(saved).add(w.fr)); }}>
                  <Icon name={saved.has(w.fr) ? "check" : "plus"} size={18} color="#6B5850" />
                </button>
              </div>
            ))}
          </div>
        </>
      )}
      {err && <p className="err">{err}</p>}
      <p className="xs muted">Machine translation by MyMemory. Only the text you translate is sent.</p>
    </div>
  );
}
