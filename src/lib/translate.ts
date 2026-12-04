// Free machine translation through the MyMemory API (Translated srl, Italy).
// Only the text to translate is sent: never names, emails or account data.

const cache = new Map<string, string>();

export type Dir = "fr-en" | "en-fr";

export async function translateFrEn(text: string): Promise<string> {
  return translate(text, "fr-en");
}

export async function translate(text: string, dir: Dir): Promise<string> {
  const q = text.trim().slice(0, 480);
  if (!q) return "";
  const key = dir + "|" + q;
  if (cache.has(key)) return cache.get(key)!;
  const url = `https://api.mymemory.translated.net/get?langpair=${dir === "fr-en" ? "fr|en" : "en|fr"}&q=${encodeURIComponent(q)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Translation service unavailable");
  const json = await res.json();
  const t: string = json?.responseData?.translatedText ?? "";
  if (!t || /MYMEMORY WARNING/i.test(t)) throw new Error("Daily translation limit reached. Try again tomorrow.");
  const clean = t.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  cache.set(key, clean);
  return clean;
}

/** Translates long text in sentence-sized chunks. */
export async function translateLong(text: string, dir: Dir = "fr-en"): Promise<string> {
  if (text.length <= 480) return translate(text, dir);
  const parts = text.match(/[^.!?]+[.!?]*/g) ?? [text];
  const out: string[] = [];
  let buf = "";
  for (const p of parts) {
    if ((buf + p).length > 450) {
      out.push(await translate(buf, dir));
      buf = "";
    }
    buf += p;
  }
  if (buf.trim()) out.push(await translate(buf, dir));
  return out.join(" ");
}

/** English → French dictionary candidates for a word or short phrase (reversed Wiktionary), best first. */
export type DictHit = { fr: string; pos: string; common: boolean };
const enFrShards = new Map<string, Promise<Record<string, [string, string, number][]>>>();
export async function enFrDictionary(text: string): Promise<DictHit[]> {
  const e = text.toLowerCase().trim().replace(/^(to|a|an|the) /, "").replace(/[^a-z' \-]/g, "").trim();
  if (!e || e.split(/\s+/).length > 3) return [];
  const k = (e.replace(/[^a-z]/g, "").slice(0, 2) + "__").slice(0, 2);
  if (!enFrShards.has(k))
    enFrShards.set(k, fetch(import.meta.env.BASE_URL + `en-fr/${k}.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({})));
  const d = await enFrShards.get(k)!;
  return (d[e] ?? []).map(([fr, pos, n]) => ({ fr, pos, common: n >= 2 }));
}
