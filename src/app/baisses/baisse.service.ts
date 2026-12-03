import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { BaissePrix, FiltreBaisses, Secteur, StatistiqueSecteur } from './baisse';

@Injectable({ providedIn: 'root' })
export class BaisseService {
  private readonly http = inject(HttpClient);

  lister(filtre: FiltreBaisses = {}): Observable<BaissePrix[]> {
    let params = new HttpParams();
    for (const [cle, valeur] of Object.entries(filtre)) {
      if (valeur !== undefined && valeur !== null && valeur !== '') {
        params = params.set(cle, String(valeur));
      }
    }
    return this.http.get<BaissePrix[]>('/api/baisses', { params });
  }

  statistiquesParSecteur(depuis?: string): Observable<StatistiqueSecteur[]> {
    const params = depuis ? new HttpParams().set('depuis', depuis) : undefined;
    return this.http.get<StatistiqueSecteur[]>('/api/baisses/secteurs', { params });
  }

  secteurs(): Observable<Secteur[]> {
    return this.http.get<Secteur[]>('/api/secteurs');
  }
}
