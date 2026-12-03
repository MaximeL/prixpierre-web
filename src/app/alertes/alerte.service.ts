import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Agence,
  Alerte,
  AlerteDuGroupe,
  CritereAlerte,
  Groupe,
  ModeEnvoi,
  ResultatGeneration,
} from './alerte';

@Injectable({ providedIn: 'root' })
export class AlerteService {
  private readonly http = inject(HttpClient);

  agences(): Observable<Agence[]> {
    return this.http.get<Agence[]>('/api/agences');
  }

  agence(id: string): Observable<Agence> {
    return this.http.get<Agence>(`/api/agences/${encodeURIComponent(id)}`);
  }

  modifierModeEnvoi(id: string, modeEnvoi: ModeEnvoi): Observable<Agence> {
    return this.http.put<Agence>(`/api/agences/${encodeURIComponent(id)}/preferences`, {
      modeEnvoi,
    });
  }

  criteres(id: string): Observable<CritereAlerte[]> {
    return this.http.get<CritereAlerte[]>(`/api/agences/${encodeURIComponent(id)}/criteres`);
  }

  ajouterCritere(id: string, critere: CritereAlerte): Observable<CritereAlerte> {
    return this.http.post<CritereAlerte>(
      `/api/agences/${encodeURIComponent(id)}/criteres`,
      critere,
    );
  }

  supprimerCritere(id: string, idCritere: number): Observable<void> {
    return this.http.delete<void>(`/api/agences/${encodeURIComponent(id)}/criteres/${idCritere}`);
  }

  alertes(id: string, nonLues = false): Observable<Alerte[]> {
    const params = nonLues ? new HttpParams().set('nonLues', 'true') : undefined;
    return this.http.get<Alerte[]>(`/api/agences/${encodeURIComponent(id)}/alertes`, { params });
  }

  ouvrir(id: string, idAlerte: number): Observable<void> {
    return this.http.post<void>(
      `/api/agences/${encodeURIComponent(id)}/alertes/${idAlerte}/ouverture`,
      null,
    );
  }

  generer(): Observable<ResultatGeneration> {
    return this.http.post<ResultatGeneration>('/api/alertes/generer', null);
  }

  groupe(id: string): Observable<Groupe> {
    return this.http.get<Groupe>(`/api/groupes/${encodeURIComponent(id)}`);
  }

  alertesDuGroupe(id: string): Observable<AlerteDuGroupe[]> {
    return this.http.get<AlerteDuGroupe[]>(`/api/groupes/${encodeURIComponent(id)}/alertes`);
  }

  attribuer(idGroupe: string, codePostal: string, idAgence: string): Observable<Groupe> {
    return this.http.put<Groupe>(
      `/api/groupes/${encodeURIComponent(idGroupe)}/secteurs/${codePostal}`,
      { idAgence },
    );
  }
}
