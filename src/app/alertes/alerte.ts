export type ModeEnvoi = 'immediat' | 'quotidien';

/** Agence abonnée à Alerte prix, renvoyée par `/agences`. */
export interface Agence {
  id: string;
  nom: string;
  ville: string;
  email: string;
  groupeId: string | null;
  modeEnvoi: ModeEnvoi;
}

/** Critère d'alerte d'une agence ; `null` = pas de filtre. */
export interface CritereAlerte {
  id: number | null;
  codePostal: string;
  typeBien: 'appartement' | 'maison' | null;
  surfaceMin: number | null;
  surfaceMax: number | null;
  prixMax: number | null;
}

/** Alerte reçue par une agence pour une baisse de prix. */
export interface Alerte {
  id: number;
  idAnnonce: string;
  ville: string;
  codePostal: string;
  typeBien: 'appartement' | 'maison';
  surface: number;
  dateChangement: string;
  ancienPrix: number;
  nouveauPrix: number;
  ecartPourcent: number;
  dateCreation: string;
  dateOuverture: string | null;
}

/** Code postal attribué à une agence d'un groupe : elle seule reçoit les alertes de ce secteur. */
export interface AttributionSecteur {
  codePostal: string;
  idAgence: string;
  nomAgence: string;
}

/** Groupe multi-sites ou réseau, renvoyé par `/groupes/{id}`. */
export interface Groupe {
  id: string;
  nom: string;
  agences: Agence[];
  secteurs: AttributionSecteur[];
}

/** Alerte d'une agence du groupe, renvoyée par `/groupes/{id}/alertes`. */
export interface AlerteDuGroupe extends Alerte {
  idAgence: string;
  nomAgence: string;
}

/** Bilan renvoyé par `/alertes/generer`. */
export interface ResultatGeneration {
  nbAlertesCreees: number;
  nbEmailsEnvoyes: number;
}

/** Résumé lisible d'un critère, par exemple « 31300, appartement, 80 à 120 m² ». */
export function decrireCritere(critere: CritereAlerte): string {
  const morceaux: string[] = [critere.codePostal];
  if (critere.typeBien) {
    morceaux.push(critere.typeBien);
  }
  const { surfaceMin: min, surfaceMax: max } = critere;
  if (min !== null && max !== null) {
    morceaux.push(`${min} à ${max} m²`);
  } else if (min !== null) {
    morceaux.push(`${min} m² et plus`);
  } else if (max !== null) {
    morceaux.push(`jusqu'à ${max} m²`);
  }
  if (critere.prixMax !== null) {
    morceaux.push(`jusqu'à ${critere.prixMax.toLocaleString('fr-FR')} €`);
  }
  return morceaux.join(', ');
}
