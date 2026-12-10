import { useRef, useState } from "react";
import { falseFriendQuestion } from "../data/falseFriends";
import { recordActivity, GRAMMAR_MIN } from "../lib/activity";
import { Header, Icon } from "../components/ui";
import { track } from "../lib/analytics";

/** Endless quiz: a French false friend and three meanings (the real one, the English trap, another word's meaning). */
export default function FalseFriends() {
  const [q, setQ] = useState(() => falseFriendQuestion());
  const [chosen, setChosen] = useState<string | null>(null);
  const [count, setCount] = useState(1);
  const [right, setRight] = useState(0);
  const answered = useRef(0);
  const { item, options } = q;

  const choose = (o: string) => {
    if (chosen) return;
    setChosen(o);
    const ok = o === item.means;
    if (ok) setRight((r) => r + 1);
    answered.current++;
    track("false_friend_answer", "false-friends", ok ? "right" : "wrong");
    if (answered.current === GRAMMAR_MIN) recordActivity("grammar");
  };

  const next = () => {
    setQ(falseFriendQuestion(item));
    setChosen(null);
    setCount((c) => c + 1);
  };

  const ok = chosen === item.means;
  return (
    <div className="screen">
      <Header title="False friends" />
      <div className="row wrap" style={{ gap: 6 }}>
        <span className="chip">Looks like English, isn’t</span>
        <span className="xs muted">word {count}{count > 1 ? ` · ${right} right` : ""}</span>
      </div>
      <div className="card" style={{ padding: 22, alignItems: "center", gap: 6 }}>
        <p style={{ fontSize: 30, fontWeight: 700, textAlign: "center" }}>{item.fr}</p>
        <p className="small muted">What does it really mean?</p>
      </div>
      <div className="opts" style={{ gridTemplateColumns: "1fr" }}>
        {options.map((o) => (
          <button key={o} className={"opt long" + (chosen ? (o === item.means ? " right" : o === chosen ? " wrong" : "") : "")} onClick={() => choose(o)}>
            {o}
          </button>
        ))}
      </div>
      {chosen && (
        <div className={"card feedback " + (ok ? "ok" : "bad")} style={{ gap: 6, borderColor: "transparent" }}>
          <div className="row" style={{ gap: 8 }}>
            <Icon name={ok ? "check" : "x"} size={18} color={ok ? "#4E7D3A" : "#A4161A"} />
            <b>{ok ? "Correct" : `It means ${item.means}`}</b>
          </div>
          <p className="small" style={{ color: "var(--text)" }}>
            <i>{item.ex}</i> {item.exEn}
          </p>
          <p className="small muted">
            Not “{item.not}”: that’s <b>{item.notFr}</b>.
          </p>
        </div>
      )}
      {chosen && <button className="btn primary" onClick={next}>Next</button>}
    </div>
  );
}
