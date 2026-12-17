# Requirements Document

## Introduction

This document specifies the merge of two React applications into one. `ssasr-main` is the containing application. `ssasr-biophoton` is merged into it and is retired as a standalone project afterwards.

| | ssasr-main (container) | ssasr-biophoton (merged in) |
|---|---|---|
| Purpose | React conversion of the live WordPress site ssasr.org: 12 pages (Home, About, Members, Research Projects, Research Team, Publications, Current Research and 3 sub-pages, Gallery, Contact) | New research, collaboration and funding site: Home plus 12 sections and 52 sub-pages (About, Research, Technology, Facilities, Researchers, Publications, Translation, Collaborate, Fund Research, News & Events, Impact, Contact) |
| Language | TypeScript (`tsc --noEmit` in the build) | JavaScript (JSX) |
| React / Router | React 18.3 / react-router-dom 6, `createBrowserRouter` + `RouterProvider` | React 19 / react-router-dom 7, `BrowserRouter` + `<Routes>` |
| UI library | MUI 5.18 | MUI 9.6 plus `@base-ui/react` (Menubar) |
| Build / test | Vite 5, Vitest 2 | Vite 8, Vitest 5 |
| Layers | `src/data`, `src/components`, `src/pages` | `src/data`, `src/ui_component`, `src/app_pages` |
| Theme | Orange `#ff7800` and teal `#02706c`, Georgia headings, Roboto body | Teal `#006D77` and amber `#E8A838`, Inter body |
| Shell | `PageLayout` with `SiteHeader`, `SiteFooter`, `BackToTop`, error boundary, sticky header | `ApplicationTitle` app bar, `MenuBarWithRouter`, mobile `Drawer`, 100vh scroll area |
| Deployment | `VITE_BASE_PATH` base path, `siteImages` Vite plugin | `Dockerfile`, `nginx.conf`, `security-headers.conf`, `.dockerignore`, ESLint |
| Kiro | Specs `ssasr-react-website`, `ssasr-visual-parity` | Spec `ssasr-website`, steering `project-notes.md` |

Both applications describe the same organisation, the Sai Society for Advanced Scientific Research (SSASR). They overlap in several places, which this merge must resolve:

- Four URL paths exist in both: `/about`, `/research-projects`, `/publications`, `/contact`.
- Both have a `HomePage`, `NotFoundPage` and `NewsCard` component, and `news` and `publications` data modules.
- Both define a theme, a navigation data module, and an Embla carousel.
- The dependency versions of the two applications are not compatible (React 18 vs 19, MUI 5 vs 9, router 6 vs 7).

The merged application keeps every existing page of `ssasr-main` working at its current URL. It adds every `ssasr-biophoton` page, navigation entry and component.

## Decisions Assumed in This Document

These decisions shape the requirements. Each can be changed before design starts; the affected requirement is named.

| # | Decision | Assumed value | Affects |
|---|---|---|---|
| D1 | Dependency baseline | ssasr-main's versions (React 18, MUI 5, router 6, Vite 5, Vitest 2). Biophoton code is ported down to them. An upgrade to the newer versions is a separate later feature. | Requirement 2 |
| D2 | Language | All merged code is TypeScript so that the existing `tsc --noEmit` build gate covers it. | Requirement 2 |
| D3 | URL scheme | Existing ssasr-main URLs are unchanged. All biophoton pages live under the `/biophoton` prefix. | Requirement 4 |
| D4 | Home page | `/` stays the ssasr-main home page. The biophoton home page is served at `/biophoton`. | Requirement 4 |
| D5 | Look and feel | One theme: ssasr-main's. Biophoton pages are restyled to it. | Requirement 6 |
| D6 | Biophoton source documents | The `SSASR webpage updates/` folder (docx, pptx, raw images) is not part of the app. It moves to the workspace-level `project_docs/` folder. | Requirement 9 |

## Glossary

- **Unified_App**: The single application that results from the merge, located in `ssasr-main`.
- **Main_App**: The current `ssasr-main` application before the merge.
- **Biophoton_App**: The current `ssasr-biophoton` application before the merge.
- **Legacy_Route**: A URL path served by the Main_App before the merge (the 12 paths in `src/router/routes.tsx` plus the redirects in `legacyRedirects.ts`).
- **Biophoton_Route**: A URL path derived from the Biophoton_App navigation data (`src/data/header.js`), prefixed with `/biophoton`.
- **Biophoton_Section**: One of the 12 non-Home top-level sections of the Biophoton_App navigation.
- **Site_Header**: The Main_App `SiteHeader` component, which renders the primary navigation.
- **Navigation_Data**: The data module(s) that define menu entries and their route paths.
- **Theme**: The single MUI theme in `src/theme/theme.ts`.
- **Base_Path**: The deployment base path from the single `VITE_BASE_PATH` value.
- **Source_Documents**: The Biophoton_App folder `SSASR webpage updates/` (briefs, profiles, raw photographs).
- **Test_Suite**: The Vitest tests run by `npm test`.
- **Build**: The command `npm run build`.
- **Visitor**: A person using a web browser to view the Unified_App.

## Requirements

### Requirement 1: Single Application Container

**User Story:** As a developer, I want one application folder, so that there is one codebase to build, test and deploy.

#### Acceptance Criteria

1. THE Unified_App SHALL be located in `ssasr-main` and SHALL have one `package.json`, one `vite.config.ts`, one `tsconfig.json` and one `index.html`.
2. THE Unified_App SHALL keep the package name `ssasr-react-website` unless the project owner states otherwise.
3. THE Unified_App SHALL NOT depend on any file located in `ssasr-biophoton` at build time or at run time.
4. THE Unified_App SHALL follow the layer separation of the Main_App: data modules in `src/data` (plain objects and arrays, no JSX), reusable components in `src/components`, and route-bound pages in `src/pages`.
5. THE Unified_App SHALL place merged Biophoton_App pages in `src/pages/biophoton/` and merged Biophoton_App components in `src/components/biophoton/`, so that their origin is identifiable.
6. THE Unified_App SHALL place merged Biophoton_App data modules in `src/data/biophoton/`.

### Requirement 2: Dependency and Language Consolidation

**User Story:** As a developer, I want one set of dependency versions and one language, so that the application builds and the type checker covers all code.

#### Acceptance Criteria

1. THE Unified_App SHALL declare one version of each of `react`, `react-dom`, `react-router-dom`, `@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled`, `embla-carousel-react`, `vite`, `vitest`, `@vitejs/plugin-react`, `jsdom`, `fast-check` and the Testing Library packages.
2. THE Unified_App SHALL use the Main_App versions of those packages (decision D1).
3. THE Unified_App SHALL add only those Biophoton_App dependencies that the merged code needs and that the Main_App does not already provide, namely `@base-ui/react` if the Menubar component is kept, and ESLint with its plugins if linting is adopted (Requirement 8).
4. WHEN a Biophoton_App component uses an API that does not exist in the baseline version (for example the MUI `Grid` `size` prop or `slotProps` on `ListItemText`), THE port SHALL replace it with the equivalent baseline API and SHALL preserve the rendered layout.
5. THE Unified_App SHALL convert all merged Biophoton_App source files from JavaScript to TypeScript (decision D2), and Build SHALL pass `tsc --noEmit` with the existing `tsconfig.json` strictness.
6. THE Unified_App SHALL NOT keep a `package.json`, `package-lock.json` or `node_modules` copy for the merged Biophoton_App code.
7. THE Unified_App SHALL install dependencies with `npm install` so that `package-lock.json` matches `package.json`.

### Requirement 3: Preserve Main_App Behaviour

**User Story:** As a Visitor, I want every page of the current site to keep working, so that existing links and bookmarks are not broken.

#### Acceptance Criteria

1. THE Unified_App SHALL serve every Legacy_Route with the same page content, title and layout as the Main_App.
2. THE Unified_App SHALL keep every redirect defined in `legacyRedirects.ts`.
3. THE Unified_App SHALL keep the Main_App features: hero carousel, sticky header, back-to-top control, scroll-to-top on navigation, page error boundary, feedback form with validation, and photo gallery.
4. WHEN the Visitor opens a path that matches no Legacy_Route and no Biophoton_Route, THE Unified_App SHALL render one `NotFoundPage`.
5. THE Unified_App SHALL pass all Main_App tests that exist before the merge, except tests that assert the exact contents of the Main_App navigation list, which SHALL be updated to the merged navigation (Requirement 5).

### Requirement 4: Routing

**User Story:** As a Visitor, I want every page from both sites reachable at a stable URL, so that I can browse and share links.

#### Acceptance Criteria

1. THE Unified_App SHALL use one router instance, created with `createBrowserRouter`, and one `RouterProvider`.
2. THE Unified_App SHALL NOT render a second `BrowserRouter` or `Routes` tree inside a page.
3. THE Unified_App SHALL serve the Biophoton_App home page at `/biophoton` (decision D4).
4. THE Unified_App SHALL serve each of the 52 Biophoton_App sub-pages at `/biophoton` followed by its original path from `header.js` (decision D3), for example `/biophoton/about/vision-and-mission` and `/biophoton/fund-research/csr`.
5. THE Unified_App SHALL redirect each Biophoton_Section root (for example `/biophoton/research`) to the first sub-page of that section, as the Biophoton_App does.
6. THE Unified_App SHALL NOT register any route path twice. A path that exists in both applications (`/about`, `/research-projects`, `/publications`, `/contact`) SHALL continue to serve the Main_App page, and the Biophoton_App equivalent SHALL be served under `/biophoton`.
7. THE Unified_App SHALL derive Biophoton_Routes from the Biophoton navigation data, so that adding a sub-page to the data adds its route without editing the router.
8. IF a Biophoton_App navigation entry names a component that does not exist, THEN THE Unified_App SHALL fail the Test_Suite instead of rendering a blank route.
9. THE Unified_App SHALL honour the Base_Path for every merged route and link.
10. THE Unified_App SHALL mount `ScrollToTop` once for all routes, including Biophoton_Routes.

### Requirement 5: Unified Navigation and Shell

**User Story:** As a Visitor, I want one header, one footer and one menu across the whole site, so that it feels like a single website.

#### Acceptance Criteria

1. THE Unified_App SHALL render all pages, Legacy_Routes and Biophoton_Routes, inside the Main_App `PageLayout` (Site_Header, main area, footer, back-to-top).
2. THE Unified_App SHALL NOT render the Biophoton_App `ApplicationTitle` app bar, the `100vh` scroll container or the Biophoton_App mobile `Drawer`; the Site_Header and its collapsed mobile menu replace them.
3. THE Navigation_Data SHALL list the 8 existing Main_App top-level menu items (with the Current Research sub-items) unchanged in label, path and order, and SHALL add one entry for the Biophoton_App content.
4. THE added entry SHALL show the 12 Biophoton_Sections as grouped sub-menus, each listing its sub-pages, and SHALL link the Biophoton home page.
5. WHEN the Visitor opens a Biophoton_Route, THE Site_Header SHALL mark the Biophoton entry as the current item.
6. THE Site_Header SHALL show the Biophoton sub-menus at viewport widths of 1024px or more as a dropdown, and below 1024px inside the collapsed menu, with keyboard access (Tab, Enter, Escape, Arrow keys).
7. THE Unified_App SHALL keep one Navigation_Data source of truth per navigation tree, and SHALL NOT duplicate a menu label or path in two data files.
8. THE Unified_App SHALL show the society contact details and related-site links from the Main_App `contact` and `relatedSites` data in the one footer.

### Requirement 6: Single Theme and Visual Consistency

**User Story:** As a Visitor, I want all pages to look like they belong to one site, so that the brand is consistent.

#### Acceptance Criteria

1. THE Unified_App SHALL define one Theme in `src/theme/theme.ts` and apply it once through `ThemeProvider` (decision D5).
2. THE Unified_App SHALL NOT contain `src/theme.js` or a second `createTheme` call from the Biophoton_App.
3. THE merged Biophoton_App components SHALL take colours, fonts, spacing and radii from the Theme, and SHALL NOT hard-code the Biophoton_App colours `#006D77` or `#E8A838` or the `Inter` font family.
4. WHERE a Biophoton_App component needs a style that the Theme does not provide (for example card radius or shadow), THE Theme SHALL gain a token or component override for it, without changing the rendered appearance of Main_App pages.
5. THE Unified_App SHALL NOT import the Biophoton_App `index.css` globally; styles from it that are still needed SHALL move into the Theme or into component `sx` styles.
6. THE merged Biophoton_App pages SHALL use the Main_App page title bar (`PageTitle`) and section title (`SectionTitle`) components for headings, so that inner pages share one heading style.
7. THE Unified_App SHALL keep one Embla carousel implementation. WHERE the Biophoton_App `EmblaCarousel` and the Main_App `HeroCarousel` share behaviour, they SHALL share code, and each existing use SHALL keep its current appearance and behaviour.

### Requirement 7: Component and Data Reconciliation

**User Story:** As a developer, I want name collisions between the two applications resolved explicitly, so that nothing is silently overwritten.

#### Acceptance Criteria

1. THE Unified_App SHALL keep the Main_App `HomePage`, `NotFoundPage` and `NewsCard` as the components for `/`, for unmatched paths and for the Main_App news list.
2. THE Biophoton_App `HomePage` and `NewsCard` SHALL be renamed `BiophotonHomePage` and `BiophotonNewsCard`. The Biophoton_App `NotFoundPage` SHALL be dropped in favour of the Main_App `NotFoundPage`.
3. THE Biophoton_App data modules `news` and `publications` SHALL be placed in `src/data/biophoton/` and SHALL NOT overwrite `src/data/news.ts` or `src/data/publications.ts`.
4. THE Unified_App SHALL list in the design document, for each of the other Biophoton_App components (`CtaButton`, `EvidenceMaturityLabel`, `PageBody`, `PageShell`, `PublicationCard`, `ResearchCard`, `ResearcherCard`, `SectionHeading`, `TabNavigation`, `BottomNavigation`, `ApplicationTitle`, `MenuBarWithRouter`), whether it is merged, replaced by a Main_App component, or removed, with the reason.
5. THE Unified_App SHALL remove Biophoton_App placeholder code that has no use: `BottomNavigation` (dummy actions), `TabNavigation` (unrendered prototype), the empty `MenuBar.jsx` if it exists, unused files `App.css`, `src/css/base.css`, `embla.css` and `sandbox.css`, and the unused default exports.
6. WHEN a merged Biophoton_App component displays text content, THE component SHALL receive it through props from a Data_Module, in line with the Main_App rule that components contain no hard-coded SSASR content.
7. THE Unified_App SHALL keep the Biophoton_App `EvidenceMaturityLabel` and its 1 to 8 scale, and the claim-control rules in the Kiro steering file, for content on the Biophoton technology pages.
8. THE Unified_App SHALL NOT contain two components with the same name in different directories, so that imports and test names stay unambiguous.

### Requirement 8: Tests, Lint and Build

**User Story:** As a developer, I want one command each for build, test and lint, so that I can verify the whole application.

#### Acceptance Criteria

1. THE Unified_App SHALL provide the scripts `start`, `build`, `test` and, if lint is adopted, `lint`, in the single `package.json`.
2. THE Test_Suite SHALL run the Main_App tests and the ported Biophoton_App tests (`components.unit`, `components.optional-props`, `layers`, `navigation`, `publicationCard.doi`, `researcherCard.orcid`, `routes.smoke`) under one Vitest configuration with one setup file.
3. THE Test_Suite SHALL include a route smoke test that renders every Biophoton_Route and every Legacy_Route and asserts that no route renders the not-found page.
4. THE Test_Suite SHALL include a test that fails when the same path is registered twice or when a navigation path has no route.
5. WHEN the Test_Suite and Build are run on the final result, THEN both SHALL pass with zero failing tests and zero TypeScript errors.
6. IF lint is adopted, THEN THE lint run SHALL report no errors on the merged source.
7. THE Unified_App SHALL keep the existing property-based tests (`fast-check`) and port the Biophoton_App property tests to the same library version.

### Requirement 9: Assets and Source Documents

**User Story:** As a content editor, I want images and source documents in predictable places, so that nothing is lost or bundled by accident.

#### Acceptance Criteria

1. THE Unified_App SHALL keep the Main_App `assets/images` folder and its `siteImages` Vite plugin.
2. THE Unified_App SHALL move the Biophoton_App images that the merged code references (`src/assets/images`, `hero.png`) into the `assets/images` folder, or into `src/assets` if they are imported by module, and SHALL update the references. Where two files have the same name, THE Unified_App SHALL keep both by renaming the Biophoton_App file with a `biophoton-` prefix.
3. THE Unified_App SHALL move the Biophoton_App `public/favicon.svg` and `public/icons.svg` only if the merged code references them.
4. THE Unified_App SHALL move the Source_Documents out of the application folder to the workspace-level `project_docs/` folder (decision D6), and SHALL NOT include them in the build output.
5. THE Unified_App SHALL NOT delete any Biophoton_App file until the project owner confirms the merge result (Requirement 10.6).

### Requirement 10: Deployment and Retirement of the Standalone Project

**User Story:** As the site operator, I want a single deployable build, so that the merged site can be released as one unit.

#### Acceptance Criteria

1. THE Unified_App SHALL move the Biophoton_App `Dockerfile`, `.dockerignore`, `nginx.conf` and `security-headers.conf` into `ssasr-main`, adjusted so that the container builds the Unified_App.
2. THE nginx configuration SHALL serve `index.html` for every path that is not a static file (single-page-app fallback), so that direct requests to a Legacy_Route or Biophoton_Route succeed.
3. THE nginx configuration SHALL keep the Biophoton_App `/healthz` endpoint and security headers.
4. THE Unified_App SHALL keep `VITE_BASE_PATH` as the only deployment base-path setting, and the nginx configuration SHALL work with the default base path `/`.
5. THE Docker image SHALL build with `npm ci` from the single `package-lock.json` and SHALL serve the `dist` output of the Unified_App.
6. WHEN the merge passes Requirement 8.5 and the project owner confirms, THEN `ssasr-biophoton` SHALL be removed or archived as a separate step. This feature SHALL NOT delete it automatically.

### Requirement 11: Kiro Configuration Consolidation

**User Story:** As a developer, I want one `.kiro` folder in the main project that holds the specs and steering from both projects, so that Kiro has the full context.

#### Acceptance Criteria

1. THE `ssasr-main/.kiro/specs/` folder SHALL contain the specs `ssasr-react-website`, `ssasr-visual-parity`, `ssasr-biophoton-website` (copied from `ssasr-biophoton/.kiro/specs/ssasr-website`) and `ssasr-unified-site` (this spec).
2. THE copied spec files SHALL keep their original content and their `.config.kiro` identifiers, so that task status is preserved.
3. THE `ssasr-main/.kiro/steering/` folder SHALL contain `biophoton-project-notes.md`, copied from `ssasr-biophoton/.kiro/steering/project-notes.md`, with a front-matter `inclusion: manual` and a note that its structural statements describe the old standalone project.
4. WHEN the merge is implemented, THE project owner or the implementing task SHALL add a steering file `project-structure.md` with the merged structure, scripts, conventions and the claim-control policy, with `inclusion` set to always.
5. THE copied `ssasr-biophoton-website` spec SHALL carry a note in its `tasks.md` that its paths refer to the former standalone project and that the unified paths are defined in `ssasr-unified-site`.
6. THE original `ssasr-biophoton/.kiro` folder SHALL stay in place until Requirement 10.6.

### Requirement 12: Content Integrity

**User Story:** As the SSASR content owner, I want no content lost or altered by the merge, so that both sites' material survives.

#### Acceptance Criteria

1. THE Unified_App SHALL include all 52 Biophoton_App sub-page components, with the content they contain at merge time.
2. THE Unified_App SHALL keep all Main_App data modules and all Biophoton_App data modules (`facilities`, `header`, `homeContent`, `news`, `publications`, `researchAreas`, `researchers`), with their exported values unchanged apart from the type annotations added by the TypeScript port and the fixes in criterion 3.
3. WHEN a Biophoton_App data or page file contains a known defect recorded in the Biophoton steering notes (for example an `export default` without `const`), THE port SHALL correct it.
4. THE Unified_App SHALL keep the people, ORCID and publication data as they are. Items the Biophoton notes mark as "verify" (for example the shared ORCID value) SHALL stay flagged for the content owner and SHALL NOT be changed by this feature.
5. THE Unified_App SHALL present the Main_App Members/Research Team data and the Biophoton_App Researchers data as separate lists unless the content owner asks for a merged people directory.

## Out of Scope

- Upgrading the dependency baseline to React 19, MUI 9, router 7, Vite 8 or Vitest 5.
- Writing new content for the Biophoton_App stub pages or redesigning page content.
- Changing the Main_App visual design beyond what Requirement 6.4 needs.
- Replacing the WordPress site at ssasr.org or changing DNS and hosting.
- Deleting the standalone `ssasr-biophoton` folder.
