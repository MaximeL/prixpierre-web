import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { ilYA } from './baisse';
import { BaisseService } from './baisse.service';

@Component({
  selector: 'app-tableau-de-bord',
  imports: [DecimalPipe],
  templateUrl: './tableau-de-bord.html',
  styleUrls: ['../annonces/annonces.css', './baisses.css'],
})
export class TableauDeBord {
  private readonly service = inject(BaisseService);

  protected readonly periodes = [
    { jours: 30, libelle: '30 derniers jours' },
    { jours: 90, libelle: '90 derniers jours' },
    { jours: 365, libelle: '12 derniers mois' },
    { jours: 0, libelle: 'Tout l’historique' },
  ];
  protected readonly jours = signal(90);
  protected readonly statistiques = toSignal(
    toObservable(this.jours).pipe(
      switchMap((jours) => this.service.statistiquesParSecteur(ilYA(jours))),
    ),
    { initialValue: [] },
  );
  protected readonly maxBaisses = computed(() =>
    Math.max(1, ...this.statistiques().map((s) => s.nbBaisses)),
  );
  protected readonly totalBaisses = computed(() =>
    this.statistiques().reduce((total, s) => total + s.nbBaisses, 0),
  );
}
