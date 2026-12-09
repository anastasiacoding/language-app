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
    ["How do you pronounce ce, cet, cette and ces?", "Ce is /sə/, like the e in “the”. Cet and cette sound exactly the same: /sɛt/, like “set”. Ces is /se/, like “say”; before a vowel you link the s as a z: ces amis /se.z‿a.mi/."],
    ["What does ce mean in French?", "Before a noun, ce means this or that: ce livre, this book. In c’est and ce que, ce means it or that: c’est beau, it’s beautiful; ce que je veux, what I want."],
    ["Is “cettes” correct?", "No, cettes doesn’t exist. The plural is ces for both masculine and feminine: cette fille → ces filles, ce garçon → ces garçons."],
    ["Cet or cette?", "Cet is masculine, before a vowel or a silent h: cet homme, cet arbre. Cette is feminine: cette femme, cette idée. They sound the same."],
    ["Ce or cet?", "Ce before a masculine noun starting with a consonant (ce livre), cet before a masculine noun starting with a vowel or silent h (cet ami, cet hôtel)."],
    ["What does cette mean in English?", "This or that, before a feminine noun: cette maison, this house or that house. To make it clear, add -ci for this and -là for that: cette maison-ci, cette maison-là."],
  ],
  possessives: [
    ["Son, sa or ses?", "Son before a masculine noun (son frère), sa before a feminine one (sa sœur), ses before any plural (ses parents). Each can mean his, her or its: the owner doesn’t matter."],
    ["How do you pronounce son, sa, ses?", "Son is /sɔ̃/ with a nasal o, sa is /sa/, ses is /se/, like “say”. Mon, ma, mes follow the same pattern: /mɔ̃/, /ma/, /me/."],
    ["Does sa mean his or her?", "Both. The possessive agrees with the thing owned, not the owner: sa voiture is his car or her car, son livre is his book or her book."],
    ["Ma amie or mon amie?", "Mon amie. Before a feminine word starting with a vowel or silent h, ma, ta, sa become mon, ton, son: mon école, son histoire."],
  ],
  "futur-simple": [
    ["How do you form the futur simple?", "Take the infinitive and add -ai, -as, -a, -ons, -ez, -ont: je parlerai, tu finiras. Verbs in -re drop the final e: prendre → je prendrai."],
    ["Futur simple or futur proche?", "Futur proche (je vais partir) is for plans and the near future, and is more common in speech. Futur simple (je partirai) is more neutral or formal, and is used for predictions, promises and after quand."],
    ["Which verbs are irregular in the futur simple?", "Only the stem changes, the endings stay the same: être → ser-, avoir → aur-, aller → ir-, faire → fer-, venir → viendr-, voir → verr-, pouvoir → pourr-, vouloir → voudr-, devoir → devr-, savoir → saur-."],
    ["What are some examples of the futur simple?", "Demain, je parlerai à mon chef. Nous finirons à six heures. Il fera beau ce week-end. Tu seras là ? Elles viendront avec nous. Quand j’aurai le temps, je lirai ce livre."],
  ],
  lequel: [
    ["Lequel or quel?", "Quel goes before a noun: quel livre ? Lequel replaces the noun: which one? J’ai deux livres. Lequel veux-tu ? It agrees: lequel, laquelle, lesquels, lesquelles."],
    ["Lesquels or lesquelles?", "Lesquels for a masculine plural, lesquelles for a feminine plural: Voici des livres : lesquels veux-tu ? Voici des robes : lesquelles préfères-tu ?"],
    ["What does au cours de laquelle mean?", "During which. Au cours de means during, so after a feminine noun it becomes au cours de laquelle: la réunion au cours de laquelle il a parlé, the meeting during which he spoke. After a masculine noun: au cours duquel."],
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
  "futur-proche": [
    ["How do you say “we are going to” in French?", "Nous allons + infinitive: nous allons partir, we are going to leave. In everyday speech people also say on va partir. The whole set: je vais, tu vas, il va, nous allons, vous allez, ils vont."],
  ],
  "demonstrative-pronouns": [
    ["What does celui mean in English?", "Celui means the one (masculine): celui de Marie, Marie’s one; celui qui parle, the one who is speaking. The feminine is celle, the plurals ceux and celles."],
    ["What does celui-là mean?", "That one (masculine), pointing at something further away or the second of two: pas celui-ci, celui-là, not this one, that one. Celle-là is the feminine."],
    ["How do you say “those” in French?", "Before a noun, those is ces: ces livres, those books (ces livres-là to stress it). On its own, those is ceux for masculine and celles for feminine: ceux qui travaillent, those who work; celles-là, those ones."],
  ],
  questions: [
    ["What does qui est-ce mean?", "Who is it? or Who is that? Qui est-ce ? asks about a person. For a thing, say qu’est-ce que c’est ? (what is it?)."],
  ],
  "si-clauses": [
    ["What is French for “if”?", "Si. It becomes s’ only before il and ils: s’il pleut, if it rains (but si elle, si on). After si, never use the future or the conditional: si tu viens, je serai content."],
  ],
  "ce-qui-ce-que": [
    ["Ce dont or ce que?", "Use ce dont when the verb takes de: avoir besoin de → ce dont j’ai besoin, what I need. Use ce que when the verb takes a direct object: vouloir quelque chose → ce que je veux, what I want."],
  ],
  partitive: [
    ["Du, de la or des?", "Du before a masculine noun (du pain), de la before a feminine one (de la confiture), de l’ before a vowel (de l’eau), des before a plural (des pommes). After a negation all become de: pas de pain."],
  ],
  imperative: [
    ["How do you form the imperative in French?", "Take the present tense of tu, nous or vous and drop the subject: tu finis → finis !, nous partons → partons !, vous venez → venez ! For -er verbs the tu form loses its s: tu manges → mange ! Être, avoir, savoir and vouloir are irregular: sois, aie, sache, veuille."],
    ["Where do pronouns go in the imperative?", "In a positive command they go after the verb, with a hyphen, and me, te become moi, toi: regarde-le !, donne-moi ça ! In a negative command they stay before the verb: ne le regarde pas !"],
  ],
  negation: [
    ["How do you use ne … pas?", "Put ne before the conjugated verb and pas after it: je parle → je ne parle pas. Ne becomes n’ before a vowel: je n’aime pas. In the passé composé they go around the auxiliary: je n’ai pas mangé. Before an infinitive both come first: ne pas fumer."],
    ["Can you drop ne in spoken French?", "Yes, in everyday speech people often say je sais pas or c’est pas grave. In writing and in exams, keep ne."],
  ],
  subjonctif: [
    ["How do you form the present subjunctive?", "Take the ils form of the present, drop -ent and add -e, -es, -e, -ions, -iez, -ent: ils parlent → que je parle, ils finissent → que je finisse. Nous and vous look like the imparfait: que nous parlions. Être, avoir, aller and faire are irregular: que je sois, que j’aie, que j’aille, que je fasse."],
    ["What does il faut que je parte mean?", "I have to leave (literally: it is necessary that I leave). Il faut que is always followed by the subjunctive: partir → que je parte, faire → que je fasse, venir → que je vienne."],
  ],
  "subjonctif-use": [
    ["Je pense que: subjunctive or indicative?", "Indicative in a positive sentence: je pense qu’il vient. Subjunctive in a negative one: je ne pense pas qu’il vienne. The same goes for croire que and trouver que."],
  ],
  "conditionnel-passe": [
    ["How do you form the past conditional?", "Avoir or être in the conditional + the past participle: j’aurais aimé, I would have liked; elle serait venue, she would have come. It often follows si + plus-que-parfait: si j’avais su, je serais venu."],
  ],
  "passe-aux": [
    ["Which verbs take avoir in the passé composé?", "Almost all of them: j’ai mangé, j’ai fini, j’ai pris. Être goes only with about 15 verbs of movement or change of state (aller, venir, partir, arriver, naître, mourir…) and with all reflexive verbs: je me suis levé."],
  ],
  "passe-simple": [
    ["Why do La Fontaine’s fables use the passé simple?", "It is the past tense of written stories: novels, tales and fables. In La Cigale et la Fourmi: « La Cigale, ayant chanté tout l’été, se trouva fort dépourvue quand la bise fut venue. » In speech the French use the passé composé instead: elle s’est trouvée."],
    ["Do I need to use the passé simple?", "Only to recognise it when you read. In conversation and in most writing use the passé composé: il parla = il a parlé, ils vinrent = ils sont venus, elle fut = elle a été."],
  ],
  "pronominal-pc": [
    ["Être or avoir with reflexive verbs in the passé composé?", "Always être: je me suis levé, elle s’est habillée, nous nous sommes promenés."],
    ["When doesn’t the participle agree with a reflexive verb?", "When the reflexive pronoun is not the direct object: elle s’est lavé les mains (the object is les mains); ils se sont parlé (parler à quelqu’un, so se is indirect)."],
  ],
};
