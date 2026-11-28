import { useState, type ReactNode } from "react";
import { Lion } from "./Lion";
import { Icon } from "./ui";
import { track } from "../lib/analytics";
import { FEEDBACK_URL } from "../screens/About";

/** A public place to rate the app. Set it once there is one (App Store, Google Play, AlternativeTo…). */
export const REVIEW_URL: { url: string; label: string } | null = null;

const SITE = "https://frenchlion.app/";
const KEY = "rateCard";
const ASK_AFTER_DAYS = 3; // practice days before we ask
const ASK_AGAIN_AFTER = 30; // days after "not now"

const REVIEW_MAIL =
  "mailto:hello@frenchlion.app?subject=" +
  encodeURIComponent("My review of French Lion") +
  "&body=" +
  encodeURIComponent("What I like about French Lion:\n\n\nWhat could be better:\n\n\nMay I quote you on the website? (yes / no, and with which first name)\n");

type Saved = { state: "later" | "done"; at: number };
const load = (): Saved | null => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {
    return null;
  }
};
const save = (state: Saved["state"]) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ state, at: Date.now() }));
  } catch {
    /* private mode */
  }
};

export async function shareApp(where: string) {
  track("share_app", where);
  const data = { title: "French Lion", text: "A free app to practice French: read aloud, grammar A1–B2, no ads.", url: SITE };
  try {
    if (navigator.share) return void (await navigator.share(data));
    await navigator.clipboard.writeText(SITE);
    alertCopied();
  } catch {
    /* share sheet closed */
  }
}
let copiedTimer = 0;
function alertCopied() {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = "Link copied";
  document.body.appendChild(el);
  clearTimeout(copiedTimer);
  copiedTimer = window.setTimeout(() => el.remove(), 1800);
}

/** Shown on Home and Progress after a few practice days; answering it once hides it everywhere. */
export function RateCard({ activeDays, where }: { activeDays: number; where: "home" | "progress" }) {
  const [step, setStep] = useState<"ask" | "yes" | "no" | "hidden">("ask");
  // Activity loads after the screen opens, so decide on every render.
  const saved = load();
  const eligible =
    activeDays >= ASK_AFTER_DAYS &&
    saved?.state !== "done" &&
    !(saved?.state === "later" && Date.now() - saved.at < ASK_AGAIN_AFTER * 864e5);
  if (step === "ask" && !eligible) return null;
  if (step === "hidden") return null;

  const close = (state: Saved["state"]) => {
    save(state);
    setStep("hidden");
  };

  const shell = (children: ReactNode) => (
    <div className="card tint" style={{ gap: 10, position: "relative" }}>
      <button className="icon-btn" aria-label="Not now" onClick={() => { track("rate_later", where); close("later"); }} style={{ position: "absolute", top: 8, right: 8 }}>
        <Icon name="x" size={18} color="#6B5850" />
      </button>
      {children}
    </div>
  );

  if (step === "ask")
    return shell(
      <>
        <div className="row" style={{ gap: 12, paddingRight: 24 }}>
          <Lion mood="happy" size={48} />
          <div className="stack" style={{ gap: 2 }}>
            <b>Enjoying French Lion?</b>
            <span className="small muted">It’s free and made by one person. Your opinion helps a lot.</span>
          </div>
        </div>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn sm primary" style={{ flex: 1 }} onClick={() => { track("rate_yes", where); setStep("yes"); }}>Yes, I like it</button>
          <button className="btn sm" style={{ flex: 1 }} onClick={() => { track("rate_no", where); setStep("no"); }}>Not really</button>
        </div>
      </>,
    );

  if (step === "yes")
    return shell(
      <>
        <b style={{ paddingRight: 24 }}>Thank you, the lion purrs 🦁</b>
        <span className="small muted">The best way to help is to tell others about it:</span>
        <div className="stack" style={{ gap: 8 }}>
          {REVIEW_URL && (
            <a className="btn sm primary" style={{ width: "100%" }} href={REVIEW_URL.url} target="_blank" rel="noopener" onClick={() => { track("rate_store", where); close("done"); }}>
              {REVIEW_URL.label}
            </a>
          )}
          <button className={"btn sm" + (REVIEW_URL ? "" : " primary")} style={{ width: "100%" }} onClick={() => { shareApp(where); close("done"); }}>
            Share with a friend
          </button>
          <a className="btn sm" style={{ width: "100%" }} href={REVIEW_MAIL} onClick={() => { track("rate_review_mail", where); close("done"); }}>
            Write a short review
          </a>
        </div>
      </>,
    );

  return shell(
    <>
      <b style={{ paddingRight: 24 }}>What should the lion do better?</b>
      <span className="small muted">Tell me what’s missing or annoying. I read every message and fix things fast.</span>
      <a className="btn sm primary" style={{ width: "100%" }} href={FEEDBACK_URL} onClick={() => { track("rate_feedback", where); close("done"); }}>
        Tell me
      </a>
    </>,
  );
}

/** Always available in Profile. */
export function SupportRows({ Row }: { Row: (p: { t: string; s?: string; right?: ReactNode; onClick?: () => void }) => ReactNode }) {
  const chev = <Icon name="chev" size={18} color="#6B5850" />;
  const go = (url: string, ev: string) => () => { track(ev, "profile"); window.open(url, url.startsWith("mailto:") ? "_self" : "_blank"); };
  return (
    <>
      {REVIEW_URL && <>{Row({ t: REVIEW_URL.label, right: chev, onClick: go(REVIEW_URL.url, "rate_store") })}</>}
      {Row({ t: "Share with a friend", s: "Send a link to French Lion", right: chev, onClick: () => shareApp("profile") })}
      {Row({ t: "Write a review", s: "What you like, what could be better", right: chev, onClick: go(REVIEW_MAIL, "rate_review_mail") })}
      {Row({ t: "Send feedback or report a bug", right: chev, onClick: go(FEEDBACK_URL, "rate_feedback") })}
    </>
  );
}
