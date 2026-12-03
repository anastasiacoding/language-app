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
