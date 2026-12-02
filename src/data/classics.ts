// Public-domain classics with a line-by-line English translation (our own), grammar notes linked to the
// rules, and words to know. Used by the open pages /read/<slug>/, by "In real French" on rule pages
// and in the app. Only public-domain texts here: never anything a user added.

export interface Note {
  /** The words in the line the note is about. */
  match: string;
  /** Short explanation in English. */
  text: string;
  /** Rule id it links to, if there is one. */
  rule?: string;
}

export interface Line {
  fr: string;
  en: string;
  notes?: Note[];
}

export interface Classic {
  slug: string;
  /** Same title as the starter text in the app. */
  title: string;
  author: string;
  year: number;
  level: string;
  intro: string;
  lines: Line[];
  /** Words to know: [word, meaning]. IPA is added from the dictionary when the page is built. */
  words: [string, string][];
  moral: string;
}

export const CLASSICS: Classic[] = [
  {
    slug: "la-cigale-et-la-fourmi",
    title: "La Cigale et la Fourmi",
    author: "Jean de La Fontaine",
    year: 1668,
    level: "B2 · classic verse",
    intro:
      "The very first fable in La Fontaine’s collection, and the one French children learn by heart at school. A cicada sings all summer, then has nothing to eat when winter comes. Every French person knows its last line.",
    lines: [
      { fr: "La Cigale, ayant chanté", en: "The Cicada, having sung", notes: [{ match: "ayant chanté", text: "Having sung: a literary past form (participe passé composé). In speech: après avoir chanté." }] },
      { fr: "Tout l’été,", en: "all summer long,", notes: [{ match: "Tout l’été", text: "Tout + le: the whole summer. Tout agrees with été (masculine).", rule: "tout" }] },
      { fr: "Se trouva fort dépourvue", en: "found herself completely without food", notes: [{ match: "Se trouva", text: "Passé simple of se trouver, the past tense of stories. In speech: elle s’est trouvée.", rule: "passe-simple" }] },
      { fr: "Quand la bise fut venue :", en: "when the north wind had come:", notes: [{ match: "fut venue", text: "Venir uses être, so venue agrees with la bise (feminine). Fut venue is a literary had come.", rule: "pc-agreement" }] },
      { fr: "Pas un seul petit morceau", en: "Not a single little scrap" },
      { fr: "De mouche ou de vermisseau.", en: "of fly or little worm." },
      { fr: "Elle alla crier famine", en: "She went to cry hunger", notes: [{ match: "alla", text: "Passé simple of aller: she went. In speech: elle est allée.", rule: "passe-simple" }] },
      { fr: "Chez la Fourmi sa voisine,", en: "at the home of the Ant, her neighbour,", notes: [{ match: "sa voisine", text: "Sa agrees with voisine (feminine), not with the cicada.", rule: "possessives" }] },
      { fr: "La priant de lui prêter", en: "begging her to lend her", notes: [{ match: "La priant", text: "La replaces the Ant as a direct object: prier quelqu’un.", rule: "direct-pronouns" }, { match: "lui prêter", text: "Lui means to her: prêter à quelqu’un.", rule: "indirect-pronouns" }, { match: "de lui prêter", text: "Prier de + infinitive: to beg to do something.", rule: "verb-prepositions" }] },
      { fr: "Quelque grain pour subsister", en: "some grain to get by" },
      { fr: "Jusqu’à la saison nouvelle.", en: "until the new season." },
      { fr: "« Je vous paierai, lui dit-elle,", en: "“I will pay you back,” she told her,", notes: [{ match: "Je vous paierai", text: "Futur simple of payer: I will pay.", rule: "futur-simple" }] },
      { fr: "Avant l’Oût, foi d’animal,", en: "“before the harvest, on my word as an animal,", notes: [{ match: "l’Oût", text: "Old spelling of août (August), meaning the harvest." }] },
      { fr: "Intérêt et principal. »", en: "interest and capital.”" },
      { fr: "La Fourmi n’est pas prêteuse :", en: "The Ant is not one to lend:", notes: [{ match: "n’est pas", text: "Ne … pas around the verb; ne becomes n’ before a vowel.", rule: "negation" }] },
      { fr: "C’est là son moindre défaut.", en: "that is the least of her faults.", notes: [{ match: "son moindre défaut", text: "Le moindre: the least, a literary superlative of petit.", rule: "superlatives" }] },
      { fr: "« Que faisiez-vous au temps chaud ?", en: "“What were you doing when it was warm?”", notes: [{ match: "faisiez", text: "Imparfait: an ongoing activity in the past, what were you doing.", rule: "imparfait-pc" }] },
      { fr: "Dit-elle à cette emprunteuse.", en: "she asked this borrower.", notes: [{ match: "cette emprunteuse", text: "Cette before a feminine noun.", rule: "demonstratives" }] },
      { fr: "— Nuit et jour à tout venant", en: "“Night and day, for anyone who came by,", notes: [{ match: "à tout venant", text: "An old expression: for everyone, for whoever came." }] },
      { fr: "Je chantais, ne vous déplaise.", en: "I sang, if you don’t mind.”", notes: [{ match: "Je chantais", text: "Imparfait for a repeated action in the past: I used to sing, I kept singing.", rule: "imparfait-pc" }, { match: "ne vous déplaise", text: "An old polite phrase with the subjunctive: may it not displease you.", rule: "subjonctif-use" }] },
      { fr: "— Vous chantiez ? j’en suis fort aise.", en: "“You sang? I’m very glad to hear it.", notes: [{ match: "j’en suis fort aise", text: "En replaces de cela: I’m glad of it.", rule: "y-en" }] },
      { fr: "Eh bien ! dansez maintenant. »", en: "Well then! Now dance.”", notes: [{ match: "dansez", text: "Imperative, vous form: dance!", rule: "imperative" }] },
    ],
    words: [
      ["la cigale", "the cicada"],
      ["la fourmi", "the ant"],
      ["dépourvu, dépourvue", "lacking, with nothing"],
      ["la bise", "the cold north wind"],
      ["le vermisseau", "the little worm"],
      ["crier famine", "to cry hunger, to complain of having nothing"],
      ["subsister", "to survive, to get by"],
      ["prêteuse", "(a woman) who lends"],
      ["emprunteuse", "(a woman) who borrows"],
      ["aise", "glad, pleased (old)"],
    ],
    moral: "Think ahead: work while you can. Many readers also find the ant rather cruel, and French pupils often debate who is right.",
  },
  {
    slug: "le-corbeau-et-le-renard",
    title: "Le Corbeau et le Renard",
    author: "Jean de La Fontaine",
    year: 1668,
    level: "B2 · classic verse",
    intro:
      "Learned by heart in every French school: ask anyone to finish “Maître Corbeau, sur un arbre perché…”. A fox flatters a vain crow to steal his cheese, and ends with one of the most quoted morals in French.",
    lines: [
      { fr: "Maître Corbeau, sur un arbre perché,", en: "Master Crow, perched in a tree,", notes: [{ match: "perché", text: "Past participle used as an adjective: perched.", rule: "past-participles" }] },
      { fr: "Tenait en son bec un fromage.", en: "was holding a cheese in his beak.", notes: [{ match: "Tenait", text: "Imparfait sets the scene: what was going on.", rule: "imparfait-pc" }] },
      { fr: "Maître Renard, par l’odeur alléché,", en: "Master Fox, lured by the smell,", notes: [{ match: "alléché", text: "Past participle: attracted, tempted.", rule: "past-participles" }] },
      { fr: "Lui tint à peu près ce langage :", en: "spoke to him more or less like this:", notes: [{ match: "Lui tint", text: "Passé simple of tenir; lui means to him.", rule: "passe-simple" }, { match: "ce langage", text: "Ce before a masculine noun.", rule: "demonstratives" }] },
      { fr: "« Hé ! bonjour, Monsieur du Corbeau.", en: "“Hello there, Sir Crow!" },
      { fr: "Que vous êtes joli ! que vous me semblez beau !", en: "How pretty you are! How handsome you look to me!", notes: [{ match: "vous me semblez", text: "Me means to me: sembler à quelqu’un.", rule: "indirect-pronouns" }] },
      { fr: "Sans mentir, si votre ramage", en: "Truly, if your singing", notes: [{ match: "si votre ramage", text: "Si + présent, then the main verb in the présent: a real possibility.", rule: "si-clauses" }] },
      { fr: "Se rapporte à votre plumage,", en: "matches your feathers," },
      { fr: "Vous êtes le Phénix des hôtes de ces bois. »", en: "you are the Phoenix of all who live in these woods.”", notes: [{ match: "des hôtes", text: "De + les = des.", rule: "contracted" }, { match: "ces bois", text: "Ces for a plural noun.", rule: "demonstratives" }] },
      { fr: "À ces mots le Corbeau ne se sent pas de joie ;", en: "At these words the Crow is beside himself with joy;", notes: [{ match: "ne se sent pas de joie", text: "An idiom: he can’t contain his joy. Ne … pas around the reflexive verb.", rule: "negation" }] },
      { fr: "Et pour montrer sa belle voix,", en: "and to show off his beautiful voice,", notes: [{ match: "sa belle voix", text: "Belle goes before the noun (beauty), and agrees with voix.", rule: "adjective-position" }] },
      { fr: "Il ouvre un large bec, laisse tomber sa proie.", en: "he opens his beak wide and drops his prey." },
      { fr: "Le Renard s’en saisit, et dit : « Mon bon Monsieur,", en: "The Fox grabs it and says: “My good sir,", notes: [{ match: "s’en saisit", text: "En replaces de + the cheese: se saisir de quelque chose.", rule: "y-en" }] },
      { fr: "Apprenez que tout flatteur", en: "learn that every flatterer", notes: [{ match: "Apprenez", text: "Imperative, vous form: learn!", rule: "imperative" }, { match: "tout flatteur", text: "Tout + noun without article: every.", rule: "tout" }] },
      { fr: "Vit aux dépens de celui qui l’écoute :", en: "lives at the expense of whoever listens to him:", notes: [{ match: "celui qui", text: "Celui qui: the one who.", rule: "demonstrative-pronouns" }, { match: "qui l’écoute", text: "Qui is the subject of écoute.", rule: "relative-qui-que" }] },
      { fr: "Cette leçon vaut bien un fromage, sans doute. »", en: "this lesson is surely worth a cheese.”" },
      { fr: "Le Corbeau, honteux et confus,", en: "The Crow, ashamed and embarrassed,", notes: [{ match: "honteux et confus", text: "Adjectives agree with corbeau: masculine singular.", rule: "adjective-agreement" }] },
      { fr: "Jura, mais un peu tard, qu’on ne l’y prendrait plus.", en: "swore, a little late, that he would never be fooled like that again.", notes: [{ match: "Jura", text: "Passé simple of jurer: he swore.", rule: "passe-simple" }, { match: "prendrait", text: "After a past verb, the future becomes the conditional.", rule: "reported-speech" }, { match: "ne l’y prendrait plus", text: "Ne … plus: never again. L’ and y together, in this order.", rule: "double-pronouns" }] },
    ],
    words: [
      ["le corbeau", "the crow"],
      ["le renard", "the fox"],
      ["perché", "perched"],
      ["alléché", "lured, tempted"],
      ["le ramage", "a bird’s song"],
      ["le plumage", "the feathers"],
      ["un hôte", "here: someone who lives somewhere"],
      ["la proie", "the prey"],
      ["un flatteur", "a flatterer"],
      ["aux dépens de", "at the expense of"],
      ["honteux", "ashamed"],
      ["confus", "embarrassed"],
    ],
    moral: "“Tout flatteur vit aux dépens de celui qui l’écoute”: every flatterer lives at the expense of whoever listens to him. The French still quote it today.",
  },
];

/** First line of the classics that illustrates a rule, for "In real French". */
export function classicExample(ruleId: string): { classic: Classic; line: Line; note: Note } | null {
  for (const classic of CLASSICS)
    for (const line of classic.lines)
      for (const note of line.notes ?? []) if (note.rule === ruleId) return { classic, line, note };
  return null;
}
