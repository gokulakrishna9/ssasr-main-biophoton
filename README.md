# SSASR Unified Site

React + TypeScript + MUI application that combines the SSASR WordPress conversion (`ssasr-main`) and the BioPhoton research site (`ssasr-biophoton`) in one app.

## Run

```
npm install
npm start          # dev server
npm test           # all tests
npm run build      # type check + production build into dist/
```

## Layout check

The layout check loads every route (65) at seven viewports in a real browser and checks the 1920 x 1080 layout rules: page height limits, header, title bar and footer budgets, Stage centering on wide screens, and no horizontal overflow.

```
npm run build
npm run layout:check
```

- It needs Google Chrome installed. The script starts Playwright with `channel: "chrome"` and does not download a browser.
- `npm run layout:check` starts `vite preview` on port 4173 from the existing `dist/` build and stops it at the end. Port 4173 must be free.
- It prints a table of measured heights per route and viewport and writes `layout-report.json`. It exits with code 1 and lists each failure when a rule is not met.
- Page classes and recorded exceptions are in `scripts/layout-inventory.json`.
- To check one viewport, run `node scripts/layout-check.mjs --serve --assert --viewports 1920x1080`.
- Install note: if `npm install` fails on certificates (for example behind a corporate proxy), run it with the system certificate store instead of disabling certificate checks. In PowerShell: `$env:NODE_OPTIONS="--use-system-ca"; npm install`.

## Routes

- Main-app pages keep their original URLs.
- BioPhoton pages are under `/biophoton` (home) and `/biophoton/<section>/<page>`.
- The header has one extra menu, "BioPhoton Research", with a sub-menu per section.

## Docker

```
docker build -t ssasr-unified .
docker run -p 8080:8080 ssasr-unified
```

nginx serves `dist/` with a single-page-app fallback, a `/healthz` endpoint and security headers. The default base path is `/`; set `VITE_BASE_PATH` at build time for another one. BioPhoton photographs are referenced as `/ssasr-images/...` and do not follow `VITE_BASE_PATH`.

See `.kiro/steering/project-structure.md` for the layout and conventions, and `../REQUIREMENTS.md` for the combined requirements.
