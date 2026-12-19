import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import { loadAllNouns } from "../data/nouns";
import { STARTERS } from "../data/starters";
import { RULE_MAP } from "../data/rules";
import { makeMistake, sentences, type Mistake } from "../lib/mistakes";
import { recordActivity, GRAMMAR_MIN } from "../lib/activity";
import { track } from "../lib/analytics";
import { Header, Icon, Spinner } from "../components/ui";

type Source = { title: string; list: string[] };

/**
 * Fix the mistakes: a real sentence from your books with one grammar mistake put in on purpose.
 * Find the wrong word, then choose how it should be. No voice, just reading.
 */
export default function FixMistakes() {
  const nav = useNavigate();
  const [sources, setSources] = useState<Source[] | null>(null);
  const [item, setItem] = useState<(Mistake & { from: string }) | null>(null);
  const [misses, setMisses] = useState<number[]>([]); // wrong taps
  const [found, setFound] = useState(false);
  const [hint, setHint] = useState(false);
  const [chosen, setChosen] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const recent = useRef<string[]>([]);
  const answered = useRef(0);

  useEffect(() => {
    (async () => {
      await loadAllNouns();
      const { data } = await supabase.from("texts").select("title, content").order("created_at", { ascending: false }).limit(30);
      const rows = (data ?? []).filter((t) => t.content);
      const use = rows.length ? rows : STARTERS.map((s) => ({ title: s.title, content: s.content }));
      // books can be long: take sentences from a few places in each
      setSources(
        use
          .map((t) => {
            const c: string = t.content;
            const parts = c.length > 60000 ? [0, 1, 2, 3, 4].map((k) => c.slice(Math.floor((c.length * k) / 5), Math.floor((c.length * k) / 5) + 12000)).join(" ") : c;
            return { title: t.title, list: sentences(parts) };
          })
          .filter((s) => s.list.length),
      );
    })();
  }, []);

  const next = () => {
    if (!sources?.length) return;
    for (let k = 0; k < 80; k++) {
      const src = sources[Math.floor(Math.random() * sources.length)];
      const s = src.list[Math.floor(Math.random() * src.list.length)];
      const m = makeMistake(s, recent.current);
      if (!m) continue;
      recent.current = [m.kind, ...recent.current].slice(0, 3);
      setItem({ ...m, from: src.title });
      setMisses([]);
      setFound(false);
      setHint(false);
      setChosen(null);
      window.scrollTo(0, 0);
      return;
    }
    setItem(null);
  };
  useEffect(() => {
    if (sources) next();
  }, [sources]);

  if (!sources) return <div className="screen"><Header title="Fix the mistakes" /><div className="center" style={{ paddingTop: 40 }}><Spinner /></div></div>;

  if (!item)
    return (
      <div className="screen">
        <Header title="Fix the mistakes" />
        <p className="empty small">No sentences to practise yet. Add a book in the Library, and its sentences will appear here.</p>
        <button className="btn primary" onClick={() => nav("/")}>Go to the Library</button>
      </div>
    );

  const tap = (i: number) => {
    if (found) return;
    if (i === item.index) return setFound(true);
    const m = [...misses, i];
    setMisses(m);
    if (m.length >= 2) setFound(true); // show it after two misses
  };

  const choose = (o: string) => {
    if (chosen) return;
    setChosen(o);
    const ok = o === item.right && misses.length === 0;
    setScore((s) => ({ right: s.right + (ok ? 1 : 0), total: s.total + 1 }));
    answered.current++;
    track("fix_answer", `fix/${item.rule}`, ok ? "right" : "wrong");
    if (answered.current === GRAMMAR_MIN) recordActivity("grammar");
  };

  const rule = RULE_MAP.get(item.rule);
  const ok = chosen === item.right;
  return (
    <div className="screen">
      <Header title="Fix the mistakes" />
      <div className="row wrap" style={{ gap: 6 }}>
        {chosen || hint ? <span className="chip">{item.kind}</span> : <span className="chip">One mistake</span>}
        <span className="xs muted">{score.total ? `${score.right} of ${score.total} found and fixed` : "from your books"}</span>
      </div>

      <div className="card" style={{ padding: 22 }}>
        <p className="xs muted" style={{ margin: 0 }}>{chosen ? "Corrected" : found ? "Choose how it should be" : "Tap the word that’s wrong"}</p>
        <p lang="fr" style={{ fontSize: 21, lineHeight: 1.7, margin: 0 }}>
          {item.tokens.map((t, i) => {
            const isIt = i === item.index;
            const missed = misses.includes(i);
            const style: React.CSSProperties = { cursor: found ? "default" : "pointer", borderRadius: 6, padding: "1px 2px" };
            let word = t.word;
            if (isIt && found && !chosen) Object.assign(style, { color: "var(--scarlet)", fontWeight: 700, borderBottom: "2px solid var(--scarlet)" });
            if (isIt && chosen) {
              word = item.right;
              Object.assign(style, { color: "#3e6b2c", fontWeight: 700 });
            }
            if (missed && !isIt) Object.assign(style, { background: "var(--line)", textDecoration: "line-through", textDecorationColor: "#b9a9a0" });
            return (
              <span key={i}>
                {t.pre}
                <span role={found ? undefined : "button"} onClick={() => tap(i)} style={style}>{word}</span>
                {t.post}{" "}
              </span>
            );
          })}
        </p>
        {chosen && <p className="xs muted" style={{ margin: 0 }}>Was: <s>{item.wrong}</s> · from “{item.from}”</p>}
      </div>

      {!found && (
        <div className="row" style={{ gap: 10, justifyContent: "center" }}>
          {misses.length === 1 && <span className="small" style={{ color: "var(--scarlet)" }}>Not this one. Look again.</span>}
          {!hint && <button className="btn sm" onClick={() => setHint(true)}>Hint: what kind of mistake?</button>}
          {hint && <span className="small muted">Look for: <b>{item.kind.toLowerCase()}</b></span>}
        </div>
      )}

      {found && (
        <div className="opts" style={item.options.some((o) => o.length > 12) ? { gridTemplateColumns: "1fr" } : item.options.length === 3 ? { gridTemplateColumns: "1fr 1fr 1fr" } : undefined}>
          {item.options.map((o) => (
            <button key={o} className={"opt" + (chosen ? (o === item.right ? " right" : o === chosen ? " wrong" : "") : "")} onClick={() => choose(o)}>{o}</button>
          ))}
        </div>
      )}

      {chosen && (
        <div className={"card feedback " + (ok ? "ok" : "bad")} style={{ gap: 6, borderColor: "transparent" }}>
          <div className="row" style={{ gap: 8 }}>
            <Icon name={ok ? "check" : "x"} size={18} color={ok ? "#4E7D3A" : "#A4161A"} />
            <b>{ok ? `Right: ${item.right}` : `It’s ${item.right}`}</b>
          </div>
          <p className="small" style={{ color: "var(--text)", margin: 0 }}>{item.explain}</p>
          {rule && (
            <button className="btn ghost sm" style={{ alignSelf: "flex-start", padding: 0, height: "auto" }} onClick={() => nav(`/grammar/${rule.id}`)}>
              Rule: {rule.title} ›
            </button>
          )}
        </div>
      )}

      {chosen && <button className="btn primary" onClick={next}>Next sentence</button>}
      {!chosen && found && misses.length >= 2 && <p className="small muted center">Here it is. Now choose the right form.</p>}
    </div>
  );
}
