import { Link, useParams } from "react-router-dom";
import { classicExample } from "../data/classics";
import { FAQ } from "../data/faq";
import { RULE_MAP } from "../data/rules";
import { useFavorites } from "../lib/favorites";
import { Header, Star } from "../components/ui";

export default function Rule() {
  const { id } = useParams();
  const real = classicExample(id ?? "");
  const r = RULE_MAP.get(id!);
  const { favs, toggle } = useFavorites("rule");
  if (!r) return <div className="screen"><Header title="Rule" /><p className="muted">Rule not found.</p></div>;
  return (
    <div className="screen">
      <Header title={r.title} right={<button className="icon-btn" onClick={() => toggle(r.id)} aria-label="Favorite"><Star on={favs.has(r.id)} size={24} /></button>} />
      <div className="row" style={{ gap: 6 }}><span className="chip">{r.level}</span><span className="xs muted">{r.category}</span></div>
      <div className="card">{r.explain.map((p, i) => <p key={i} style={{ fontSize: 15 }}>{p}</p>)}</div>
      {r.table && (
        <div className="card flat">
          {r.table.map(([a, b, hl]) => (
            <div className="list-row" key={a} style={{ cursor: "default" }}>
              {/* The label keeps its width; a long value wraps instead of sliding over it. */}
              <span className="small" style={{ fontWeight: 600, flex: "0 0 auto", maxWidth: "38%" }}>{a}</span>
              <span style={{ fontWeight: 700, color: hl ? "var(--scarlet)" : "var(--text)", textAlign: "right", flex: "1 1 0", minWidth: 0, overflowWrap: "anywhere" }}>{b}</span>
            </div>
          ))}
        </div>
      )}
      <span className="label">Examples</span>
      <div className="card" style={{ gap: 12 }}>
        {r.examples.map(([fr, en]) => (
          <div key={fr} className="row" style={{ alignItems: "flex-start" }}>
            <div className="grow"><p style={{ fontWeight: 500 }}>{fr}</p><p className="small muted">{en}</p></div>
          </div>
        ))}
      </div>
      {real && (
        <>
          <span className="label">In real French</span>
          <div className="card tint" style={{ gap: 8 }}>
            <p lang="fr" style={{ fontWeight: 500 }}><Highlight text={real.line.fr} part={real.note.match} /></p>
            <p className="small muted">{real.line.en}</p>
            <p className="small">{real.note.text}</p>
            <span className="xs muted">{real.classic.author}, {real.classic.title} ({real.classic.year})</span>
            <Link to={`/start/${real.classic.slug}`} className="btn sm" style={{ alignSelf: "flex-start" }}>Read the whole fable aloud</Link>
          </div>
        </>
      )}
      {FAQ[r.id] && (
        <>
          <span className="label">Common questions</span>
          {FAQ[r.id].map(([q, a]) => (
            <div key={q} className="card" style={{ gap: 4 }}>
              <b>{q}</b>
              <p className="small">{a}</p>
            </div>
          ))}
        </>
      )}
      <Link to={`/practice/${r.id}`} className="btn primary">Practice ∞</Link>
    </div>
  );
}

/** The words the note is about, in bold scarlet inside the line. */
function Highlight({ text, part }: { text: string; part: string }) {
  const i = text.indexOf(part);
  if (i < 0) return <>{text}</>;
  return <>{text.slice(0, i)}<b style={{ color: "var(--scarlet)" }}>{part}</b>{text.slice(i + part.length)}</>;
}
