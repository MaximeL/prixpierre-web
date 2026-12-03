import { Routes } from '@angular/router';
import { AnnonceDetail } from './annonces/annonce-detail';
import { MesAlertes } from './alertes/mes-alertes';
import { AnnonceListe } from './annonces/annonce-liste';
import { BaisseListe } from './baisses/baisse-liste';
import { TableauDeBord } from './baisses/tableau-de-bord';

export const routes: Routes = [
  { path: '', component: AnnonceListe, title: 'PrixPierre - Annonces' },
  { path: 'annonces/:id', component: AnnonceDetail, title: 'PrixPierre - Annonce' },
  { path: 'baisses', component: BaisseListe, title: 'PrixPierre - Baisses de prix' },
  { path: 'tableau-de-bord', component: TableauDeBord, title: 'PrixPierre - Tableau de bord' },
  { path: 'alertes', component: MesAlertes, title: 'PrixPierre - Mes alertes' },
  { path: '**', redirectTo: '' },
];
