# Design Document

## Overview

This design converts the SSASR WordPress website into a React single-page application (SPA) with three strictly separated layers:

1. **Data layer** — plain JS/TS modules exporting content (no JSX, no React imports).
2. **Component layer** — reusable Material UI (MUI) components that accept content exclusively through props.
3. **Page layer** — one component per route that imports data modules and composes component-layer components.

React Router (v6, `react-router-dom`) manages client-side navigation, legacy URL redirects, scroll-to-top on navigation, and a catch-all Not Found page. A single MUI `Theme`, applied via `ThemeProvider`, governs palette, typography, and breakpoints across all pages.

The application is built with Vite + React + TypeScript, chosen for fast builds, native ESM, first-class TypeScript support, and a simple static output (satisfies Requirement 9's static-bundle and npm-script needs). TypeScript is used so that missing/incorrect data fields surface as compile-time errors (Requirement 2.13).

### Technology choices and rationale

| Concern | Choice | Rationale |
|---|---|---|
| UI framework | React 18 + TypeScript | Required by Requirement 1.1; TS gives compile-time data validation (2.13) |
| Component library | Material UI (MUI) v5 | Required by Requirement 1.1 and 3.12 |
| Build tool | Vite | Fast dev server, simple static build output, native `base` config option for sub-path deploys (Req 9.4) |
| Routing | `react-router-dom` v6 | Standard SPA router; supports nested layout routes, `useLocation`, `<Navigate>` redirects |
| Carousel | MUI-based custom component (no heavy external carousel lib) using `Box`/`IconButton`/CSS transitions | Keeps bundle small; requirement is only prev/next controls and slide display (5.2, 5.3), not autoplay or swipe gestures |
| Form handling | Controlled components with local state + a small validation utility | Requirement 7 validation rules are simple (required fields, email shape) and don't need a form library; keeps the Feedback_Form's exported validation function easily unit- and property-testable (9.9) |
| Testing | Vitest + React Testing Library + fast-check | Vitest integrates natively with Vite; RTL is the MUI-recommended testing approach; fast-check provides property-based testing for 9.8–9.10 |

## Architecture

### Top-level source layout

Per Requirement 1.2, three separate top-level directories hold data, components, and pages:

```
src/
  data/           # Data_Modules (Requirement 1, 2)
    navigation.ts
    society.ts
    home.ts
    people.ts
    research.ts
    publications.ts
    labPages.ts
    gallery.ts
    videos.ts
    contact.ts
    relatedSites.ts
    news.ts
    types.ts       # shared TS types for all data shapes
  components/     # Component_Library (Requirement 3)
    SiteHeader.tsx
    SiteFooter.tsx
    PageLayout.tsx
    PageTitle.tsx
    HeroCarousel.tsx
    Quotation.tsx
    ContentSection.tsx
    DataTable.tsx
    NewsCard.tsx
    ImageGallery.tsx
    VideoPlayer.tsx
    ContactDetails.tsx
    FeedbackForm.tsx
  pages/          # Page layer (one per route)
    HomePage.tsx
    AboutPage.tsx
    MembersPage.tsx
    ResearchProjectsPage.tsx
    ResearchTeamPage.tsx
    PublicationsPage.tsx
    CurrentResearchPage.tsx
    BiophotonLabSetupPage.tsx
    PlantElectrophysiologyPage.tsx
    PolyhousePage.tsx
    GalleryPage.tsx
    ContactPage.tsx
    NotFoundPage.tsx
  theme/
    theme.ts       # single MUI Theme (Requirement 1.8)
  router/
    routes.tsx     # route table + legacy redirect table (Requirement 4)
    legacyRedirects.ts
  utils/
    validation.ts  # isValidEmail() — shared, independently testable (Requirement 9.9)
  App.tsx
  main.tsx
assets/
  images/          # static images referenced by relative path (Requirement 9.3)
```

This layout keeps data, components, and pages as siblings with no cross-layer imports except the sanctioned direction: **pages import data and components; components import neither data nor pages; data imports nothing React-related.**

### Dependency direction

```mermaid
graph LR
  Data[data/ Data_Modules] --> Pages[pages/ Page layer]
  Components[components/ Component_Library] --> Pages
  Theme[theme/theme.ts] --> App[App.tsx]
  Pages --> Router[router/routes.tsx]
  Router --> App
  App --> Main[main.tsx]
```

Components never import from `data/`; they declare TypeScript prop interfaces and receive content exclusively through props (Requirement 1.4, 1.5, 3). This is enforced by code convention and verified by component tests that pass only sample/mock props (Requirement 9.5), never real data-module imports, inside component test files.

### Application shell and routing flow

```mermaid
graph TD
  Main[main.tsx: ReactDOM.createRoot] --> App
  App[App.tsx: ThemeProvider + BrowserRouter] --> Routes[routes.tsx]
  Routes --> Layout[PageLayout: SiteHeader + Outlet + SiteFooter]
  Layout --> Home[HomePage]
  Layout --> About[AboutPage]
  Layout --> Members[MembersPage]
  Layout --> ResearchProjects[ResearchProjectsPage]
  Layout --> ResearchTeam[ResearchTeamPage]
  Layout --> Publications[PublicationsPage]
  Layout --> CurrentResearch[CurrentResearchPage]
  Layout --> Biophoton[BiophotonLabSetupPage]
  Layout --> PlantElectro[PlantElectrophysiologyPage]
  Layout --> Polyhouse[PolyhousePage]
  Layout --> Gallery[GalleryPage]
  Layout --> Contact[ContactPage]
  Routes --> Legacy[Legacy path redirects]
  Legacy -.Navigate.-> Layout
  Routes --> NotFound[NotFoundPage]
```

`PageLayout` is a nested layout route (MUI `Box` wrapping `SiteHeader`, `<Outlet />`, `SiteFooter`) so every page automatically gets the header/footer (Requirement 3.1) without each page repeating that composition.

## Components and Interfaces

### Data module conventions

Every data module exports typed, plain values from `data/types.ts` shapes. Example shape declarations (illustrative, not exhaustive):

```ts
// data/types.ts
export interface NavItem { label: string; path: string; }

export interface HeroSlide { imageSrc: string; alt: string; caption?: string; headline?: string; }

export interface Quote { text: string; attribution: string; }

export interface PersonRecord { name: string; designation: string; institution?: string; }

export interface GalleryItem { src: string; caption: string; alt: string; }

export interface VideoEntry { title: string; src: string; }

export interface PublicationEntry { title: string; authors?: string[]; link?: string; type: "patent" | "paper"; }

export interface NewsEntry { title: string; excerpt: string; link?: string; date?: string; }

export interface ContactPerson { role: "chairman" | "secretary"; name: string; email?: string; phone?: string; }

export interface RelatedSite { label: string; url: string; }
```

Each data module (e.g. `data/people.ts`) exports grouped arrays, e.g. `export const societyMembers: PersonRecord[] = [...]`, `export const patrons: PersonRecord[] = [...]`. Requirement 2.13 (missing-field detection) is satisfied because every array is typed as `PersonRecord[]` etc.; omitting a required field is a TypeScript compile error. Pages that read optional-at-runtime values (e.g. a malformed JSON import in the future) additionally guard with a console error as a defensive fallback, satisfying the "or a console error at run time" clause.

### Component_Library — props contracts

Each component receives all content via props and contains no SSASR text:

- **`SiteHeader`** — `{ navItems: NavItem[]; currentPath: string }`. Renders horizontal MUI `AppBar`/`Tabs` or `Button` list on desktop; on `Mobile_Viewport` (MUI `useMediaQuery(theme.breakpoints.down('sm'))`, i.e. < 600px) renders a menu `IconButton` opening a MUI `Drawer` listing `navItems` (Requirement 8.1). Highlights the item whose `path` equals `currentPath` (Requirement 4.4) using MUI `selected`/`aria-current="page"` styling. Items are native `Link`/`ListItemButton` elements, keyboard-reachable by default (Requirement 8.5).
- **`SiteFooter`** — `{ contact: ContactInfo; relatedSites: RelatedSite[] }`. Renders address/phone/email and related-site links as `<a target="_blank" rel="noopener noreferrer">` (Requirement 4.9).
- **`PageLayout`** — `{ navItems: NavItem[] }`, renders `SiteHeader`, `<Outlet />` (the matched page), and `SiteFooter`; reads `currentPath` internally via `useLocation()`.
- **`PageTitle`** — `{ title: string; breadcrumbs: { label: string; path?: string }[] }`. Renders an MUI `Typography variant="h1"` and an MUI `Breadcrumbs` showing Home → current page (Requirement 3.2).
- **`HeroCarousel`** — `{ slides: HeroSlide[] }`. Internal `useState<number>` for the active index; prev/next `IconButton`s wrap the index (Requirement 5.2, 5.3). Renders nothing but does not error when `slides` is `[]` (Requirement 3.13).
- **`Quotation`** — `{ text: string; attribution: string }`. Simple `Typography` pair.
- **`ContentSection`** — `{ heading?: string; paragraphs: string[] }`. Renders heading plus one `Typography` per paragraph; renders with zero paragraphs without error.
- **`DataTable`** — `{ columns: string[]; rows: string[][] }`. Thin wrapper over MUI `Table`/`TableHead`/`TableBody`; used for `PersonRecord[]` by mapping records to row arrays in the page. Empty `rows` renders a header-only table.
- **`NewsCard`** — `{ title: string; excerpt: string; link?: string }`. MUI `Card` with `CardContent` and an optional `CardActions` link.
- **`ImageGallery`** — `{ items: GalleryItem[]; onItemSelect?: (item: GalleryItem) => void }`. MUI `ImageList` with responsive `cols` driven by `useMediaQuery` breakpoints: 1 column below 600px, ≥3 columns at ≥900px (Requirement 8.3). Calling code (GalleryPage) owns the lightbox state; `ImageGallery` only reports selection via the callback, keeping the component itself free of page-specific modal logic. Renders an empty `ImageList` without error when `items` is `[]` (Requirement 3.13, 9.10).
- **`VideoPlayer`** — `{ src: string; title: string }`. Wraps an HTML `<video controls>` (or `<iframe>` for externally hosted video) inside MUI `Box`.
- **`ContactDetails`** — `{ address: string; phone: string; email: string }`.
- **`FeedbackForm`** — `{ onSubmit: (values: FeedbackValues) => Promise<void> }`. See **Feedback form behavior** below.

### Feedback form behavior

`FeedbackForm` owns local state for `name`, `email`, `subject`, `message`, per-field error strings, and a submission status (`idle | submitting | success | error`).

- On submit: validates `name`, `email`, `message` as non-empty (Requirement 7.2, 7.3) and `email` against `isValidEmail` from `utils/validation.ts` (Requirement 7.4).
- If validation fails: sets per-field error messages, does not call `onSubmit` (Requirement 7.3, 7.4).
- If validation passes: calls `onSubmit({ name, email, subject, message })` (Requirement 7.5).
  - On resolve: shows a confirmation `Alert`/`Snackbar` and clears all fields (Requirement 7.6).
  - On reject: shows an error `Alert` and preserves entered values (Requirement 7.7).

`isValidEmail` is exported standalone from `utils/validation.ts` so it can be unit- and property-tested independently of the form component (Requirement 9.9).

### Pages

Each page imports its data modules and composes components; no page contains literal content strings beyond structural labels already captured in data (e.g., breadcrumb "Home" label may live in the `PageTitle` default or in `data/navigation.ts`).

| Page | Route | Data modules used | Components composed |
|---|---|---|---|
| HomePage | `/` | `home.ts`, `news.ts`, `gallery.ts` (teaser subset), `videos.ts` (teaser) | HeroCarousel, ContentSection, Quotation, NewsCard (list), ImageGallery/teaser link, VideoPlayer/teaser link |
| AboutPage | `/about` | `society.ts` | PageTitle, ContentSection |
| MembersPage | `/members` | `people.ts` (members, patrons) | PageTitle, DataTable ×2 |
| ResearchProjectsPage | `/research-projects` | `research.ts` | PageTitle, ContentSection |
| ResearchTeamPage | `/research-team` | `people.ts` (team, advisors) | PageTitle, DataTable ×2 |
| PublicationsPage | `/publications` | `publications.ts` | PageTitle, ContentSection or list of entries with links |
| CurrentResearchPage | `/current-research` | `research.ts` | PageTitle, ContentSection |
| BiophotonLabSetupPage | `/biophoton-lab-setup` | `labPages.ts` | PageTitle, ContentSection, ImageGallery |
| PlantElectrophysiologyPage | `/plant-electrophysiology` | `labPages.ts` | PageTitle, ContentSection, ImageGallery |
| PolyhousePage | `/polyhouse` | `labPages.ts` | PageTitle, ContentSection, ImageGallery |
| GalleryPage | `/gallery` | `gallery.ts`, `videos.ts` | PageTitle, ImageGallery (+ owns lightbox dialog state), VideoPlayer (list) |
| ContactPage | `/contact` | `contact.ts` | PageTitle, ContactDetails, FeedbackForm |
| NotFoundPage | `*` | `navigation.ts` (for the home link) | PageTitle, link to Home |

The **Gallery lightbox** (Requirement 6.11, 6.12) is implemented in `GalleryPage` using an MUI `Dialog` that opens with the selected `GalleryItem`'s full-size image and caption when `ImageGallery`'s `onItemSelect` fires, and closes back to the grid on dialog close — keeping this page-specific interaction out of the reusable `ImageGallery` component.

### Router design

`router/routes.tsx` defines the route table using `react-router-dom` v6 `createBrowserRouter` (or `<Routes>` inside `App.tsx`, equivalently):

```tsx
const router = createBrowserRouter([
  {
    path: "/",
    element: <PageLayout navItems={navigationData} />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "about", element: <AboutPage /> },
      { path: "members", element: <MembersPage /> },
      { path: "research-projects", element: <ResearchProjectsPage /> },
      { path: "research-team", element: <ResearchTeamPage /> },
      { path: "publications", element: <PublicationsPage /> },
      { path: "current-research", element: <CurrentResearchPage /> },
      { path: "biophoton-lab-setup", element: <BiophotonLabSetupPage /> },
      { path: "plant-electrophysiology", element: <PlantElectrophysiologyPage /> },
      { path: "polyhouse", element: <PolyhousePage /> },
      { path: "gallery", element: <GalleryPage /> },
      { path: "contact", element: <ContactPage /> },
      // legacy redirects, see below
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
```

**Navigation_Data** (`data/navigation.ts`) is the single source of truth for `{ label, path }` pairs shown in `SiteHeader`; its `path` values match the route table above exactly, and a dedicated test (Requirement 9.7) asserts this.

**Legacy redirects** (`router/legacyRedirects.ts`) map each old WordPress path to its new route, rendered as `<Navigate to={newPath} replace />` child routes:

| Legacy path | New route |
|---|---|
| `/about-ssasr/` | `/about` |
| `/ssasr-team/` | `/members` |
| `/research-projects/` | `/research-projects` |
| `/tts-research-team/` | `/research-team` |
| `/publications/` | `/publications` |
| `/current-research/` | `/current-research` |
| `/biophoton-research-and-bpe-lab-setup/` | `/biophoton-lab-setup` |
| `/plant-electrophysiological-experiments/` | `/plant-electrophysiology` |
| `/polyhouse-construction/` | `/polyhouse` |
| `/photo-gallery/photomultiplier/` | `/gallery` |
| `/contact/` | `/contact` |
| (menu item with no identifiable target page) | `/current-research` |

The last row satisfies Requirement 4.10: the menu item whose original target page was not found resolves to the Current Research Page.

A `ScrollToTop` helper (a component with no visual output that calls `window.scrollTo(0, 0)` inside a `useEffect` keyed on `useLocation().pathname`) is mounted once near the router root to satisfy Requirement 4.6.

### Theme

`theme/theme.ts` exports one `createTheme({...})` result consumed by a single `ThemeProvider` wrapping the router in `App.tsx` (Requirement 1.8). Palette colors are chosen and checked to maintain a minimum 4.5:1 contrast ratio for text/background pairs (Requirement 8.6), verified with a contrast-checking utility (e.g. WebAIM contrast checker) during theme authoring; breakpoints use MUI defaults (`xs:0, sm:600, md:900, lg:1200, xl:1536`), aligning the `Mobile_Viewport` (<600px) and the ≥900px gallery breakpoint directly with MUI's `sm`/`md` tokens.

## Data Models

The data layer is organized by content domain, each file exporting typed constants from the shapes in `data/types.ts`:

- **`navigation.ts`**: `navigationData: NavItem[]` — one entry per menu item (Requirement 2.3), paths matching the router table.
- **`society.ts`**: `societyInfo: { name: string; regNumber: string; regDate: string; aboutParagraphs: string[]; motivation: string }` (Requirement 2.1).
- **`home.ts`**: `welcomeText: string; heroSlides: HeroSlide[]; quotes: Quote[]` (Requirement 2.2).
- **`people.ts`**: `societyMembers, patrons, researchTeam, advisors: PersonRecord[]` (Requirement 2.4).
- **`research.ts`**: `researchProjects: { title: string; description: string }[]; currentResearchAreas: string[]; studiedSpecies: string[]; facilities: { title: string; description: string }[]` (Requirement 2.5).
- **`publications.ts`**: `publications: PublicationEntry[]` including the patent (`US 10,902,840 B2`) and the 2020 *Biology* journal paper (Requirement 2.6).
- **`labPages.ts`**: `biophotonLab: { visits: { location: string; date: string; purpose: string; photos: GalleryItem[] }[] }; plantElectrophysiology: { paragraphs: string[]; photo: GalleryItem }; polyhouse: { paragraphs: string[]; photo: GalleryItem }` (Requirement 2.7).
- **`gallery.ts`**: `galleryItems: GalleryItem[]` (Requirement 2.8).
- **`videos.ts`**: `videos: VideoEntry[]` including the lab tour video URL (Requirement 2.9).
- **`contact.ts`**: `contactInfo: { address: string; phone: string; email: string }; contactPeople: ContactPerson[]` for chairman/secretary (Requirement 2.10).
- **`relatedSites.ts`**: `relatedSites: RelatedSite[]` (Requirement 2.11).
- **`news.ts`**: `newsEntries: NewsEntry[]` (Requirement 2.12).

All image `src` values are relative paths into `assets/images/` (Requirement 9.3). The lab tour video's `src` is the full external URL given in the requirements (`https://ssasr.org/wp-content/uploads/videos/Final-Lab%20Tour%20with%20Audio.mp4`), since the requirement specifies that exact address rather than a local copy.

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

The properties below were derived from the acceptance-criteria prework analysis, after a reflection pass that merged redundant properties (next/prev carousel controls into one round-trip property; gallery open/close into one round-trip property) and dropped a property (menu-items-from-Navigation_Data) that is subsumed by the navigation round-trip property.

### Property 1: Current route is marked selected in the header

For any array of `NavItem`s and any `currentPath` equal to one of those items' `path` values, rendering `SiteHeader` with that `currentPath` marks exactly the matching menu item as selected/current, and no other item.

**Validates: Requirements 4.4**

### Property 2: Unmatched paths render the Not Found page

For any path string that does not equal any route defined in the route table, navigating to that path renders `NotFoundPage`, and that page contains a link whose destination is the Home route (`/`).

**Validates: Requirements 4.5**

### Property 3: Related-site links are safe external links

For any array of `RelatedSite` entries, `SiteFooter` renders one link per entry whose `href` equals the entry's `url`, whose `target` is `_blank`, and whose `rel` is `noopener noreferrer`.

**Validates: Requirements 4.9**

### Property 4: Carousel navigation is a circular round trip

For any non-empty array of `HeroSlide`s and any valid starting index, clicking "next" moves the active slide index forward by one position (wrapping to `0` after the last slide), clicking "previous" moves it back by one position (wrapping to the last index from `0`), and clicking "next" followed immediately by "previous" returns the active index to its original value.

**Validates: Requirements 5.2, 5.3**

### Property 5: Gallery lightbox open/close is a round trip

For any non-empty array of `GalleryItem`s and any item within it, selecting that item opens a view displaying that item's own image and caption, and closing that view returns the gallery to displaying the original, unmodified array of items.

**Validates: Requirements 6.11, 6.12**

### Property 6: Blank required fields are rejected

For any combination of `name`, `email`, and `message` values where at least one of the three is blank (empty or whitespace-only), and any value for the remaining fields, submitting `FeedbackForm` displays an error message next to each blank required field and does not call `onSubmit`.

**Validates: Requirements 7.3**

### Property 7: Invalid email values are rejected

For any string that is not a syntactically valid email address, and any valid `name` and `message` values, submitting `FeedbackForm` with that string as `email` displays an invalid-email message next to the email field and does not call `onSubmit`.

**Validates: Requirements 7.4**

### Property 8: Valid submissions call the handler with the entered values

For any valid `name`, `email`, `subject`, and `message` values, submitting `FeedbackForm` calls the `onSubmit` prop exactly once with an object equal to `{ name, email, subject, message }`.

**Validates: Requirements 7.5**

### Property 9: Successful submission clears the form

For any valid `name`, `email`, `subject`, and `message` values and an `onSubmit` handler that resolves, after submission all four fields are empty and a confirmation message is displayed.

**Validates: Requirements 7.6**

### Property 10: Failed submission preserves entered values

For any valid `name`, `email`, `subject`, and `message` values and an `onSubmit` handler that rejects, after submission all four fields still contain their originally entered values and an error message is displayed.

**Validates: Requirements 7.7**

### Property 11: Every rendered image carries its data-module alt text

For any array of items that each include a non-empty `alt` field (`GalleryItem`s or `HeroSlide`s), every `<img>` element rendered from that array has an `alt` attribute equal to the corresponding entry's `alt` value, and that attribute is never empty.

**Validates: Requirements 8.4**

### Property 12: Navigation round trip

For any array of `NavItem`s rendered by `SiteHeader` inside a router whose routes match those paths, selecting the menu item for a given entry results in the page registered for that entry's `path` being displayed.

**Validates: Requirements 9.8**

### Property 13: Email validation matches the local-part@domain-with-dot shape

For any string, `isValidEmail` returns `true` if and only if the string consists of a non-empty local part, followed by `@`, followed by a domain part that contains at least one `.` with non-empty text on both sides of that `.`.

**Validates: Requirements 9.9**

### Property 14: Gallery renders exactly as many images as items given

For any array of `GalleryItem`s, including the empty array, `ImageGallery` renders exactly as many image elements as the array's length.

**Validates: Requirements 9.10, 3.13**

## Error Handling

| Condition | Handling |
|---|---|
| Missing/incomplete required field in a data module (Req 2.13) | TypeScript interfaces in `data/types.ts` make omission a compile-time error for statically-authored modules. As a defensive runtime fallback (e.g. a field present but empty where content is expected), components log a `console.error` with the component name and missing field instead of throwing, and render without that optional visual (e.g. skip a missing caption) so one bad entry doesn't crash the page. |
| Empty array passed to a list-rendering component (`ImageGallery`, `ContentSection`, `DataTable`, `HeroCarousel`) | Each such component explicitly handles the zero-length case, rendering its container with no child items rather than throwing or rendering a placeholder error (Requirement 3.13). |
| Feedback form validation failure (blank required field or invalid email) | Handled entirely client-side before `onSubmit` is invoked: per-field `error` state is set and displayed via MUI `TextField`'s `error`/`helperText` props; `onSubmit` is never called (Requirements 7.3, 7.4). |
| Feedback form submission handler rejection | `FeedbackForm` catches the rejection from the `onSubmit` promise, sets status to `error`, shows an MUI `Alert severity="error"`, and leaves field values untouched so the visitor can retry without re-typing (Requirement 7.7). |
| Unknown/unmatched route | The router's catch-all `*` route renders `NotFoundPage` with a link back to `/` (Requirement 4.5). No error is thrown; this is a normal, defined route outcome. |
| Legacy WordPress path requested | Matched against the `legacyRedirects` table and rendered as `<Navigate to={newPath} replace />`; if a legacy path is not in the table, it falls through to the catch-all Not Found route rather than erroring. |
| Image fails to load (broken asset path) | Native browser `alt` text fallback display is relied upon (already guaranteed non-empty by Requirement 8.4); no custom error boundary is required for this case since it degrades gracefully in the browser. |
| Unexpected rendering exception in a page or component | A top-level React error boundary wraps `<Outlet />` inside `PageLayout` so an exception in one page does not blank the entire application (header/footer remain visible with a fallback message), limiting blast radius without masking the underlying bug during development (errors are still logged to the console). |

## Testing Strategy

**Unit and integration tests** (Vitest + React Testing Library):
- One render test per `Component_Library` component using representative sample props, including at least one empty-list case where applicable (Requirement 9.5).
- One render test per Page, mounted through the router, asserting the page's heading text is present (Requirement 9.6).
- A table-driven test asserting every `Navigation_Data` entry's `path` matches a path defined in the route table (Requirement 9.7).
- A table-driven test asserting each of the 12 routes renders its expected page both via direct URL load and via in-app navigation (Requirements 4.1, 4.7).
- A table-driven test asserting each legacy WordPress path redirects to its mapped new route, including the undiscoverable-menu-item case resolving to `/current-research` (Requirements 4.8, 4.10).
- Example tests for `FeedbackForm`'s static structure (all four fields present; name/email/message marked required) (Requirements 7.1, 7.2).
- Example tests for responsive header behavior at a mobile width (drawer button, drawer closes and navigates on selection) and at a desktop width (horizontal menu) (Requirements 8.1, 8.2, 8.3).
- A keyboard-navigation test tabbing through `SiteHeader` menu items and activating one with Enter (Requirement 8.5).
- A theme test computing the contrast ratio for each defined text/background color pair and asserting each is at least 4.5:1 (Requirement 8.6).
- An example test for the runtime console-error fallback when a data entry is missing an expected field (Requirement 2.13).

**Property-based tests** (fast-check, run inside Vitest, minimum 100 iterations per property, each tagged with a comment in the format `Feature: ssasr-react-website, Property {number}: {property_text}`):

1. Property 1 — Current route is marked selected in the header
2. Property 2 — Unmatched paths render the Not Found page
3. Property 3 — Related-site links are safe external links
4. Property 4 — Carousel navigation is a circular round trip
5. Property 5 — Gallery lightbox open/close is a round trip
6. Property 6 — Blank required fields are rejected
7. Property 7 — Invalid email values are rejected
8. Property 8 — Valid submissions call the handler with the entered values
9. Property 9 — Successful submission clears the form
10. Property 10 — Failed submission preserves entered values
11. Property 11 — Every rendered image carries its data-module alt text
12. Property 12 — Navigation round trip
13. Property 13 — Email validation matches the local-part@domain-with-dot shape
14. Property 14 — Gallery renders exactly as many images as items given

Each property above is implemented as exactly one property-based test. Generators are built with fast-check's `fc.record`, `fc.array`, `fc.string`, and `fc.emailAddress`/custom string generators (for Property 7's invalid-email case, `fc.string()` filtered to exclude the valid shape, plus targeted mutations of valid addresses). `isValidEmail` (Property 13) and the carousel index math (Property 4) are pure functions, extracted and tested directly without rendering, keeping those property tests fast; UI-facing properties (1, 2, 3, 5, 6, 8, 9, 10, 11, 12, 14) render components with React Testing Library and assert on the resulting DOM.

Unit tests are deliberately kept narrow (structural facts, fixed finite tables, specific interaction scripts) since the property tests already provide broad input coverage for the behaviors that vary meaningfully with input, per the dual testing approach.
