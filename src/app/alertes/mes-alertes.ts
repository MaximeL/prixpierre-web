import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { of, switchMap } from 'rxjs';
import { AgenceCourante } from './agence-courante';
import { CritereAlerte, ModeEnvoi, decrireCritere } from './alerte';
import { AlerteService } from './alerte.service';
import { BaisseService } from '../baisses/baisse.service';

@Component({
  selector: 'app-mes-alertes',
  imports: [CurrencyPipe, DecimalPipe],
  templateUrl: './mes-alertes.html',
  styleUrls: ['../annonces/annonces.css', '../baisses/baisses.css', './alertes.css'],
})
export class MesAlertes {
  private readonly service = inject(AlerteService);
  private readonly router = inject(Router);
  protected readonly courante = inject(AgenceCourante);

  protected readonly agences = toSignal(this.service.agences(), { initialValue: [] });
  protected readonly secteurs = toSignal(inject(BaisseService).secteurs(), { initialValue: [] });
  protected readonly agence = computed(() =>
    this.agences().find((a) => a.id === this.courante.id()),
  );

  /** Relit l'agence, ses critères et ses alertes à chaque changement d'agence ou de version. */
  private readonly cle = computed(() => ({
    id: this.courante.id(),
    version: this.courante.version(),
  }));
  private readonly detail = toSignal(
    toObservable(this.cle).pipe(
      switchMap(({ id }) => (id ? this.service.agence(id) : of(undefined))),
    ),
  );
  protected readonly modeEnvoi = computed(() => this.detail()?.modeEnvoi ?? 'immediat');
  protected readonly criteres = toSignal(
    toObservable(this.cle).pipe(switchMap(({ id }) => (id ? this.service.criteres(id) : of([])))),
    { initialValue: [] },
  );
  private readonly cleGroupe = computed(() => ({
    groupeId: this.detail()?.groupeId,
    version: this.courante.version(),
  }));
  /** Groupe de l'agence (multi-sites ou réseau), absent pour une agence indépendante. */
  protected readonly groupe = toSignal(
    toObservable(this.cleGroupe).pipe(
      switchMap(({ groupeId }) => (groupeId ? this.service.groupe(groupeId) : of(undefined))),
    ),
  );
  protected readonly alertesDuGroupe = toSignal(
    toObservable(this.cleGroupe).pipe(
      switchMap(({ groupeId }) => (groupeId ? this.service.alertesDuGroupe(groupeId) : of([]))),
    ),
    { initialValue: [] },
  );
  protected readonly alertes = toSignal(
    toObservable(this.cle).pipe(switchMap(({ id }) => (id ? this.service.alertes(id) : of([])))),
    { initialValue: [] },
  );

  protected readonly nouveau = signal<CritereAlerte>(critereVide());
  protected readonly erreur = signal('');
  protected readonly message = signal('');
  protected readonly decrireCritere = decrireCritere;

  protected choisirAgence(id: string): void {
    this.erreur.set('');
    this.message.set('');
    this.courante.choisir(id);
  }

  protected changerModeEnvoi(mode: ModeEnvoi): void {
    this.service
      .modifierModeEnvoi(this.courante.id(), mode)
      .subscribe(() => this.courante.rafraichir());
  }

  protected modifierNouveau(cle: keyof CritereAlerte, valeur: string): void {
    const texte = cle === 'codePostal' || cle === 'typeBien';
    this.nouveau.update((c) => ({
      ...c,
      [cle]: texte ? valeur || null : valeur === '' ? null : Number(valeur),
    }));
  }

  protected ajouterCritere(): void {
    this.erreur.set('');
    this.service.ajouterCritere(this.courante.id(), this.nouveau()).subscribe({
      next: () => {
        this.nouveau.set(critereVide());
        this.courante.rafraichir();
      },
      error: (e: HttpErrorResponse) =>
        this.erreur.set(e.error?.message || 'Critère refusé par le serveur.'),
    });
  }

  protected supprimerCritere(critere: CritereAlerte): void {
    if (critere.id !== null) {
      this.service
        .supprimerCritere(this.courante.id(), critere.id)
        .subscribe(() => this.courante.rafraichir());
    }
  }

  protected rechercherBaisses(): void {
    this.service.generer().subscribe((resultat) => {
      this.message.set(
        resultat.nbAlertesCreees === 0
          ? 'Aucune nouvelle baisse.'
          : `${resultat.nbAlertesCreees} nouvelle(s) alerte(s) créée(s).`,
      );
      this.courante.rafraichir();
    });
  }

  protected nbAlertes(idAgence: string, nonLuesSeulement: boolean): number {
    return this.alertesDuGroupe().filter(
      (a) => a.idAgence === idAgence && (!nonLuesSeulement || !a.dateOuverture),
    ).length;
  }

  protected attribuer(codePostal: string, idAgence: string): void {
    const groupe = this.groupe();
    if (groupe) {
      this.service
        .attribuer(groupe.id, codePostal, idAgence)
        .subscribe(() => this.courante.rafraichir());
    }
  }

  protected ouvrir(idAlerte: number, idAnnonce: string): void {
    this.service.ouvrir(this.courante.id(), idAlerte).subscribe(() => {
      this.courante.rafraichir();
      this.router.navigate(['/annonces', idAnnonce]);
    });
  }
}

function critereVide(): CritereAlerte {
  return {
    id: null,
    codePostal: '',
    typeBien: null,
    surfaceMin: null,
    surfaceMax: null,
    prixMax: null,
  };
}
