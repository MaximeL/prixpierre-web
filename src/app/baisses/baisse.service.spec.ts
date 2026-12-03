import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ilYA, villes } from './baisse';
import { BaisseService } from './baisse.service';

describe('BaisseService', () => {
  let service: BaisseService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BaisseService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('liste toutes les baisses sans filtre', () => {
    service.lister().subscribe();
    http.expectOne('/api/baisses').flush([]);
  });

  it('ignore les filtres vides', () => {
    service
      .lister({
        ville: 'Toulouse',
        codePostal: '',
        typeBien: 'appartement',
        surfaceMin: null,
        prixMax: 510000,
      })
      .subscribe();
    http.expectOne('/api/baisses?ville=Toulouse&typeBien=appartement&prixMax=510000').flush([]);
  });

  it('récupère les statistiques par secteur depuis une date', () => {
    service.statistiquesParSecteur('2026-09-04').subscribe();
    http.expectOne('/api/baisses/secteurs?depuis=2026-09-04').flush([]);
  });

  it('récupère les secteurs couverts', () => {
    service.secteurs().subscribe();
    http.expectOne('/api/secteurs').flush([]);
  });

  it('calcule une date il y a N jours', () => {
    expect(ilYA(90, new Date(2026, 11, 3))).toBe('2026-09-04');
    expect(ilYA(null)).toBeUndefined();
  });

  it('déduit les villes des secteurs', () => {
    expect(
      villes([
        { ville: 'Lyon', codePostal: '69001', nbAnnonces: 1 },
        { ville: 'Bordeaux', codePostal: '33300', nbAnnonces: 2 },
        { ville: 'Lyon', codePostal: '69008', nbAnnonces: 2 },
      ]),
    ).toEqual(['Bordeaux', 'Lyon']);
  });
});
