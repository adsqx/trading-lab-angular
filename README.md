# Trading Lab · Angular

An Angular 20.3 port of the [Solid Trading Lab portfolio demo](https://github.com/adsqx/trading-lab-demo), based on its [routing and chart refactor](https://github.com/adsqx/trading-lab-demo/pull/2). The Polish UI, market simulation and chart controls serve the same purpose. This is a separate app, not a change to the Solid edition.

The portfolio edition is local and read-only. Notations, historical candles and depth are deterministic synthetic data; the guide is a local glossary rather than an AI service. The app never submits real orders, contacts exchanges or uses account credentials.

## Run locally

Use Node.js 24 and npm 11. Bun 1.4 is the unit-test runner.

```sh
npm ci --strict-peer-deps
npm start
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run e2e
```

Open the development URL (usually `http://localhost:4200`). To serve the built app locally, run `npm run preview`; the preview binds to loopback at port 4181 and supports direct route entry. To host production output, serve `dist/trading-lab/browser` at the site root with an index fallback for page routes.

## Architecture

- `src/workspace/`: Angular Router's lazy route table and canonical instrument guard; shared shell, responsive navigation and search. Layout/width are stored locally only for explicit selections; shareable links carry their choices.
- `src/markets/`: catalog, instrument, home and market-pulse views. Search, ranking and scanner computations use the published **JSNQ** package.
- `src/chart/`: a separately mounted canvas surface, an Angular chart controller, and the portfolio market panel. The framework-neutral canvas worker is preferred. If OffscreenCanvas or the worker cannot operate, a fresh canvas uses the same rendering runtime on the main thread.
- `src/analytics/`: time-range selection, chart, market scanner and a compact summary using the same synthetic session as the terminal.
- `src/chat/`: **Angular Chat Maker** and **Chat Maker Core** render the local guide's streamed Markdown. User text is interpolated literally. Chat state is scoped to the mounted route.
- `ui/`: shared TypeScript simulation, layout helpers, market/route parsing, formatting, chart geometry/renderer/protocol and the original style sheets. The interactive Angular features use **Angular Signal Store**, not a Solid or React compatibility layer.

Exact published adapter/core versions are locked in `package-lock.json`. This repo does not bundle private application code, credentials or provider settings. Unit tests cover the neutral logic and network boundary; the mounted Playwright suite covers the real built entry point on desktop and a mobile viewport.

### Trwały układ przestrzeni roboczej

Rama, lewe menu, tytuł, panel kontekstu i rzeczywisty obszar przewijania są
montowane raz. Angular RouterOutlet podmienia wyłącznie zawartość głównej kolumny.
Menu nie należy do przewijanego obszaru. Na szerokim ekranie prawa kolumna
pozostaje widoczna przy przewijaniu, a na wąskim dołącza do treści pod głównymi
widżetami. Na telefonie widok instrumentu zmienia stan tej samej ramy.

Jeden widżet podsumowania przyjmuje dane dla aktualnej trasy. Wybór instrumentu
w Analityce aktualizuje również podsumowanie, bez przebudowy panelu. Panel i
widok instrumentu używają tego samego komponentu wykresu świecowego. Wszystkie
notowania i odpowiedzi czatu w tym repozytorium pozostają lokalną symulacją.

Testy przeglądarkowe sprawdzają tożsamość węzłów DOM między trasami oraz
współrzędne bocznych paneli podczas przewijania kółkiem.
