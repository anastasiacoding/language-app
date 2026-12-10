// French–English false friends: words that look like an English word but mean something else.
// Shared by the open page /french-false-friends/ and the in-app practice /false-friends.

export interface FalseFriend {
  fr: string; // as a learner meets it (with article for nouns)
  means: string; // what it really means
  not: string; // the English look-alike it does NOT mean
  notFr: string; // how to say the look-alike in French
  ex: string; // French example
  exEn: string; // its English translation
}

export const FALSE_FRIENDS: FalseFriend[] = [
  { fr: "actuellement", means: "currently, at the moment", not: "actually", notFr: "en fait", ex: "Actuellement, je vis à Lyon.", exEn: "I currently live in Lyon." },
  { fr: "éventuellement", means: "possibly, if need be", not: "eventually", notFr: "finalement", ex: "On pourra éventuellement partir plus tôt.", exEn: "We could possibly leave earlier." },
  { fr: "assister à", means: "to attend", not: "to assist", notFr: "aider", ex: "J’ai assisté à la réunion.", exEn: "I attended the meeting." },
  { fr: "attendre", means: "to wait (for)", not: "to attend", notFr: "assister à", ex: "J’attends le bus.", exEn: "I’m waiting for the bus." },
  { fr: "blesser", means: "to injure, to hurt", not: "to bless", notFr: "bénir", ex: "Il s’est blessé au genou.", exEn: "He hurt his knee." },
  { fr: "injurier", means: "to insult", not: "to injure", notFr: "blesser", ex: "Il a injurié l’arbitre.", exEn: "He insulted the referee." },
  { fr: "demander", means: "to ask", not: "to demand", notFr: "exiger", ex: "Je vais demander l’heure.", exEn: "I’m going to ask the time." },
  { fr: "rester", means: "to stay", not: "to rest", notFr: "se reposer", ex: "Je reste à la maison ce soir.", exEn: "I’m staying at home tonight." },
  { fr: "prétendre", means: "to claim", not: "to pretend", notFr: "faire semblant", ex: "Il prétend qu’il a raison.", exEn: "He claims he is right." },
  { fr: "supporter", means: "to bear, to stand (someone or something)", not: "to support", notFr: "soutenir", ex: "Je ne supporte pas le bruit.", exEn: "I can’t stand noise." },
  { fr: "achever", means: "to finish, to complete", not: "to achieve", notFr: "réussir, accomplir", ex: "Elle a achevé son roman.", exEn: "She finished her novel." },
  { fr: "ignorer", means: "not to know, to be unaware of", not: "(only) to ignore", notFr: "ne pas tenir compte de", ex: "J’ignore pourquoi il est parti.", exEn: "I don’t know why he left." },
  { fr: "user", means: "to wear out", not: "to use", notFr: "utiliser", ex: "J’ai usé mes chaussures.", exEn: "I’ve worn out my shoes." },
  { fr: "passer un examen", means: "to take an exam", not: "to pass an exam", notFr: "réussir un examen", ex: "Je passe mon examen demain.", exEn: "I’m taking my exam tomorrow." },
  { fr: "sensible", means: "sensitive", not: "sensible", notFr: "raisonnable", ex: "Elle est très sensible au froid.", exEn: "She’s very sensitive to the cold." },
  { fr: "sympathique", means: "nice, friendly", not: "sympathetic", notFr: "compatissant", ex: "Ton frère est très sympathique.", exEn: "Your brother is very nice." },
  { fr: "gentil", means: "kind, nice", not: "gentle", notFr: "doux", ex: "C’est gentil de ta part.", exEn: "That’s kind of you." },
  { fr: "formidable", means: "great, wonderful", not: "formidable (fearsome)", notFr: "redoutable", ex: "Le concert était formidable !", exEn: "The concert was great!" },
  { fr: "rude", means: "harsh, tough", not: "rude", notFr: "impoli", ex: "L’hiver a été rude.", exEn: "The winter was harsh." },
  { fr: "sale", means: "dirty", not: "sale", notFr: "les soldes", ex: "Tes mains sont sales.", exEn: "Your hands are dirty." },
  { fr: "mince", means: "thin, slim (and “mince !” = darn!)", not: "mince (minced meat)", notFr: "la viande hachée", ex: "Elle est grande et mince.", exEn: "She is tall and slim." },
  { fr: "car", means: "because, for", not: "car", notFr: "la voiture", ex: "Je reste, car il pleut.", exEn: "I’m staying, because it’s raining." },
  { fr: "la librairie", means: "bookshop", not: "library", notFr: "la bibliothèque", ex: "J’ai acheté ce livre à la librairie.", exEn: "I bought this book at the bookshop." },
  { fr: "la lecture", means: "reading", not: "lecture", notFr: "le cours magistral, la conférence", ex: "La lecture est mon passe-temps préféré.", exEn: "Reading is my favourite hobby." },
  { fr: "le collège", means: "middle school (ages 11–15)", not: "college, university", notFr: "l’université, la fac", ex: "Mon fils entre au collège.", exEn: "My son is starting middle school." },
  { fr: "la location", means: "rental, renting", not: "location", notFr: "l’emplacement, le lieu", ex: "Nous avons pris une voiture de location.", exEn: "We got a rental car." },
  { fr: "la journée", means: "day (the whole day)", not: "journey", notFr: "le voyage, le trajet", ex: "Bonne journée !", exEn: "Have a nice day!" },
  { fr: "la monnaie", means: "change (coins), currency", not: "money (in general)", notFr: "l’argent", ex: "Vous avez de la monnaie ?", exEn: "Do you have any change?" },
  { fr: "la phrase", means: "sentence", not: "phrase", notFr: "l’expression, la locution", ex: "Écris une phrase complète.", exEn: "Write a full sentence." },
  { fr: "la déception", means: "disappointment", not: "deception", notFr: "la tromperie", ex: "Quelle déception !", exEn: "What a disappointment!" },
  { fr: "le caractère", means: "temper, nature (of a person)", not: "character (in a story)", notFr: "le personnage", ex: "Il a mauvais caractère.", exEn: "He has a bad temper." },
  { fr: "la figure", means: "face", not: "figure (body shape)", notFr: "la silhouette", ex: "Il a de la boue sur la figure.", exEn: "He has mud on his face." },
  { fr: "le hasard", means: "chance", not: "hazard", notFr: "le danger, le risque", ex: "Je l’ai rencontré par hasard.", exEn: "I met him by chance." },
  { fr: "l’agenda", means: "diary, planner", not: "agenda (of a meeting)", notFr: "l’ordre du jour", ex: "Je note le rendez-vous dans mon agenda.", exEn: "I’m writing the appointment in my diary." },
  { fr: "la course", means: "race, run; les courses = shopping", not: "course (of study)", notFr: "le cours", ex: "Je fais les courses le samedi.", exEn: "I do the grocery shopping on Saturdays." },
  { fr: "le coin", means: "corner", not: "coin", notFr: "la pièce", ex: "La boulangerie est au coin de la rue.", exEn: "The bakery is on the corner of the street." },
  { fr: "le bras", means: "arm", not: "bra", notFr: "le soutien-gorge", ex: "Elle a mal au bras.", exEn: "Her arm hurts." },
  { fr: "la chair", means: "flesh", not: "chair", notFr: "la chaise", ex: "J’ai la chair de poule.", exEn: "I’ve got goosebumps." },
  { fr: "le pain", means: "bread", not: "pain", notFr: "la douleur", ex: "Je vais acheter du pain.", exEn: "I’m going to buy some bread." },
  { fr: "le raisin", means: "grape(s)", not: "raisin", notFr: "le raisin sec", ex: "J’aime le raisin blanc.", exEn: "I like white grapes." },
  { fr: "la veste", means: "jacket", not: "vest", notFr: "le gilet, le débardeur", ex: "Prends ta veste, il fait froid.", exEn: "Take your jacket, it’s cold." },
  { fr: "le crayon", means: "pencil", not: "crayon", notFr: "le crayon de couleur, la craie grasse", ex: "Tu as un crayon et une gomme ?", exEn: "Do you have a pencil and an eraser?" },
];

/** One quiz question: the real meaning, the look-alike trap and one real meaning of another word. */
export function falseFriendQuestion(prev?: FalseFriend): { item: FalseFriend; options: string[] } {
  let item = FALSE_FRIENDS[Math.floor(Math.random() * FALSE_FRIENDS.length)];
  if (prev && item === prev) item = FALSE_FRIENDS[(FALSE_FRIENDS.indexOf(item) + 1) % FALSE_FRIENDS.length];
  let other = item;
  while (other === item) other = FALSE_FRIENDS[Math.floor(Math.random() * FALSE_FRIENDS.length)];
  const options = [item.means, item.not, other.means].sort(() => Math.random() - 0.5);
  return { item, options };
}
