# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Context

Angular front of **PrixPierre**, a fictional real-estate data SaaS used as training material ("Claude AI pour la tech Flash"). All data is generated. Code identifiers, UI text and test names are in French (`annonce`, `ville`, `lister`, `detail`…); keep that convention.

It consumes the sibling repo `prixpierre-api` (Spring Boot), which must be running on port 8080 for the app to show data.

## Commands

Requires Node.js 22 (22.22+) or 24.

```
npm install
npm start                                   # dev server on http://localhost:4200
npm test                                    # Vitest unit tests via `ng test` (@angular/build:unit-test)
npx ng test --watch=false                   # single run, no watch
npx ng test --include src/app/annonces/annonce.service.spec.ts   # one spec file
npm run build                               # production build (budgets: 500kB warn / 1MB error initial)
npx prettier --write src                    # formatting (printWidth 100, single quotes, Angular parser for HTML)
```

No ESLint is configured; Prettier is the only formatter.

## Architecture

- Angular 22, standalone components only (no NgModules), no `standalone: true` flag needed. App is bootstrapped in `src/main.ts` with providers in `src/app/app.config.ts` (router, `HttpClient`, `fr-FR` locale registered so currency/number pipes format the French way).
- **API access goes through the dev-server proxy**: services call `/api/...`, and `proxy.conf.json` forwards to `http://localhost:8080` and strips the `/api` prefix. The API itself has no `/api` prefix (`/annonces`). There is no environment file or configurable base URL.
- Features live in folders under `src/app/` (`annonces/`, `baisses/`, `alertes/`): a model file (`annonce.ts`, `baisse.ts`, `alerte.ts`: interfaces + pure helpers), a `providedIn: 'root'` service wrapping `HttpClient`, and components that share one CSS file (later features also load `annonces/annonces.css` for the shared table and filter styles). Component files are named without the `.component` suffix (`annonce-liste.ts`, class `AnnonceListe`).
- State uses signals, not subscriptions: components use `inject()`, hold UI state in `signal()`, and turn HTTP Observables into signals with `toSignal` (with `toObservable(signal).pipe(switchMap(...))` to refetch when a filter signal changes). Templates use the new control flow (`@for`, `@if`, `@empty`).
- The `Annonce` interface mirrors the JSON returned by `prixpierre-api` (Java record `Annonce`); keep both in sync. The API does not send price per m², so `prixAuM2()` in `annonce.ts` computes it client-side (duplicating `Annonce.prixAuM2()` on the API).
- City and postcode lists come from `GET /api/secteurs` (`BaisseService.secteurs()`), not hardcoded.
- **Alerte prix** screens: `/baisses` (price drops with filters), `/tableau-de-bord` (drops per postcode), `/alertes` (an agency's criteria, email mode and alerts). There is no login: the current agency is chosen on `/alertes` and kept in `localStorage` by the `AgenceCourante` service, which also feeds the unread-alert badge in the header. Call `AgenceCourante.rafraichir()` after any change that should reload alerts. For an agency in a group, `/alertes` also shows which agency owns each postcode (one owner per postcode in a group, changeable there) and each agency's alert counts; adding a criterion on a postcode owned by another agency shows the API's 409 message.
- For a `<select>` whose options come from an `@for`, bind `[selected]` on each `<option>`: `[value]` on the `<select>` is applied before the options exist and shows the first one.

## Tests

Vitest with jsdom, globals enabled (`describe`/`it`/`expect` without imports, see `tsconfig.spec.json`). Service specs use `provideHttpClient()` + `provideHttpClientTesting()` and assert exact request URLs (`/api/annonces?ville=Lyon`) with `HttpTestingController`. `App` injects `AgenceCourante`, which calls the API, so its spec needs the HTTP testing providers too.
