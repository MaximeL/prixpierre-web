import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Annonce, avecEcarts, prixAuM2 } from './annonce';
import { AnnonceService } from './annonce.service';

const annonce: Annonce = {
  id: 'PP-001669',
  datePublication: '2026-03-12',
  ville: 'Lyon',
  codePostal: '69008',
  typeBien: 'appartement',
  surface: 59.6,
  nbPieces: 2,
  etage: 0,
  prix: 241000,
  description: 'Appartement 2 pièces de 59,6 m² à Lyon.',
};

describe('AnnonceService', () => {
  let service: AnnonceService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AnnonceService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('liste les annonces', () => {
    service.lister().subscribe((annonces) => expect(annonces).toEqual([annonce]));
    http.expectOne('/api/annonces').flush([annonce]);
  });

  it('filtre par ville', () => {
    service.lister('Lyon').subscribe();
    http.expectOne('/api/annonces?ville=Lyon').flush([annonce]);
  });

  it("récupère le détail d'une annonce", () => {
    service.detail('PP-001669').subscribe((a) => expect(a.ville).toBe('Lyon'));
    http.expectOne('/api/annonces/PP-001669').flush(annonce);
  });

  it('calcule le prix au m²', () => {
    expect(prixAuM2(annonce)).toBe(4044);
  });

  it("récupère l'historique des prix d'une annonce", () => {
    service.historique('PP-001694').subscribe((h) => expect(h.length).toBe(1));
    http
      .expectOne('/api/annonces/PP-001694/historique')
      .flush([{ dateChangement: '2026-03-17', prix: 210000 }]);
  });

  it("calcule l'écart avec le prix précédent", () => {
    const lignes = avecEcarts([
      { dateChangement: '2026-03-17', prix: 210000 },
      { dateChangement: '2026-04-03', prix: 194000 },
    ]);
    expect(lignes[0].ecart).toBeNull();
    expect(lignes[1].ecart).toBe(-16000);
    expect(lignes[1].ecartPourcent).toBe(-7.6);
  });
});
