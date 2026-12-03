import { Injectable, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { of, switchMap } from 'rxjs';
import { AlerteService } from './alerte.service';

const CLE_STOCKAGE = 'prixpierre.agence';

/**
 * Agence pour laquelle l'utilisateur consulte ses alertes. Sans authentification (pilote), le choix est
 * gardé dans le navigateur.
 */
@Injectable({ providedIn: 'root' })
export class AgenceCourante {
  private readonly service = inject(AlerteService);

  readonly id = signal<string>(localStorage.getItem(CLE_STOCKAGE) ?? '');
  /** Incrémenté à chaque changement qui doit relire les alertes (ouverture, génération). */
  readonly version = signal(0);

  private readonly alertesNonLues = toSignal(
    toObservable(computed(() => ({ id: this.id(), version: this.version() }))).pipe(
      switchMap(({ id }) => (id ? this.service.alertes(id, true) : of([]))),
    ),
    { initialValue: [] },
  );
  readonly nbNonLues = computed(() => this.alertesNonLues().length);

  choisir(id: string): void {
    localStorage.setItem(CLE_STOCKAGE, id);
    this.id.set(id);
  }

  rafraichir(): void {
    this.version.update((v) => v + 1);
  }
}
