// Ready-made texts for the library: public-domain classics every French child learns at school.
// Jean de La Fontaine, Fables, Livre I (1668). Public domain; text as on fr.wikisource.org.

export interface Starter {
  /** Same slug as the open page /read/<slug>/. */
  slug: string;
  title: string;
  source: string;
  blurb: string;
  content: string;
}

export const STARTERS: Starter[] = [
  {
    slug: "la-cigale-et-la-fourmi",
    title: "La Cigale et la Fourmi",
    source: "Jean de La Fontaine, Fables, 1668 · Wikisource",
    blurb: "French children learn this fable by heart at school, so every French person knows it. The carefree cicada sang all summer; now it’s winter.",
    content: `La Cigale, ayant chanté
Tout l’été,
Se trouva fort dépourvue
Quand la bise fut venue :
Pas un seul petit morceau
De mouche ou de vermisseau.
Elle alla crier famine
Chez la Fourmi sa voisine,
La priant de lui prêter
Quelque grain pour subsister
Jusqu’à la saison nouvelle.
« Je vous paierai, lui dit-elle,
Avant l’Oût, foi d’animal,
Intérêt et principal. »
La Fourmi n’est pas prêteuse :
C’est là son moindre défaut.
« Que faisiez-vous au temps chaud ?
Dit-elle à cette emprunteuse.
— Nuit et jour à tout venant
Je chantais, ne vous déplaise.
— Vous chantiez ? j’en suis fort aise.
Eh bien ! dansez maintenant. »`,
  },
  {
    slug: "le-corbeau-et-le-renard",
    title: "Le Corbeau et le Renard",
    source: "Jean de La Fontaine, Fables, 1668 · Wikisource",
    blurb: "Learned by heart in every French school: ask anyone to finish “Maître Corbeau, sur un arbre perché…”. A clever fox, a vain crow and a cheese.",
    content: `Maître Corbeau, sur un arbre perché,
Tenait en son bec un fromage.
Maître Renard, par l’odeur alléché,
Lui tint à peu près ce langage :
« Hé ! bonjour, Monsieur du Corbeau.
Que vous êtes joli ! que vous me semblez beau !
Sans mentir, si votre ramage
Se rapporte à votre plumage,
Vous êtes le Phénix des hôtes de ces bois. »
À ces mots le Corbeau ne se sent pas de joie ;
Et pour montrer sa belle voix,
Il ouvre un large bec, laisse tomber sa proie.
Le Renard s’en saisit, et dit : « Mon bon Monsieur,
Apprenez que tout flatteur
Vit aux dépens de celui qui l’écoute :
Cette leçon vaut bien un fromage, sans doute. »
Le Corbeau, honteux et confus,
Jura, mais un peu tard, qu’on ne l’y prendrait plus.`,
  },
];

/** Remembered across sign-up and email confirmation, so the classic a visitor chose opens right after. */
const KEY = "fl-start";
export const rememberStart = (slug: string) => { try { localStorage.setItem(KEY, slug); } catch { /* private mode */ } };
export const pendingStart = (): Starter | null => {
  try { return STARTERS.find((s) => s.slug === localStorage.getItem(KEY)) ?? null; } catch { return null; }
};
export const clearStart = () => { try { localStorage.removeItem(KEY); } catch { /* ignore */ } };
