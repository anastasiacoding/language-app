import { useRef, useState } from "react";
import { FALSE_FRIENDS, falseFriendQuestion } from "../data/falseFriends";
import { recordActivity, GRAMMAR_MIN } from "../lib/activity";
import { Header, Icon, Seg } from "../components/ui";
import { track } from "../lib/analytics";

type Tab = "list" | "practice";

/** False friends: the full list to read (same as the open page), and an endless quiz. */
export default function FalseFriends() {
  const [tab, setTab] = useState<Tab>(() => {
    try {
      return (localStorage.getItem("ffTab") as Tab) || "list";
    } catch {
      return "list";
    }
  });
  const pick = (t: Tab) => {
    setTab(t);
    try {
      localStorage.setItem("ffTab", t);
    } catch {
      /* private mode */
    }
  };
  return (
    <div className="screen">
      <Header title="False friends" />
      <Seg items={[{ id: "list", label: `List · ${FALSE_FRIENDS.length}` }, { id: "practice", label: "Practice" }]} value={tab} onChange={pick} />
      {tab === "list" ? <List /> : <Quiz />}
    </div>
  );
}

/** Every false friend: the real meaning in green, the English trap in red, an example. */
function List() {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const list = FALSE_FRIENDS.filter((f) => !query || (f.fr + " " + f.means + " " + f.not + " " + f.notFr).toLowerCase().includes(query));
  return (
    <>
      <p className="small muted">French words that look like English ones but mean something else. Green is what the word means, red is the trap.</p>
      <label className="card row" style={{ padding: "12px 14px", gap: 10, flexDirection: "row" }}>
        <Icon name="search" size={20} color="#6B5850" />
        <input className="grow" style={{ border: 0, outline: 0, background: "none", fontSize: 16 }} placeholder="Search a word" value={q} onChange={(e) => setQ(e.target.value)} />
      </label>
      {list.length === 0 && <p className="empty small">No word matches.</p>}
      {list.length > 0 && (
        <div className="card flat">
          {list.map((f) => (
            <div key={f.fr} className="list-row" style={{ flexDirection: "column", alignItems: "stretch", gap: 4, overflowWrap: "anywhere" }}>
              <div className="t" lang="fr">{f.fr}</div>
              <div className="small" style={{ color: "var(--green)", fontWeight: 600 }}>✓ {f.means}</div>
              <div className="small" style={{ color: "var(--scarlet)", fontWeight: 600 }}>
                ✗ not <s>{f.not}</s> <span style={{ fontWeight: 400 }}>(that’s <i lang="fr">{f.notFr}</i>)</span>
              </div>
              <div className="xs muted"><i lang="fr">{f.ex}</i> {f.exEn}</div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/** Endless quiz: a French false friend and three meanings (the real one, the English trap, another word's meaning). */
function Quiz() {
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
    <>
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
    </>
  );
}
