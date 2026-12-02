// Search titles and descriptions for the open grammar pages (/grammar/<id>/).
// Title: the full rule name, "in French", then the question people actually type, then the level.
// Description: up to ~155 characters, starts with the answer itself (search snippets and AI assistants quote it).

export const SEO: Record<string, { title: string; desc: string }> = {
  definite: {
    title: "Definite articles in French: when to use le, la, l’, les (A1)",
    desc: "Use le, la, l’, les for something specific or known, and for likes and dislikes: j’aime le café. Rule, table, examples and free exercises.",
  },
  indefinite: {
    title: "Indefinite articles in French: how to use un, une, des (A1)",
    desc: "Un, une, des mean a, an, some, for something not specific. Des is the plural you can’t leave out in French. Rule, examples and free exercises.",
  },
  "plural-nouns": {
    title: "Plural of nouns in French: how to form it (-s, -x, -aux) (A1)",
    desc: "Most French nouns add a silent -s. Nouns in -eau and -eu take -x, most in -al become -aux. Rule, exceptions, examples and free exercises.",
  },
  contracted: {
    title: "Contracted articles in French: au, aux, du, des explained (A1)",
    desc: "À + le = au, à + les = aux, de + le = du, de + les = des. They never merge with la or l’. Rule, table, examples and free exercises.",
  },
  partitive: {
    title: "Partitive article in French: when to use du, de la, des (A1)",
    desc: "Use du, de la, de l’, des for an amount you don’t count: du pain, de l’eau. English often says nothing here. Rule, examples and free exercises.",
  },
  possessives: {
    title: "Possessive adjectives in French: mon, ma, mes, son, sa, ses (A1)",
    desc: "The possessive agrees with the thing owned, not the owner: sa voiture is his car or her car. Mon before a vowel. Table, examples, free exercises.",
  },
  demonstratives: {
    title: "Demonstrative adjectives in French: ce vs cet vs cette vs ces (A1)",
    desc: "Ce before a masculine noun, cet before a vowel or silent h, cette for feminine, ces for plural: this, that, these, those. Examples, free exercises.",
  },
  "adjective-agreement": {
    title: "Adjective agreement in French: how to make adjectives agree (A1)",
    desc: "Adjectives agree with the noun: add -e for feminine, -s for plural, -es for both. Irregular forms like beau, belle included. Examples, free exercises.",
  },
  "present-er": {
    title: "Present tense of -er verbs in French: how to conjugate (A1)",
    desc: "Remove -er and add -e, -es, -e, -ons, -ez, -ent: je parle, nous parlons. About 90% of French verbs work like this. Table, examples, free exercises.",
  },
  "present-ir-re": {
    title: "Present tense of -ir and -re verbs in French: how to conjugate (A1)",
    desc: "Finir adds -iss- in the plural: nous finissons. Vendre drops -re: je vends, il vend. Endings for both groups, examples and free exercises.",
  },
  "present-irregular": {
    title: "Irregular verbs in the present tense in French: être, avoir, aller, faire (A1)",
    desc: "The present of être, avoir, aller, faire and the other verbs you use every day, in one table, with examples and free exercises.",
  },
  "futur-proche": {
    title: "Near future in French (futur proche): how to say going to (A1)",
    desc: "Aller in the present + infinitive: je vais partir, I’m going to leave. The easiest way to talk about plans. Rule, examples and free exercises.",
  },
  negation: {
    title: "Negation in French: how to use ne … pas (A1)",
    desc: "Put ne before the verb and pas after it: je ne parle pas. Ne becomes n’ before a vowel. Where pas goes with pronouns and infinitives. Free exercises.",
  },
  "negation-de": {
    title: "Negation in French: why un, une, des become pas de (A1)",
    desc: "After a negation, un, une, des, du and de la become de: j’ai un chat → je n’ai pas de chat. Le, la, les don’t change. Examples and free exercises.",
  },
  questions: {
    title: "Question words in French: how to ask questions with où, quand, pourquoi (A1)",
    desc: "Three ways to ask: tu viens ?, est-ce que tu viens ?, viens-tu ? Plus où, quand, comment, pourquoi, combien. Examples and free exercises.",
  },
  quel: {
    title: "Quel, quelle, quels, quelles in French: when to use which (A1)",
    desc: "Quel means which or what before a noun and agrees with it: quel livre, quelle heure, quels films. Rule, table, examples and free exercises.",
  },
  "stressed-pronouns": {
    title: "Stressed pronouns in French: how to use moi, toi, lui, eux (A1)",
    desc: "Use moi, toi, lui, elle, nous, vous, eux, elles after prepositions (avec moi), for emphasis and after c’est. Table, examples, free exercises.",
  },
  places: {
    title: "Cities and countries in French: à, en or au? (A1)",
    desc: "À before a city, en before a feminine country, au before a masculine one, aux before a plural: à Paris, en France, au Japon. Examples, free exercises.",
  },
  "articles-mix": {
    title: "French articles all together: le, un, du, au, de practice (A2)",
    desc: "Definite, indefinite, partitive and contracted articles mixed in one exercise, with six options each. Test whether you really know which one fits.",
  },
  "adjective-position": {
    title: "Position of adjectives in French: before or after the noun? (A2)",
    desc: "Most adjectives go after the noun: une voiture rouge. Short common ones (BAGS: beauty, age, goodness, size) go before: une petite maison. Free exercises.",
  },
  comparatives: {
    title: "Comparatives in French: how to use plus, moins, aussi … que (A2)",
    desc: "Plus … que (more), moins … que (less), aussi … que (as). Bon becomes meilleur, bien becomes mieux. Rule, examples and free exercises.",
  },
  superlatives: {
    title: "Superlatives in French: how to say the most, the least (A2)",
    desc: "Le, la, les + plus or moins + adjective: la plus belle ville. Le meilleur and le mieux are irregular. Rule, examples and free exercises.",
  },
  tout: {
    title: "Tout, toute, tous, toutes in French: when to use each (A2)",
    desc: "Tout agrees with the noun: tout le temps, toute la nuit, tous les jours, toutes les semaines. Tous les … also means every. Table, examples, free exercises.",
  },
  "passe-aux": {
    title: "Passé composé in French: avoir or être? How to choose (A2)",
    desc: "Most verbs take avoir. Verbs of movement (aller, venir, partir…) and all reflexive verbs take être. The full list, examples and free exercises.",
  },
  "past-participles": {
    title: "Past participles in French: regular and irregular forms (A2)",
    desc: "-er → -é, -ir → -i, -re → -u, plus the irregular ones you need most: fait, pris, vu, mis, été, eu. Table, examples and free exercises.",
  },
  "pc-agreement": {
    title: "Past participle agreement with être in French: how it works (A2)",
    desc: "With être the participle agrees with the subject: elle est partie, ils sont venus, elles sont allées. Rule, examples and free exercises.",
  },
  "imparfait-forms": {
    title: "Imparfait in French: how to form it (A2)",
    desc: "Take the nous form of the present, remove -ons, add -ais, -ais, -ait, -ions, -iez, -aient: je parlais. Être is the only exception. Free exercises.",
  },
  "imparfait-pc": {
    title: "Imparfait or passé composé in French: which one to use when (A2)",
    desc: "Imparfait for the background: habits, descriptions, ongoing actions. Passé composé for events that happened. Clear rule, examples, free exercises.",
  },
  "futur-simple": {
    title: "Futur simple in French: how to form it, with irregular verbs (A2)",
    desc: "Add -ai, -as, -a, -ons, -ez, -ont to the infinitive: je parlerai. Irregular stems: ser-, aur-, ir-, fer-, pourr-. Table, examples, free exercises.",
  },
  "passe-recent": {
    title: "Recent past in French: how to say I have just done (A2)",
    desc: "Venir in the present + de + infinitive: je viens de manger, I have just eaten. De becomes d’ before a vowel. Rule, examples and free exercises.",
  },
  reflexive: {
    title: "Reflexive verbs in French: how to use je me lève, tu te couches (A2)",
    desc: "The pronoun matches the subject: je me lève, tu te lèves, il se lève. Me, te, se become m’, t’, s’ before a vowel. Table, examples, free exercises.",
  },
  imperative: {
    title: "Imperative in French: how to give orders and advice (A2)",
    desc: "Use the tu, nous and vous forms of the present without the pronoun: parle !, finissons !, venez ! The -er verbs drop the s. Examples, free exercises.",
  },
  "direct-pronouns": {
    title: "Direct object pronouns in French: how to use le, la, les (A2)",
    desc: "Le, la, les replace a direct object and go before the verb: je vois Marie → je la vois. With the passé composé and negatives. Free exercises.",
  },
  "indirect-pronouns": {
    title: "Indirect object pronouns in French: how to use lui and leur (A2)",
    desc: "Lui (to him, to her) and leur (to them) replace à + a person: je parle à Marie → je lui parle. Common verbs with à. Examples and free exercises.",
  },
  "y-en": {
    title: "The pronouns y and en in French: how to use them (A2)",
    desc: "Y replaces a place or à + a thing: j’y vais. En replaces de + a noun or a quantity: j’en veux deux. Rule, examples and free exercises.",
  },
  "c-est-il-est": {
    title: "C’est or il est in French: which one to use (A2)",
    desc: "C’est before a determiner or a name: c’est un médecin, c’est Marie. Il est before an adjective or a bare job: il est médecin. Examples, exercises.",
  },
  "negation-more": {
    title: "Other negations in French: ne … jamais, rien, personne, plus (A2)",
    desc: "Never, nothing, nobody, no longer, not a single: ne … jamais, rien, personne, plus, aucun. Where each word goes. Examples and free exercises.",
  },
  "relative-qui-que": {
    title: "Relative pronouns qui and que in French: which one to use (A2)",
    desc: "Qui is the subject of the next verb: l’homme qui parle. Que is the object: le livre que je lis. A simple test to choose. Free exercises.",
  },
  "time-prepositions": {
    title: "Depuis, pendant, il y a, dans, en in French: how to say for, ago, in (A2)",
    desc: "Depuis for something still going on, pendant for a closed period, il y a for ago, dans for in (future), en for how long it takes. Free exercises.",
  },
  "adverbs-ment": {
    title: "Adverbs in -ment in French: how to form them (B1)",
    desc: "Add -ment to the feminine adjective: lente → lentement. Adjectives in -ant and -ent give -amment and -emment: évidemment. Free exercises.",
  },
  "demonstrative-pronouns": {
    title: "Demonstrative pronouns in French: how to use celui, celle, ceux, celles (B1)",
    desc: "Celui, celle, ceux, celles mean this one, that one, the one(s), and agree with the noun they replace. With -ci, -là, qui, que, de. Free exercises.",
  },
  "possessive-pronouns": {
    title: "Possessive pronouns in French: le mien, la tienne, les nôtres (B1)",
    desc: "Possessive pronouns replace a possessive + noun: mon livre → le mien. They agree with the thing owned. Full table, examples and free exercises.",
  },
  "double-pronouns": {
    title: "Two pronouns together in French: in which order? (B1)",
    desc: "Me, te, nous, vous come first, then le, la, les, then lui, leur, then y, then en: je te le donne, je le lui donne. Examples and free exercises.",
  },
  "pronominal-pc": {
    title: "Reflexive verbs in the passé composé in French: how to form them (B1)",
    desc: "Reflexive verbs always use être: je me suis levé(e). The participle usually agrees: elle s’est levée. When it doesn’t. Examples, free exercises.",
  },
  "plus-que-parfait": {
    title: "Plus-que-parfait in French: how to form and use it (B1)",
    desc: "Avoir or être in the imparfait + past participle: j’avais fini, elle était partie. It means had done, before another past action. Free exercises.",
  },
  conditionnel: {
    title: "Present conditional in French (conditionnel): how to form and use it (B1)",
    desc: "Future stem + imparfait endings: je parlerais, je voudrais, j’irais. For polite requests, wishes, advice and hypotheses. Examples, free exercises.",
  },
  "si-clauses": {
    title: "If sentences in French (si clauses): which tense after si? (B1)",
    desc: "Si + présent → futur; si + imparfait → conditionnel; si + plus-que-parfait → conditionnel passé. Never the future or conditional after si.",
  },
  subjonctif: {
    title: "Present subjunctive in French (subjonctif): how to form it (B1)",
    desc: "Take the ils form of the present, remove -ent, add -e, -es, -e, -ions, -iez, -ent: que je finisse. Irregular: être, avoir, aller, faire. Free exercises.",
  },
  "subjonctif-use": {
    title: "Subjunctive or indicative in French: when to use the subjonctif (B1)",
    desc: "Subjunctive after necessity, will, emotion and doubt: il faut que, je veux que. Je pense que + indicative, je ne pense pas que + subjunctive.",
  },
  gerondif: {
    title: "Gérondif in French: how to form and use en + -ant (B1)",
    desc: "En + present participle (nous form, -ons → -ant): en parlant, en faisant. For two actions at once, how or why. Irregular: en étant, en ayant.",
  },
  "verb-prepositions": {
    title: "Verbs with à or de + infinitive in French: which preposition? (B1)",
    desc: "Commencer à, arrêter de, vouloir + nothing. Each verb has its own construction. The most common verbs in one list, with examples and free exercises.",
  },
  "relative-ou-dont": {
    title: "Relative pronouns où and dont in French: how to use them (B1)",
    desc: "Où for a place or a time: la ville où je suis née. Dont replaces de + noun: le livre dont je parle. Rule, examples and free exercises.",
  },
  "ce-qui-ce-que": {
    title: "Ce qui, ce que, ce dont in French: which one to use (B1)",
    desc: "They mean what, the thing that. Ce qui is a subject, ce que an object, ce dont replaces de: ce que je veux, ce dont j’ai besoin. Free exercises.",
  },
  indefinites: {
    title: "Indefinite words in French: quelqu’un, quelque chose, chaque, chacun (B1)",
    desc: "Somebody, something, somewhere, each, every one, nobody, nothing: quelqu’un, quelque chose, chaque, chacun, personne, rien. Examples, free exercises.",
  },
  "futur-anterieur": {
    title: "Futur antérieur in French: how to form and use it (B2)",
    desc: "Avoir or être in the futur simple + past participle: j’aurai fini. It means will have done, before another future moment. Examples, free exercises.",
  },
  "conditionnel-passe": {
    title: "Past conditional in French (conditionnel passé): would have done (B2)",
    desc: "Avoir or être in the conditional + past participle: j’aurais aimé. For regrets and si + plus-que-parfait: si j’avais su… Examples, free exercises.",
  },
  "pp-agreement-avoir": {
    title: "Past participle agreement with avoir in French: when does it agree? (B2)",
    desc: "With avoir the participle agrees only with a direct object placed before it: les fleurs que j’ai achetées. Rule, traps, examples and free exercises.",
  },
  passive: {
    title: "Passive voice in French: how to form it with être and par (B2)",
    desc: "Être in the needed tense + past participle that agrees: le livre a été écrit par… Par or de? How to avoid the passive with on. Free exercises.",
  },
  lequel: {
    title: "Lequel, auquel, duquel in French: how to use them after a preposition (B2)",
    desc: "After a preposition, lequel, laquelle, lesquels, lesquelles refer to things: la table sur laquelle… With à and de: auquel, duquel. Free exercises.",
  },
  "reported-speech": {
    title: "Reported speech in French (discours indirect): how tenses change (B2)",
    desc: "After a past reporting verb, tenses shift back: présent → imparfait, futur → conditionnel: il a dit qu’il était fatigué. Table, examples, exercises.",
  },
  connectors: {
    title: "Linking words in French: bien que, malgré, pourtant, donc (B2)",
    desc: "Cause, consequence, contrast and concession: car, grâce à, donc, pourtant, malgré, bien que + subjunctive. With examples and free exercises.",
  },
  "passe-simple": {
    title: "Passé simple in French: how to recognise it when reading (B2)",
    desc: "The literary past of novels and tales: il parla, il finit, il fut, ils vinrent. You read it, you rarely say it. Key forms, irregulars, free exercises.",
  },
  "mise-en-relief": {
    title: "Emphasis in French: how to use c’est … qui and c’est … que (B2)",
    desc: "Frame the part you want to stress: c’est moi qui ai raison, c’est demain que je pars. Also ce qui …, c’est … Rule, examples and free exercises.",
  },
};
