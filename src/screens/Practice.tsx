import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import { RULE_MAP, RULES } from "../data/rules";
import { nextItem, loadWords, hasGenerator, type Item } from "../lib/practice";

/** "all": a different rule for every example. */
const MIXABLE = RULES.filter((r) => hasGenerator(r.id)).map((r) => r.id);
const pickRule = (id: string, prev?: string) => {
  if (id !== "all") return id;
  let r = MIXABLE[Math.floor(Math.random() * MIXABLE.length)];
  if (r === prev) r = MIXABLE[Math.floor(Math.random() * MIXABLE.length)];
  return r;
};
import { recordActivity, GRAMMAR_MIN } from "../lib/activity";
import { Header, Icon } from "../components/ui";
import { track } from "../lib/analytics";

export default function Practice() {
  const { id } = useParams();
  const nav = useNavigate();
  const all = id === "all";
  const [ruleId, setRuleId] = useState(() => pickRule(id!));
  const rule = RULE_MAP.get(ruleId);
  const [item, setItem] = useState<Item>(() => nextItem(ruleId));
  const [chosen, setChosen] = useState<string | null>(null);
  const [count, setCount] = useState(1);

  useEffect(() => {
    // switch to the large word list as soon as it's loaded
    loadWords().then(() => setItem((cur) => (chosen ? cur : nextItem(ruleId))));
  }, [id]);

  const answered = useRef(0);
  const choose = (o: string) => {
    if (chosen) return;
    setChosen(o);
    answered.current++;
    track("grammar_answer", `practice/${ruleId}`, o === item.answer ? "right" : "wrong");
    if (answered.current === GRAMMAR_MIN) recordActivity("grammar");
  };

  const next = () => {
    const r = pickRule(id!, ruleId);
    setRuleId(r);
    setItem(nextItem(r, r === ruleId ? item : undefined));
    setChosen(null);
    setCount((c) => c + 1);
  };



  if (!rule) return <div className="screen"><Header title="Practice" /></div>;
  const ok = chosen === item.answer;
  const long = item.options.some((o) => o.length > (item.options.length === 6 ? 7 : 16));
  return (
    <div className="screen">
      <Header title={all ? "Practice all rules" : "Practice"} />
      <div className="row wrap" style={{ gap: 6 }}>
        {all ? (
          <button className="chip" style={{ border: 0, cursor: "pointer" }} onClick={() => nav(`/grammar/${rule.id}`)}>{rule.title} ›</button>
        ) : (
          <span className="chip">{rule.title}</span>
        )}
        <span className="xs muted">example {count} · no score, practice as long as you like</span>
      </div>
      <div className="card" style={{ padding: 22 }}>
        {item.prompt ? (
          <>
            <p style={{ fontSize: 20, fontWeight: 600, lineHeight: 1.4 }}>{item.prompt}</p>
            {chosen && <p style={{ fontSize: 18, fontWeight: 600, color: ok ? "var(--green)" : "var(--scarlet)" }}>{item.answer}</p>}
          </>
        ) : (
          <p style={{ fontSize: item.before || item.after.length > 20 ? 22 : 30, fontWeight: 600, lineHeight: 1.4, textAlign: item.before || item.after.length > 20 ? "left" : "center" }}>
            {item.before}
            <span style={{ color: chosen ? (ok ? "var(--green)" : "var(--scarlet)") : "var(--scarlet)", borderBottom: chosen ? "none" : "2px solid var(--scarlet)", padding: "0 4px" }}>{chosen ? item.answer : "\u00A0\u00A0\u00A0\u00A0"}</span>
            {item.after}
          </p>
        )}
        {item.en && <p className="small muted">{item.en}</p>}
      </div>
      <div className="opts" style={long ? { gridTemplateColumns: "1fr" } : item.options.length === 3 || item.options.length === 6 ? { gridTemplateColumns: "1fr 1fr 1fr" } : undefined}>
        {item.options.map((o) => (
          <button key={o} className={"opt" + (long ? " long" : "") + (chosen ? (o === item.answer ? " right" : o === chosen ? " wrong" : "") : "")} onClick={() => choose(o)}>{o}</button>
        ))}
      </div>
      {chosen && (
        <div className={"card feedback " + (ok ? "ok" : "bad")} style={{ gap: 4, borderColor: "transparent" }}>
          <div className="row" style={{ gap: 8 }}>
            <Icon name={ok ? "check" : "x"} size={18} color={ok ? "#4E7D3A" : "#A4161A"} />
            <b>{ok ? `Correct: ${item.answer}` : `It’s ${item.answer}`}</b>
          </div>
          <p className="small" style={{ color: "var(--text)" }}>{item.explain}</p>
        </div>
      )}
      <div className="row" style={{ gap: 10 }}>

        {chosen && <button className="btn primary" onClick={next}>Next</button>}
      </div>
    </div>
  );
}
