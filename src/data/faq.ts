// "Common questions" on rule pages: short, direct answers to what people actually search
// (taken from Search Console queries). Shown in the app and on the open pages, with FAQPage markup.

export const FAQ: Record<string, [string, string][]> = {
  tout: [
    ["Is tout le monde nous or ils?", "Neither: tout le monde takes the il form, with a singular verb. Tout le monde parle français. Tout le monde est là. Tout le monde a fini."],
    ["Tout le monde or tous le monde?", "Always tout le monde: monde is masculine singular. Tous goes with a plural noun: tous les gens, tous les jours."],
    ["Tout le monde or tous les gens?", "Both mean everyone, but tout le monde is singular (tout le monde aime…) and tous les gens is plural (tous les gens aiment…)."],
  ],
  "y-en": [
    ["En or le, la, les: which one?", "Le, la, les replace something specific: le pain → je le mange (that bread). En replaces an amount with du, de la, des, un, une or a number: du pain → j’en mange; deux pommes → j’en ai deux."],
    ["En or y: which one?", "Y replaces à + a thing or a place: je pense à mon travail → j’y pense. En replaces de + a thing or a place: je parle de mon travail → j’en parle; je viens de Paris → j’en viens."],
  ],
  demonstratives: [
    ["Is “cettes” correct?", "No, cettes doesn’t exist. The plural is ces for both masculine and feminine: cette fille → ces filles, ce garçon → ces garçons."],
    ["Cet or cette?", "Cet is masculine, before a vowel or a silent h: cet homme, cet arbre. Cette is feminine: cette femme, cette idée. They sound the same."],
    ["Ce or cet?", "Ce before a masculine noun starting with a consonant (ce livre), cet before a masculine noun starting with a vowel or silent h (cet ami, cet hôtel)."],
  ],
  possessives: [
    ["Does sa mean his or her?", "Both. The possessive agrees with the thing owned, not the owner: sa voiture is his car or her car, son livre is his book or her book."],
    ["Ma amie or mon amie?", "Mon amie. Before a feminine word starting with a vowel or silent h, ma, ta, sa become mon, ton, son: mon école, son histoire."],
  ],
  "futur-simple": [
    ["How do you form the futur simple?", "Take the infinitive and add -ai, -as, -a, -ons, -ez, -ont: je parlerai, tu finiras. Verbs in -re drop the final e: prendre → je prendrai."],
    ["Futur simple or futur proche?", "Futur proche (je vais partir) is for plans and the near future, and is more common in speech. Futur simple (je partirai) is more neutral or formal, and is used for predictions, promises and after quand."],
    ["Which verbs are irregular in the futur simple?", "Only the stem changes, the endings stay the same: être → ser-, avoir → aur-, aller → ir-, faire → fer-, venir → viendr-, voir → verr-, pouvoir → pourr-, vouloir → voudr-, devoir → devr-, savoir → saur-."],
  ],
  lequel: [
    ["Lequel or quel?", "Quel goes before a noun: quel livre ? Lequel replaces the noun: which one? J’ai deux livres. Lequel veux-tu ? It agrees: lequel, laquelle, lesquels, lesquelles."],
  ],
  "passe-recent": [
    ["How do you say “I have just” in French?", "Venir in the present + de + infinitive: je viens de manger (I have just eaten), elle vient d’arriver (she has just arrived)."],
  ],
  "possessive-pronouns": [
    ["Le mien or la mienne?", "It agrees with the thing owned: mon stylo → le mien, ma clé → la mienne, mes livres → les miens, mes clés → les miennes."],
  ],
  "imparfait-pc": [
    ["Imparfait or passé composé: how do I choose?", "Imparfait describes the background: what was going on, habits, descriptions (il pleuvait, j’habitais à Paris). Passé composé tells what happened: a completed event (il a commencé à pleuvoir, j’ai déménagé)."],
  ],
};
