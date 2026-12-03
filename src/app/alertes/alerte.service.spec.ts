import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CritereAlerte, decrireCritere } from './alerte';
import { AlerteService } from './alerte.service';

const critere: CritereAlerte = {
  id: null,
  codePostal: '31300',
  typeBien: 'appartement',
  surfaceMin: 80,
  surfaceMax: 120,
  prixMax: null,
};

describe('AlerteService', () => {
  let service: AlerteService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(AlerteService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('liste les agences', () => {
    service.agences().subscribe();
    http.expectOne('/api/agences').flush([]);
  });

  it("modifie le mode d'envoi", () => {
    service.modifierModeEnvoi('AG-1001', 'quotidien').subscribe();
    const requete = http.expectOne('/api/agences/AG-1001/preferences');
    expect(requete.request.method).toBe('PUT');
    expect(requete.request.body).toEqual({ modeEnvoi: 'quotidien' });
    requete.flush({});
  });

  it('ajoute et supprime un critère', () => {
    service.ajouterCritere('AG-1003', critere).subscribe();
    const ajout = http.expectOne('/api/agences/AG-1003/criteres');
    expect(ajout.request.method).toBe('POST');
    expect(ajout.request.body).toEqual(critere);
    ajout.flush({ ...critere, id: 6 });

    service.supprimerCritere('AG-1003', 6).subscribe();
    expect(http.expectOne('/api/agences/AG-1003/criteres/6').request.method).toBe('DELETE');
  });

  it('liste les alertes non lues', () => {
    service.alertes('AG-1001', true).subscribe();
    http.expectOne('/api/agences/AG-1001/alertes?nonLues=true').flush([]);
  });

  it('marque une alerte comme ouverte', () => {
    service.ouvrir('AG-1001', 3).subscribe();
    const requete = http.expectOne('/api/agences/AG-1001/alertes/3/ouverture');
    expect(requete.request.method).toBe('POST');
    requete.flush(null);
  });

  it('lance la génération des alertes', () => {
    service.generer().subscribe((r) => expect(r.nbAlertesCreees).toBe(4));
    http.expectOne('/api/alertes/generer').flush({ nbAlertesCreees: 4, nbEmailsEnvoyes: 3 });
  });

  it('décrit un critère', () => {
    expect(decrireCritere(critere)).toBe('31300, appartement, 80 à 120 m²');
    expect(
      decrireCritere({
        ...critere,
        typeBien: null,
        surfaceMin: null,
        surfaceMax: null,
        prixMax: 1000000,
      }),
    ).toMatch(/^31300, jusqu'à 1\s000\s000 €$/);
  });

  it('récupère un groupe et ses alertes', () => {
    service.groupe('GR-BUSCA').subscribe();
    http.expectOne('/api/groupes/GR-BUSCA').flush({});
    service.alertesDuGroupe('GR-BUSCA').subscribe();
    http.expectOne('/api/groupes/GR-BUSCA/alertes').flush([]);
  });

  it('attribue un code postal à une agence du groupe', () => {
    service.attribuer('GR-BUSCA', '31300', 'AG-1005').subscribe();
    const requete = http.expectOne('/api/groupes/GR-BUSCA/secteurs/31300');
    expect(requete.request.method).toBe('PUT');
    expect(requete.request.body).toEqual({ idAgence: 'AG-1005' });
    requete.flush({});
  });
});
