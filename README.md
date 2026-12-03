# prixpierre-web

Front Angular de **PrixPierre**, un SaaS **fictif** de données immobilières créé par Atheïa pour la formation « Claude AI pour la tech Flash ».

## Stack

Angular 22 (composants autonomes, signaux, nouveau control flow), HttpClient, tests unitaires Vitest.

## Lancer

Prérequis : Node.js 22 (22.22 ou plus récent) ou 24, et l'API `prixpierre-api` lancée sur le port 8080.

```
npm install
npm start      # http://localhost:4200, les appels /api sont redirigés vers http://localhost:8080
npm test       # tests unitaires
```

## Écrans

| Route | Écran |
| :- | :- |
| `/` | Liste des annonces avec filtre par ville et prix au m² |
| `/annonces/:id` | Détail d'une annonce, avec l'historique de ses prix |
| `/baisses` | Dernières baisses de prix, filtrables par ville, code postal, type de bien, surface et budget |
| `/tableau-de-bord` | Baisses de prix par code postal sur une période |
| `/alertes` | Alerte prix : critères de l'agence, mode d'envoi des e-mails et alertes reçues ; pour une agence d'un groupe multi-sites, attribution des codes postaux entre agences et alertes par agence |

Les annonces dont le prix a baissé portent un badge dans la liste. L'en-tête affiche le nombre d'alertes non lues de l'agence choisie sur `/alertes` (pas de connexion pour le pilote : le choix est gardé dans le navigateur).

Le code est rangé par fonctionnalité dans `src/app/` : `annonces/`, `baisses/` (baisses et tableau de bord) et `alertes/` (Alerte prix). Chaque dossier contient un modèle, un service HTTP et ses composants.
