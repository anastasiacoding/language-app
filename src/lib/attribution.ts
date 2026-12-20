// Where new users come from: an anonymous count of sign-ups by source.
// We remember where this visit started (link label or referring site) for the length of the browser tab
// and, when someone creates an account, add one line to a table that has no user id, no email and no time
// of day: just the date, the source, the first page and the device type.
import { supabase } from "./supabase";

const KEY = "fl_first_touch";

interface Touch {
  source: string;
  medium: string;
  campaign: string;
  referrer_host: string;
  landing_path: string;
  device: string;
}

function guess(host: string): { source: string; medium: string } {
  if (!host) return { source: "(direct)", medium: "" };
  const h = host.replace(/^www\./, "");
  if (h.includes("instagram")) return { source: "instagram", medium: "social" };
  if (h.includes("facebook")) return { source: "facebook", medium: "social" };
  if (h.includes("google.")) return { source: "google", medium: "organic" };
  if (h.includes("bing.")) return { source: "bing", medium: "organic" };
  if (h.includes("yandex")) return { source: "yandex", medium: "organic" };
  if (h.includes("duckduckgo")) return { source: "duckduckgo", medium: "organic" };
  if (h.includes("chatgpt") || h.includes("openai")) return { source: "chatgpt", medium: "ai" };
  if (h.includes("perplexity")) return { source: "perplexity", medium: "ai" };
  if (h.includes("claude.ai")) return { source: "claude", medium: "ai" };
  if (h.includes("reddit")) return { source: "reddit", medium: "social" };
  return { source: h, medium: "referral" };
}

/** Run once when the app starts. Keeps the first entry of this tab (the static pages do the same). */
export function captureFirstTouch() {
  try {
    if (sessionStorage.getItem(KEY)) return;
    const u = new URL(location.href);
    let ref = "";
    try { ref = document.referrer ? new URL(document.referrer).hostname : ""; } catch { /* ignore */ }
    if (ref === location.hostname) ref = "";
    const g = guess(ref);
    const t: Touch = {
      source: u.searchParams.get("utm_source") || g.source,
      medium: u.searchParams.get("utm_medium") || g.medium,
      campaign: u.searchParams.get("utm_campaign") || "",
      referrer_host: ref,
      landing_path: u.pathname,
      device: /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) ? "mobile" : "desktop",
    };
    sessionStorage.setItem(KEY, JSON.stringify(t));
  } catch { /* storage blocked: nothing to remember */ }
}

/** Run after a successful sign-up. Anonymous: no user id is sent. */
export async function logSignupSource() {
  let t: Touch | null = null;
  try { t = JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch { /* ignore */ }
  if (!t) t = { source: "(unknown)", medium: "", campaign: "", referrer_host: "", landing_path: "", device: "" };
  try {
    await supabase.rpc("log_signup_source", {
      p_source: t.source, p_medium: t.medium, p_campaign: t.campaign,
      p_referrer_host: t.referrer_host, p_landing_path: t.landing_path, p_device: t.device,
    });
  } catch { /* never block sign-up */ }
}
