/** Baisse de prix telle que renvoyée par `/baisses`. */
export interface BaissePrix {
  idAnnonce: string;
  ville: string;
  codePostal: string;
  typeBien: 'appartement' | 'maison';
  surface: number;
  dateChangement: string;
  ancienPrix: number;
  nouveauPrix: number;
  ecartPourcent: number;
}

/** Filtres de `/baisses` ; un champ absent ou vide ne filtre pas. */
export interface FiltreBaisses {
  ville?: string;
  codePostal?: string;
  typeBien?: string;
  surfaceMin?: number | null;
  surfaceMax?: number | null;
  prixMax?: number | null;
  depuis?: string;
}

/** Statistiques de baisse d'un code postal, renvoyées par `/baisses/secteurs`. */
export interface StatistiqueSecteur {
  ville: string;
  codePostal: string;
  nbAnnonces: number;
  nbAnnoncesEnBaisse: number;
  nbBaisses: number;
  baisseMoyennePourcent: number | null;
  baisseMedianePourcent: number | null;
}

/** Code postal couvert, renvoyé par `/secteurs`. */
export interface Secteur {
  ville: string;
  codePostal: string;
  nbAnnonces: number;
}

/** Date ISO (AAAA-MM-JJ) d'il y a `jours` jours, ou `undefined` si `jours` est vide. */
export function ilYA(jours: number | null, aujourdhui = new Date()): string | undefined {
  if (!jours) {
    return undefined;
  }
  const date = new Date(aujourdhui);
  date.setDate(date.getDate() - jours);
  const mois = String(date.getMonth() + 1).padStart(2, '0');
  const jour = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${mois}-${jour}`;
}

/** Villes distinctes, triées, à partir des secteurs. */
export function villes(secteurs: Secteur[]): string[] {
  return [...new Set(secteurs.map((s) => s.ville))].sort();
}
