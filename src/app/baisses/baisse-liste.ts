import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { FiltreBaisses, villes } from './baisse';
import { BaisseService } from './baisse.service';

@Component({
  selector: 'app-baisse-liste',
  imports: [RouterLink, CurrencyPipe, DecimalPipe],
  templateUrl: './baisse-liste.html',
  styleUrls: ['../annonces/annonces.css', './baisses.css'],
})
export class BaisseListe {
  private readonly service = inject(BaisseService);

  protected readonly secteurs = toSignal(this.service.secteurs(), { initialValue: [] });
  protected readonly villes = computed(() => villes(this.secteurs()));
  protected readonly filtre = signal<FiltreBaisses>({});
  protected readonly codesPostaux = computed(() =>
    this.secteurs().filter((s) => !this.filtre().ville || s.ville === this.filtre().ville),
  );
  protected readonly baisses = toSignal(
    toObservable(this.filtre).pipe(switchMap((filtre) => this.service.lister(filtre))),
    { initialValue: [] },
  );

  protected modifier(cle: keyof FiltreBaisses, valeur: string): void {
    const nombre = cle === 'surfaceMin' || cle === 'surfaceMax' || cle === 'prixMax';
    this.filtre.update((f) => {
      const suivant: FiltreBaisses = {
        ...f,
        [cle]: nombre ? (valeur ? Number(valeur) : null) : valeur,
      };
      if (cle === 'ville') {
        suivant.codePostal = '';
      }
      return suivant;
    });
  }
}
