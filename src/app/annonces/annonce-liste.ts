import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { toObservable } from '@angular/core/rxjs-interop';
import { prixAuM2 } from './annonce';
import { AnnonceService } from './annonce.service';
import { villes } from '../baisses/baisse';
import { BaisseService } from '../baisses/baisse.service';

@Component({
  selector: 'app-annonce-liste',
  imports: [RouterLink, CurrencyPipe, DecimalPipe],
  templateUrl: './annonce-liste.html',
  styleUrl: './annonces.css',
})
export class AnnonceListe {
  private readonly service = inject(AnnonceService);

  private readonly baisseService = inject(BaisseService);

  private readonly secteurs = toSignal(this.baisseService.secteurs(), { initialValue: [] });
  protected readonly villes = computed(() => villes(this.secteurs()));
  private readonly baisses = toSignal(this.baisseService.lister(), { initialValue: [] });
  /** Identifiants des annonces dont le prix a déjà baissé. */
  protected readonly enBaisse = computed(() => new Set(this.baisses().map((b) => b.idAnnonce)));
  protected readonly ville = signal('');
  protected readonly annonces = toSignal(
    toObservable(this.ville).pipe(switchMap((ville) => this.service.lister(ville || undefined))),
    { initialValue: [] },
  );
  protected readonly prixAuM2 = prixAuM2;
}
