/** Annonce telle que renvoyée par prixpierre-api. */
export interface Annonce {
  id: string;
  datePublication: string;
  ville: string;
  codePostal: string;
  typeBien: 'appartement' | 'maison';
  surface: number;
  nbPieces: number;
  etage: number | null;
  prix: number;
  description: string;
}

/** Prix au m², arrondi à l'euro. */
export function prixAuM2(annonce: Annonce): number {
  return Math.round(annonce.prix / annonce.surface);
}

/** Prix affiché d'une annonce à une date, tel que renvoyé par `/annonces/{id}/historique`. */
export interface HistoriquePrix {
  dateChangement: string;
  prix: number;
}

/** Ligne d'historique enrichie de l'écart avec le prix précédent. */
export interface LigneHistorique extends HistoriquePrix {
  ecart: number | null;
  ecartPourcent: number | null;
}

/** Ajoute à chaque ligne l'écart en euros et en pourcentage avec la ligne précédente. */
export function avecEcarts(historique: HistoriquePrix[]): LigneHistorique[] {
  return historique.map((ligne, i) => {
    if (i === 0) {
      return { ...ligne, ecart: null, ecartPourcent: null };
    }
    const precedent = historique[i - 1].prix;
    const ecart = ligne.prix - precedent;
    return { ...ligne, ecart, ecartPourcent: Math.round((ecart * 1000) / precedent) / 10 };
  });
}
