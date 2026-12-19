// "Fix the mistakes": real sentences from the person's own books, with one grammar mistake put in on purpose.
// Everything is rule-based and local (word lists + the conjugation engine), so it's free and works offline.
// A mistake is only made where the original is certainly right and the change is certainly wrong.

import { guessGender, elides, NOUN_MAP, type G } from "../data/nouns";
import { conjugate, IRREGULAR_TOP, type Tense } from "./conjugate";

export interface Token {
  pre: string; // punctuation / quotes before the word
  word: string; // the word itself as written
  post: string; // punctuation after
}

export interface Mistake {
  tokens: Token[]; // the sentence with the mistake in it
  index: number; // which token is wrong
  wrong: string; // the wrong word(s) shown
  right: string; // the original
  options: string[]; // choices, the right one included
  rule: string; // grammar rule id (link to /grammar/<id>)
  kind: string; // short label: "Gender", "Verb", "Agreement"…
  explain: string;
}

const shuffle = <T,>(a: T[]): T[] => a.map((x) => [Math.random(), x] as const).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
const uniq = (a: string[]) => Array.from(new Set(a));
const lower = (s: string) => s.toLowerCase().replace(/’/g, "'");
const keepCase = (orig: string, s: string) => (orig[0] && orig[0] !== orig[0].toLowerCase() ? s.charAt(0).toUpperCase() + s.slice(1) : s);

export function tokenize(sentence: string): Token[] {
  return sentence
    .split(/\s+/)
    .filter(Boolean)
    .map((raw) => {
      const m = raw.match(/^([«»"“”(\[—–-]*)(.*?)([«»"“”)\],.;:!?…—–]*)$/);
      return m ? { pre: m[1], word: m[2], post: m[3] } : { pre: "", word: raw, post: "" };
    });
}

/** Sentences of a sensible length from a text. */
export function sentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?…])\s+(?=[«"A-ZÀ-ÖØ-Þ—–-])/)
    .map((s) => s.trim())
    .filter((s) => {
      const n = s.split(" ").length;
      return n >= 6 && n <= 32 && !/\d{3,}|_|\[|\]|http/.test(s);
    });
}

// ---------- word knowledge ----------

function gender(word: string): G | null {
  const w = lower(word);
  if (w.length < 3) return null;
  const g = guessGender(w);
  return g && g.sure && !g.both ? g.g : null;
}
const isNoun = (w: string) => gender(w) !== null;

const COUNTRIES: Record<string, G> = {
  france: "f", angleterre: "f", amérique: "f", allemagne: "f", norvège: "f", italie: "f", espagne: "f", chine: "f", inde: "f",
  russie: "f", australie: "f", écosse: "f", irlande: "f", suède: "f", grèce: "f", afrique: "f", europe: "f", asie: "f",
  belgique: "f", suisse: "f", hollande: "f", turquie: "f", autriche: "f", océanie: "f", islande: "f", californie: "f",
  brésil: "m", japon: "m", canada: "m", portugal: "m", mexique: "m", danemark: "m", chili: "m", pérou: "m", maroc: "m", groenland: "m",
};

// [masculine, feminine, masculine plural, feminine plural]
const ADJ: string[][] = [
  ["grand", "grande", "grands", "grandes"], ["petit", "petite", "petits", "petites"], ["bon", "bonne", "bons", "bonnes"],
  ["mauvais", "mauvaise", "mauvais", "mauvaises"], ["long", "longue", "longs", "longues"], ["haut", "haute", "hauts", "hautes"],
  ["gros", "grosse", "gros", "grosses"], ["blanc", "blanche", "blancs", "blanches"], ["noir", "noire", "noirs", "noires"],
  ["vert", "verte", "verts", "vertes"], ["bleu", "bleue", "bleus", "bleues"], ["seul", "seule", "seuls", "seules"],
  ["premier", "première", "premiers", "premières"], ["dernier", "dernière", "derniers", "dernières"], ["plein", "pleine", "pleins", "pleines"],
  ["certain", "certaine", "certains", "certaines"], ["entier", "entière", "entiers", "entières"], ["profond", "profonde", "profonds", "profondes"],
  ["nouveau", "nouvelle", "nouveaux", "nouvelles"], ["beau", "belle", "beaux", "belles"], ["vieux", "vieille", "vieux", "vieilles"],
  ["froid", "froide", "froids", "froides"], ["chaud", "chaude", "chauds", "chaudes"], ["lourd", "lourde", "lourds", "lourdes"],
  ["prochain", "prochaine", "prochains", "prochaines"], ["sérieux", "sérieuse", "sérieux", "sérieuses"],
  ["heureux", "heureuse", "heureux", "heureuses"], ["dangereux", "dangereuse", "dangereux", "dangereuses"], ["curieux", "curieuse", "curieux", "curieuses"],
  ["nombreux", "nombreuse", "nombreux", "nombreuses"], ["merveilleux", "merveilleuse", "merveilleux", "merveilleuses"], ["prodigieux", "prodigieuse", "prodigieux", "prodigieuses"],
  ["vif", "vive", "vifs", "vives"], ["neuf", "neuve", "neufs", "neuves"], ["cher", "chère", "chers", "chères"], ["fier", "fière", "fiers", "fières"],
  ["ancien", "ancienne", "anciens", "anciennes"], ["gentil", "gentille", "gentils", "gentilles"], ["pareil", "pareille", "pareils", "pareilles"],
  ["inconnu", "inconnue", "inconnus", "inconnues"], ["fort", "forte", "forts", "fortes"], ["court", "courte", "courts", "courtes"],
  ["puissant", "puissante", "puissants", "puissantes"], ["gigantesque", "gigantesque", "gigantesques", "gigantesques"],
  ["immense", "immense", "immenses", "immenses"], ["énorme", "énorme", "énormes", "énormes"], ["étrange", "étrange", "étranges", "étranges"],
  ["terrible", "terrible", "terribles", "terribles"], 
];
const ADJ_FORMS = new Map<string, string[]>();
for (const forms of ADJ) for (const f of forms) if (!ADJ_FORMS.has(f)) ADJ_FORMS.set(f, forms);

// verb forms → (infinitive, tense, person)
const PERSON: Record<string, number> = { je: 0, "j'": 0, tu: 1, il: 2, elle: 2, on: 2, nous: 3, vous: 4, ils: 5, elles: 5 };
const VERBS = uniq([
  ...IRREGULAR_TOP,
  "parler", "regarder", "trouver", "donner", "penser", "demander", "rester", "passer", "porter", "arriver", "entrer", "chercher", "laisser",
  "sembler", "appeler", "jeter", "montrer", "monter", "tomber", "commencer", "manger", "lever", "marcher", "écouter", "répondre", "attendre",
  "entendre", "perdre", "rendre", "finir", "choisir", "agir", "réfléchir", "remplir", "sentir", "servir", "paraître", "reconnaître", "connaître",
]);
type Form = { inf: string; tense: Tense; person: number; forms: string[] };
let FORMS: Map<string, Form[]> | null = null;
let PARTICIPLES: Map<string, { inf: string; aux: "avoir" | "être" }> | null = null;
function verbIndex() {
  if (FORMS) return;
  FORMS = new Map();
  PARTICIPLES = new Map();
  for (const inf of VERBS) {
    const c = conjugate(inf);
    if (!c.supported) continue;
    for (const tense of ["present", "imparfait", "futur", "conditionnel"] as Tense[]) {
      const list = (c.forms[tense] ?? []).map((f) => lower(f).split(/\s+|'/).pop() ?? "");
      if (list.length !== 6) continue;
      list.forEach((f, person) => {
        if (!f) return;
        const arr = FORMS!.get(f) ?? [];
        arr.push({ inf, tense, person, forms: list });
        FORMS!.set(f, arr);
      });
    }
    const pp = lower(c.forms.passe?.[2] ?? "").split(/\s+/).pop();
    if (pp && !["été", "eu"].includes(pp)) PARTICIPLES!.set(pp, { inf, aux: c.aux });
  }
}
const TENSE_RULE: Record<string, string> = { imparfait: "imparfait-forms", futur: "futur-simple", conditionnel: "conditionnel" };
const TENSE_NAME: Record<string, string> = { present: "present", imparfait: "imparfait", futur: "future", conditionnel: "conditional" };
const PRON_NAME = ["je", "tu", "il / elle / on", "nous", "vous", "ils / elles"];
const AUX: Record<"avoir" | "être", string[]> = { avoir: ["ai", "as", "a", "avons", "avez", "ont"], être: ["suis", "es", "est", "sommes", "êtes", "sont"] };

// ---------- the mistakes ----------

type Maker = (t: Token[], i: number) => Omit<Mistake, "tokens" | "index"> | null;
const w = (t: Token[], i: number) => (t[i] ? lower(t[i].word) : "");
const next = (t: Token[], i: number) => (t[i] && !t[i].post ? w(t, i + 1) : ""); // the next word, only inside the same phrase

const MAKERS: { kind: string; make: Maker }[] = [
  {
    kind: "Gender",
    make: (t, i) => {
      const a = w(t, i);
      const n = next(t, i);
      const g = n && gender(n);
      if (!g || elides(n)) return null;
      const pairs: Record<string, [string, G, string]> = { le: ["la", "m", "definite"], la: ["le", "f", "definite"], un: ["une", "m", "indefinite"], une: ["un", "f", "indefinite"] };
      const p = pairs[a];
      if (!p || p[1] !== g) return null;
      return {
        wrong: keepCase(t[i].word, p[0]), right: t[i].word, options: [keepCase(t[i].word, a), keepCase(t[i].word, p[0])], rule: p[2], kind: "Gender",
        explain: `“${n}” is ${g === "m" ? "masculine" : "feminine"}, so it takes “${a}”.`,
      };
    },
  },
  {
    kind: "Elision",
    make: (t, i) => {
      const m = t[i].word.match(/^([lL])['’](.+)$/);
      if (!m) return null;
      const g = gender(m[2]);
      if (!g || !elides(m[2])) return null;
      const full = (g === "m" ? "le " : "la ") + m[2];
      return {
        wrong: keepCase(t[i].word, full), right: t[i].word, options: [t[i].word, keepCase(t[i].word, "le " + m[2]), keepCase(t[i].word, "la " + m[2])], rule: "definite", kind: "Articles",
        explain: `Before a vowel or silent h, “le” and “la” become “l’”: l’${m[2]}.`,
      };
    },
  },
  {
    kind: "Contraction",
    make: (t, i) => {
      const a = w(t, i);
      const n = next(t, i);
      if (a === "du" && n && gender(n) === "m" && !elides(n))
        return { wrong: keepCase(t[i].word, "de le"), right: t[i].word, options: [keepCase(t[i].word, "du"), keepCase(t[i].word, "de le"), keepCase(t[i].word, "de la")], rule: "contracted", kind: "Articles", explain: "de + le always becomes “du”." };
      if (a === "au" && n && gender(n) === "m" && !elides(n))
        return { wrong: keepCase(t[i].word, "à le"), right: t[i].word, options: [keepCase(t[i].word, "au"), keepCase(t[i].word, "à le"), keepCase(t[i].word, "à la")], rule: "contracted", kind: "Articles", explain: "à + le always becomes “au”." };
      if (a === "aux" && n && isNoun(n.replace(/[sx]$/, "")))
        return { wrong: keepCase(t[i].word, "à les"), right: t[i].word, options: [keepCase(t[i].word, "aux"), keepCase(t[i].word, "à les"), keepCase(t[i].word, "au")], rule: "contracted", kind: "Articles", explain: "à + les always becomes “aux”." };
      return null;
    },
  },
  {
    kind: "Demonstrative",
    make: (t, i) => {
      const a = w(t, i);
      if (!["ce", "cet", "cette"].includes(a)) return null;
      const n = next(t, i);
      const g = n && gender(n);
      if (!g) return null;
      const right = g === "f" ? "cette" : elides(n) ? "cet" : "ce";
      if (right !== a) return null;
      const wrong = a === "cette" ? (elides(n) ? "cet" : "ce") : "cette";
      return {
        wrong: keepCase(t[i].word, wrong), right: t[i].word, options: ["ce", "cet", "cette"].map((o) => keepCase(t[i].word, o)), rule: "demonstratives", kind: "Gender",
        explain: g === "f" ? `“${n}” is feminine: cette.` : elides(n) ? `“${n}” is masculine and starts with a vowel sound: cet.` : `“${n}” is masculine: ce.`,
      };
    },
  },
  {
    kind: "Possessive",
    make: (t, i) => {
      const a = w(t, i);
      const sets: Record<string, string[]> = { mon: ["mon", "ma", "mes"], ma: ["mon", "ma", "mes"], ton: ["ton", "ta", "tes"], ta: ["ton", "ta", "tes"], son: ["son", "sa", "ses"], sa: ["son", "sa", "ses"] };
      const set = sets[a];
      const n = next(t, i);
      const g = n && gender(n);
      if (!set || !g || elides(n)) return null;
      const right = g === "m" ? set[0] : set[1];
      if (right !== a) return null;
      const wrong = g === "m" ? set[1] : set[0];
      return {
        wrong: keepCase(t[i].word, wrong), right: t[i].word, options: set.map((o) => keepCase(t[i].word, o)), rule: "possessives", kind: "Gender",
        explain: `The possessive agrees with the thing owned, not the owner: “${n}” is ${g === "m" ? "masculine" : "feminine"}, so “${right}”.`,
      };
    },
  },
  {
    kind: "Plural",
    make: (t, i) => {
      if (!["les", "des", "ces", "mes", "tes", "ses", "nos", "vos", "leurs", "plusieurs", "quelques"].includes(w(t, i))) return null;
      const j = i + 1;
      if (!t[j] || t[i].post) return null;
      const n = lower(t[j].word);
      if (!/s$/.test(n) || n.endsWith("ss")) return null;
      const sing = n.slice(0, -1);
      if (!isNoun(sing) || NOUN_MAP.get(sing)?.pl) return null;
      return {
        wrong: t[j].word.slice(0, -1), right: t[j].word, options: [t[j].word, t[j].word.slice(0, -1)], rule: "plural-nouns", kind: "Plural", index: j,
        explain: `After “${w(t, i)}” the noun is plural: add -s (${n}).`,
      } as any;
    },
  },
  {
    kind: "Agreement",
    make: (t, i) => {
      const a = w(t, i);
      const forms = ADJ_FORMS.get(a);
      if (!forms) return null;
      const options = uniq(forms);
      if (options.length < 2) return null;
      const wrong = options.find((o) => o !== a && o.length !== a.length) ?? options.find((o) => o !== a)!;
      const k = forms.indexOf(a);
      const what = ["masculine singular", "feminine singular", "masculine plural", "feminine plural"][k];
      return {
        wrong: keepCase(t[i].word, wrong), right: t[i].word, options: options.map((o) => keepCase(t[i].word, o)), rule: "adjective-agreement", kind: "Agreement",
        explain: `The adjective agrees with its noun: here it’s ${what}, “${a}”.`,
      };
    },
  },
  {
    kind: "Verb",
    make: (t, i) => {
      verbIndex();
      const p = PERSON[w(t, i)];
      if (p === undefined || t[i].post) return null;
      let j = i + 1;
      if (["ne", "n'"].includes(w(t, j)) && !t[j]?.post) j++;
      const v = w(t, j);
      const forms = FORMS!.get(v)?.filter((f) => f.person === p);
      if (!forms?.length || !t[j]) return null;
      const f = forms[0];
      const others = uniq(f.forms.filter((x, k) => k !== p && x && x !== v));
      if (!others.length) return null;
      const wrong = others[Math.floor(Math.random() * others.length)];
      const options = uniq([v, wrong, ...shuffle(others)]).slice(0, 3);
      const irregular = IRREGULAR_TOP.includes(f.inf);
      const rule = TENSE_RULE[f.tense] ?? (irregular ? "present-irregular" : f.inf.endsWith("er") ? "present-er" : "present-ir-re");
      return {
        wrong: keepCase(t[j].word, wrong), right: t[j].word, options: options.map((o) => keepCase(t[j].word, o)), rule, kind: "Verb", index: j,
        explain: `${f.inf}, ${TENSE_NAME[f.tense]}: ${PRON_NAME[p]} → ${v}.`,
      } as any;
    },
  },
  {
    kind: "Auxiliary",
    make: (t, i) => {
      verbIndex();
      const p = PERSON[w(t, i)];
      if (p === undefined || t[i].post) return null;
      const j = i + 1;
      const aux = w(t, j);
      const pp = w(t, j + 1);
      const info = PARTICIPLES!.get(pp) ?? PARTICIPLES!.get(pp.replace(/e?s?$/, ""));
      if (!info || t[j]?.post) return null;
      const own = AUX[info.aux][p];
      if (aux !== own) return null;
      const other = AUX[info.aux === "être" ? "avoir" : "être"][p];
      return {
        wrong: keepCase(t[j].word, other), right: t[j].word, options: [keepCase(t[j].word, own), keepCase(t[j].word, other)], rule: "passe-aux", kind: "Verb", index: j,
        explain: info.aux === "être" ? `“${info.inf}” takes être in the passé composé.` : `“${info.inf}” takes avoir in the passé composé.`,
      } as any;
    },
  },
  {
    kind: "Negation",
    make: (t, i) => {
      const m = t[i].word.match(/^([nN])['’](.+)$/);
      if (!m || !elides(m[2])) return null;
      return {
        wrong: keepCase(t[i].word, "ne " + m[2]), right: t[i].word, options: [t[i].word, keepCase(t[i].word, "ne " + m[2])], rule: "negation", kind: "Negation",
        explain: "Before a vowel “ne” becomes “n’”.",
      };
    },
  },
  {
    kind: "Places",
    make: (t, i) => {
      const a = w(t, i);
      const c = w(t, i + 1);
      const g = COUNTRIES[c];
      if (!g || t[i].post || !["en", "au"].includes(a)) return null;
      const right = g === "f" || elides(c) ? "en" : "au";
      if (right !== a) return null;
      return {
        wrong: keepCase(t[i].word, a === "en" ? "au" : "en"), right: t[i].word, options: ["en", "au", "à"].map((o) => keepCase(t[i].word, o)), rule: "places", kind: "Prepositions",
        explain: g === "f" ? `Feminine countries take “en”: en ${t[i + 1].word}.` : `Masculine countries take “au”: au ${t[i + 1].word}.`,
      };
    },
  },
  {
    kind: "Tout",
    make: (t, i) => {
      const a = w(t, i);
      const art = w(t, i + 1);
      const right: Record<string, string> = { le: "tout", la: "toute", les: "", ce: "tout", cette: "toute" };
      if (!["tout", "toute", "tous", "toutes"].includes(a) || !(art in right) || t[i].post) return null;
      if (art === "les" && !["tous", "toutes"].includes(a)) return null;
      if (art !== "les" && right[art] !== a) return null;
      const wrong = { tout: "tous", toute: "tout", tous: "tout", toutes: "tous" }[a]!;
      return {
        wrong: keepCase(t[i].word, wrong), right: t[i].word, options: ["tout", "toute", "tous", "toutes"].map((o) => keepCase(t[i].word, o)), rule: "tout", kind: "Agreement",
        explain: `“tout” agrees with the noun after it: ${a} ${art}…`,
      };
    },
  },
];

/** Finds every possible mistake in a sentence and returns one, preferring kinds not seen lately. */
export function makeMistake(sentence: string, recent: string[] = []): Mistake | null {
  const tokens = tokenize(sentence);
  const found: Mistake[] = [];
  for (let i = 0; i < tokens.length; i++) {
    for (const m of MAKERS) {
      try {
        const r = m.make(tokens, i) as (Omit<Mistake, "tokens" | "index"> & { index?: number }) | null;
        if (!r) continue;
        const index = r.index ?? i;
        const copy = tokens.map((x) => ({ ...x }));
        copy[index] = { ...copy[index], word: r.wrong };
        found.push({ ...r, tokens: copy, index, options: shuffle(uniq(r.options)) });
      } catch {
        /* a word the engine doesn't know: skip it */
      }
    }
  }
  if (!found.length) return null;
  const fresh = found.filter((f) => !recent.includes(f.kind));
  const pool = fresh.length ? fresh : found;
  return pool[Math.floor(Math.random() * pool.length)];
}
