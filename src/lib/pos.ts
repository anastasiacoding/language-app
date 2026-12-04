import { guessGender } from "../data/nouns";
import { verbGroup } from "./conjugate";

// Part of speech of French words (Wiktionary), split by the first two letters like the other dictionaries.
const shards = new Map<string, Promise<Record<string, string>>>();
const key = (w: string) => (w.toLowerCase().replace(/œ/g, "o").replace(/æ/g, "a").normalize("NFD").replace(/[^a-z]/g, "") + "__").slice(0, 2);
async function raw(w: string): Promise<string | undefined> {
  const k = key(w);
  if (!shards.has(k)) shards.set(k, fetch(import.meta.env.BASE_URL + `pos/${k}.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({})));
  return (await shards.get(k)!)[w];
}

const NAMES: Record<string, string> = { n: "noun", v: "verb", adj: "adjective", adv: "adverb", prep: "preposition", pron: "pronoun", conj: "conjunction", num: "number", det: "determiner", art: "article", intj: "interjection" };

/** A short grammatical label: "noun, masculine", "verb, 1st group (-er)", "adjective", "form of faire (verb, 3rd group, irregular)". */
export async function wordLabel(word: string, hint?: string): Promise<string> {
  const w = word.toLowerCase().replace(/'/g, "’").trim();
  const v = await raw(w);
  const [own, ptr] = (v ?? "").split("|=").length > 1 ? (v ?? "").split("|=") : v?.startsWith("=") ? ["", v.slice(1)] : [v ?? "", ""];
  const list = own ? own.split(",") : [];
  const first = hint ?? list[0];
  const describe = (p: string, lemma: string) => {
    if (p === "n") {
      const g = guessGender(lemma);
      return g?.sure ? `noun, ${g.both ? "masculine or feminine" : g.g === "m" ? "masculine" : "feminine"}` : "noun";
    }
    if (p === "v") {
      const grp = verbGroup(lemma);
      return grp ? `verb, ${grp.label}` : "verb";
    }
    return NAMES[p] ?? "";
  };
  if (first) {
    const label = describe(first, w);
    return label;
  }
  if (ptr) {
    const lp = ((await raw(ptr)) ?? "").split("|")[0].split(",")[0];
    return lp ? `form of ${ptr} (${describe(lp, ptr)})` : `form of ${ptr}`;
  }
  // Not in the dictionary: nouns we know from the gender list
  const g = guessGender(w);
  return g?.sure ? describe("n", w) : "";
}
