# Implementation Plan: SSASR Content Cards

## Overview

Put cards around the body content of every page and make cards stand out from the page with a resting treatment and a hover effect. Work goes in this order: the theme and tokens (page tone, two `customShadows` entries, border, hover rules, `interactive` variant), one reusable `ContentCard` component, small changes to shared components, then the page edits grouped by area (these can run in parallel), a render-level coverage test, and the layout and browser verification. The design is in `design.md` and the requirements in `requirements.md` in this folder. Implementation language is TypeScript (React 18, MUI v5.18, Vitest). The work builds on `.kiro/specs/ssasr-smooth-layout` and `.kiro/specs/ssasr-viewport-layout` and must keep their Stage, budgets, and `layout:check` passing.

This is the task list only. Starting a task is the user's choice; nothing here has been implemented.

Out of scope: `src/components/SiteHeader.tsx` (do not edit it; `git diff` for it must stay empty), the left navigation, and any theme entry for `MuiDrawer`, `MuiAppBar`, `MuiToolbar`, `MuiList`, `MuiListItemButton`, `MuiListItemIcon`, `MuiListItemText`, or `MuiMenuItem`. The footer, the title bar, and the hero carousel are not wrapped in cards.

Conventions for every task:

- Run `npx tsc --noEmit` and `npm test` (not `npm test -- --run`) at the end of each numbered group. Do not start the next group while either fails. Measure with `npm run build` followed by `npm run layout:check` (it starts `vite preview` itself and needs Chrome).
- Apply styling in this order: theme (`src/theme/theme.ts`, `src/theme/templateTokens.ts`), then component props, then `sx`. Write a custom style only where MUI has none, and only the ones listed in the design's Custom Style Exceptions table.
- Read colors, radii, shadows, and spacing from `theme.palette`, `theme.shape`, `theme.customShadows`, `theme.spacing`, `CARD_RADIUS_FACTOR`, and `SPACING`. Add no hex or `rgb()`/`rgba()` literal and no `fontFamily` other than `inherit` to `src/components` or `src/pages`; the only new literals are in `src/theme/templateTokens.ts`. Add no CSS file, no new UI library, and no new dependency.
- Edit source files with proper editing tools, one file at a time. Do not use bulk regex replaces across source files.
- Content, routes, redirects, text, data, heading text, level and order, `aria-*` attributes, `alt` text, `data-testid` values, focus outlines, and 44px tap targets below `md` do not change. Adding `data-content-card` and `data-card-exempt` attributes is allowed.
- Existing tests that fail only because of an intended change are updated in place to assert the new value. Tests are never deleted to make the suite pass. List each edited test for the commit message and the design's Final measurements table.
- Layout numbers (1920, 1080, 140, 100, 120, 2160) are read from `LAYOUT` in `src/layout/tokens.ts`; do not repeat them.
- When a page gets taller than its budget, apply the order in the design's Error Handling section: tighten spacing (`dense`, `SPACING.card.compactGap`, smaller section margins), then reclassify in `scripts/layout-inventory.json` with a recorded reason (an `exception` for `/biophoton`). Never remove content.
- Stop any `vite preview` or dev server you start, and delete temporary files (scripts, screenshots, JSON reports other than the existing `layout-report.json`) before finishing a task.
- Do not modify other specs under `.kiro/specs`, except the `ssasr-viewport-layout` inventory row of a page reclassified in task 7.2.

Rough effort per group (one engineer or agent, including tests): group 1 about 1.5 h; group 2 about 2 h; group 4 about 10 h in total (4.1 1 h, 4.2 2.5 h, 4.3 1.5 h, 4.4 1.5 h, 4.5 2 h, 4.6 2 h; these run in parallel); group 5 about 1.5 h; group 7 about 2 h (more if many Compact pages go over budget); group 8 about 1.5 h.

## Tasks

- [x] 1. Theme and tokens (about 1.5 h)
  - [x] 1.1 Update the template tokens
    - In `src/theme/templateTokens.ts`, change `templateColors.page` to `#F1F3F8`
    - Add `customShadows[1]` (`0px 1px 2px 0px #0302290f, 0px 4px 14px 0px #0302290d`) and `customShadows[2]` (`0px 2px 4px 0px #03022914, 0px 12px 28px 0px #03022920`); keep `customShadows[0]` exactly as it is
    - _Requirements: 3.1, 3.4, 3.5, 4.3_
  - [x] 1.2 Update the theme card styles
    - In `src/theme/theme.ts`, add one shared `cardSurface(theme)` function (background `background.paper`, Card_Radius, 1px `divider` border, `customShadows[1]`, the transition inside `@media (hover: hover) and (prefers-reduced-motion: no-preference)` with `theme.transitions.create(['box-shadow', 'transform'], { duration: 200, easing: 'ease' })`, hover shadow `customShadows[2]` inside `@media (hover: hover)`, `:focus-within` shadow `customShadows[2]`, and the `@media (prefers-reduced-motion: reduce)` block with `transition: 'none'` and `transform: 'none'`, also on `&:hover`)
    - Use it for `MuiCard` `styleOverrides.root` (keep `defaultProps.elevation` 0) and for the `MuiPaper` `outlined` variant (replacing `border: none` and `boxShadow: none`); keep `rounded`, the `.MuiMenu-paper` shadow, `MuiCardContent`, and the `MuiTableCell` head rule
    - Add the `MuiCard` `interactive` variant (`cursor: 'pointer'`, `translateY(-2px)` on hover only inside `(hover: hover) and (prefers-reduced-motion: no-preference)`) and the `declare module '@mui/material/Paper'` augmentation `PaperPropsVariantOverrides { interactive: true }`
    - Do not add a rule that sets `outline`; add no entry for the out-of-scope chrome components
    - If `variant="interactive"` fails to type-check on `Card`, use the `data-interactive` attribute fallback from the design's Error Handling table and record it in the design's Final measurements table
    - _Requirements: 3.2, 3.3, 3.6, 3.8, 4.1, 4.2, 4.4, 4.5, 5.1, 5.2, 5.3, 5.5, 10.3, 11.1_
  - [x] 1.3 Theme and token tests
    - Extend `src/theme/theme.test.ts` as listed in the design's Testing Strategy: new page tone; `customShadows` values at 0, 1, and 2; `MuiCard` root output (border, shadow, radius, hover and focus-within rules, transition inside the combined media query with 200ms and `ease`, the reduced-motion block); the `interactive` variant (lift only inside the no-preference query); the `MuiPaper` outlined variant equal to the card surface; no `outline` rule; no entries for the out-of-scope chrome components; unchanged breakpoints
    - Add contrast assertions: `text.primary` and `text.secondary` on `background.paper` and on `background.default` at least 4.5:1; paper against page tone at least 1.1:1; compute and print the `divider` border over page tone against the page tone and against white, and copy the measured numbers into the design's Contrast measurements table
    - Update in place the assertions that intentionally change: the page tone `#FAFAFB`, `border: none`, `boxShadow: none` of the `MuiCard` and outlined variants, and any `templateColors.page` check
    - _Requirements: 3.1, 3.3, 3.4, 3.7, 4.1, 4.2, 4.3, 4.4, 5.1, 5.2, 6.1, 6.2, 6.4, 10.3, 12.1, 12.2, 12.6_

- [x] 2. Shared components (about 2 h)
  - [x] 2.1 Create the `ContentCard` component
    - Create `src/components/ContentCard.tsx` as described in the design's ContentCard section: MUI `Card` and `CardContent`, props `interactive`, `dense`, `component`, `id`, `aria-labelledby`, `aria-label`, `data-testid`, `WithSx` merged through `mergeSx`, `data-content-card=""`, sibling spacing `'&:not(:last-child)': { mb: gap }`, and first and last child margin trimming
    - Padding and gap read from `SPACING.card` (`padding`/`gap`, or `compactPadding`/`compactGap` when `dense`); no `borderRadius`, `boxShadow`, `border`, `backgroundColor`, or `transition` in the component
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.9, 6.7, 11.3_
  - [x] 2.2 `DataTable` `framed` prop and `ResearchCard` interactive variant
    - `src/components/DataTable.tsx`: add `framed?: boolean` (default true); when false render `TableContainer` as a plain `div` without a Card surface and without the `my: 2` margin; keep columns, rows, `sx` pass-through, and the head and body cell styles
    - `src/components/biophoton/ResearchCard.tsx`: use `variant={onClick ? 'interactive' : 'elevation'}` and remove the now-redundant `cursor` style; keep the `onClick`, the "Learn more" button, the image, and the text
    - _Requirements: 2.8, 4.2, 4.6, 5.6_
  - [x] 2.3 Exempt markers on page chrome
    - Add `data-card-exempt` with a reason to the root element of `PageTitle` ("title bar"), `HeroCarousel` ("hero carousel"), and `biophoton/EmblaCarousel` ("carousel"); no other change, keep every existing attribute and `data-testid`
    - _Requirements: 1.5, 12.4, 12.5_
  - [x] 2.4 Component tests
    - Create `src/components/ContentCard.test.tsx` as listed in the design's Testing Strategy (root is `MuiCard-root` with `data-content-card`; `component="section"`; forwarded `aria-labelledby`, `id`, `data-testid`; `sx` merged; `interactive`; `dense` padding; margin trimming rules)
    - Extend `src/components/DataTable.test.tsx` for `framed` true and false; extend the BioPhoton card test for `ResearchCard` interactive and non-interactive; update in place any component test that asserted the old card surface (`NewsCard.test.tsx`, `sx.passthrough.test.tsx`, `LayoutComponents.test.tsx`)
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.8, 4.6, 12.3, 12.6_

- [x] 3. Checkpoint - Theme and shared components
  - Ensure all tests pass, ask the user if questions arise. Run `npx tsc --noEmit` and `npm test`.

- [x] 4. Pages (about 10 h; sub-tasks 4.1 to 4.6 touch different files and can run in parallel)
  - [x] 4.1 Main-site Home page (`src/pages/HomePage.tsx`)
    - Welcome text, button, and image grid in one `ContentCard`; each `Quotation` in its own `ContentCard`; the "News and Events" heading on Page_Tone with `data-card-exempt`, then the `NewsCard` list with the `li` double-border separators removed and `gap: SPACING.card.gap`; Photo Gallery (heading, gallery, button) and Videos (heading, player, button) each in one `ContentCard`; the research-links band marked `data-card-exempt` with one `ContentCard` per link tile; keep the `h1`, the hero, every heading, button, link, and `data-testid` (`news-item`, `research-links`)
    - Keep Grid spacing at `SPACING.card.gap`; use `dense` only if measurement requires it (task 7)
    - _Requirements: 1.1, 1.4, 1.6, 1.7, 1.8, 7.1, 7.7, 10.1, 10.6_
  - [x] 4.2 Main-site content pages (`src/pages/*.tsx` other than `HomePage`)
    - Files: `AboutPage`, `MembersPage`, `ResearchProjectsPage`, `ResearchTeamPage`, `PublicationsPage`, `CurrentResearchPage`, `BiophotonLabSetupPage`, `PlantElectrophysiologyPage`, `PolyhousePage`, `GalleryPage`, `ContactPage`, `NotFoundPage`
    - Follow the "Card plan by page" table in the design: heading-only section plus `DataTable framed={false}` in one card on `/members` and `/research-team`; one card per person and for the Feedback form on `/contact`; Photos and Videos groups each in one card on `/gallery` (keep the section `aria-labelledby` and heading ids; leave the lightbox Dialog alone); a single block as the card on `/research-projects`, `/plant-electrophysiology`, `/polyhouse`, and not found
    - Use `dense` and `SPACING.card.compactGap` on `/research-team` from the start (4px spare); keep `ContentSection` `sx` margin overrides only where needed
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.7, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 9.4, 10.1_
  - [x] 4.3 BioPhoton Home page (`src/pages/biophoton/BiophotonHomePage.tsx`)
    - Hero band, carousel, and contact strip marked `data-card-exempt`; About SSASR (heading and statement) in one card; Research Pillars heading exempt above the `ResearchCard` grid; Technology Pipeline (heading, stepper, disclaimer) in one card; Featured Research and Facilities keep their existing `Card`s with their headings exempt; the funding band marked `data-card-exempt` with the heading, copy, note, and CTA buttons in one card and the tier `Card variant="outlined"` items kept as cards
    - `/biophoton` has 1px spare at 2159px: use `dense` on the new cards and tighten `sectionSx` and `headingSx` as needed; do not hide or remove content; keep the copyright gating, CTAs, and the `xl` grid placement
    - _Requirements: 1.1, 1.4, 1.6, 1.8, 8.1, 8.4, 8.6, 9.4, 9.6, 10.1_
  - [x] 4.4 BioPhoton pages: about, researchers, publications
    - Files in `src/pages/biophoton`: `AboutSSASR*` (6), `Researchers*` (3), `Publications*` (5)
    - Single blocks of text in `PageShell` become one card; existing `Paper variant="outlined"`, `ResearcherCard`, and `PublicationCard` stay as the cards and are not wrapped; headings above card lists get `data-card-exempt`; `AboutSSASRHistory` stepper in one card
    - _Requirements: 1.1, 1.2, 1.4, 1.8, 8.1, 8.2, 8.3, 8.4, 8.5, 10.1_
  - [x] 4.5 BioPhoton pages: research, technology, facilities, translation
    - Files in `src/pages/biophoton`: `ResearchAreas`, `ResearchProjects`, `ResearchTranslationalResearch`, `FeaturedResearch`, `Technology*` (5), `Facilit*` (5, including `FacilityUPE`), `Translation*` (4)
    - Same rules as 4.4: keep the existing `Paper`, `Card`, and `ResearchCard` surfaces as the cards; wrap only the remaining blocks; keep `EvidenceMaturityLabel` colors and image copyright gating
    - _Requirements: 1.1, 1.2, 1.4, 1.8, 8.1, 8.2, 8.3, 8.4, 8.5, 10.1_
  - [x] 4.6 BioPhoton pages: collaborate, fund research, news and events, impact, contact
    - Files in `src/pages/biophoton`: `Collaborate*` (5), `FundResearch*` (5), `NewsAndEvents*` (4), `Impact*` (3), `Contact*` (3)
    - Same rules as 4.4; `ContactGeneralContact` form block in one card; `BiophotonNewsCard` lists keep their cards with the heading exempt; keep `SPACING.card.gap` for grids
    - _Requirements: 1.1, 1.2, 1.4, 1.8, 8.1, 8.2, 8.3, 8.4, 8.5, 10.1_
  - [x] 4.7 Update page tests
    - Update in place `pageHeadings.test.tsx`, `GalleryPage.property.test.tsx`, and any Home or BioPhoton page test that asserts changed structure (for example the `li` borders or a root element); keep every heading and `data-testid` assertion
    - _Requirements: 7.7, 10.1, 10.6, 12.6_

- [x] 5. Coverage test (about 1.5 h)
  - [x] 5.1 Render-level test that every content block is in a card
    - Create `src/__tests__/contentCards.coverage.test.tsx` as specified in the design's Testing Strategy: read the route list from `scripts/layout-inventory.json` plus a not-found path; render each with `createMemoryRouter(routes)` inside `ThemeProvider`; for each Content_Block selector match inside `main`, require an ancestor `[data-content-card]`, `.MuiCard-root`, `.MuiPaper-outlined`, or a non-empty `data-card-exempt` on the element or an ancestor
    - Fail with a message listing route, tag, and the first words of the text; fail on a card nested inside a card; fail on an empty `data-card-exempt` value
    - Run it first against unfinished pages to confirm it reports gaps, then against all finished pages; fix pages (not the test) until it passes; keep the exemption list in the test limited to what the design allows
    - _Requirements: 1.1, 1.4, 1.5, 1.6, 1.8, 12.4, 12.5_

- [x] 6. Checkpoint - Pages and coverage
  - Ensure all tests pass, ask the user if questions arise. Run `npx tsc --noEmit` and `npm test`.

- [x] 7. Layout budgets (about 2 h)
  - [x] 7.1 Run the full layout check and tighten
    - `npm run build`, then `npm run layout:check` over all routes and 7 viewports; for each failure apply the order from the conventions (tighten with `dense`, `SPACING.card.compactGap`, smaller section margins on that page) and re-run until zero failures or only pages that need reclassification remain
    - Start with `/research-team` (4px spare at 1080px) and `/biophoton` (1px spare at 2159px)
    - If the unchanged header, title bar, or footer fails its budget, stop, record the route, viewport, and heights, and ask the user before changing anything
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.7, 9.8, 9.9_
  - [x] 7.2 Reclassify where tightening is not enough
    - For each Compact page still over 1080px, set it to `E` in `scripts/layout-inventory.json` with a `note` giving the measured height and the reason, and update the matching row in `.kiro/specs/ssasr-viewport-layout/design.md`; for `/biophoton` over 2160px, add a recorded `exception` entry
    - Re-run `npm run layout:check` until zero failures
    - _Requirements: 9.2, 9.5, 9.6, 9.9_

- [x] 8. Verification (about 1.5 h)
  - [x] 8.1 Real-browser hover and motion check (temporary script)
    - Build and start `vite preview`; write a temporary Playwright script (outside `src`) that, at 1920 x 1080, reads computed `box-shadow`, `transform`, `border-top-width`, and `transition-duration` of a Static_Card at rest and on hover, and of an Interactive_Card on hover, with `reducedMotion: 'no-preference'` and `'reduce'`, and with touch emulation (`hasTouch`, `isMobile`, no hover); confirm the rules of Requirements 4 and 5, and confirm focus outlines are still drawn on a button inside a card
    - Look at one page per area at 1920 x 1080 and 375 x 667 for white-on-white cards and the wrong tone; fix at the source if found
    - Stop the preview server and delete the script and any screenshots
    - _Requirements: 4.1, 4.2, 4.4, 4.5, 5.1, 5.2, 5.3, 5.4, 5.5, 12.8_
  - [x] 8.2 Record results
    - Fill the design's Final measurements table: final heights of `/research-team` and `/biophoton`, pages reclassified or given an `exception` with reasons, tests edited in place (from tasks 1.3, 2.4, 4.7), and any fallback used; replace the approximate contrast numbers with the measured ones
    - _Requirements: 6.4, 9.7, 11.4_
  - [x] 8.3 Final check
    - `npx tsc --noEmit`, `npm test`, `npm run build`, and `npm run layout:check` all pass; the source scan passes; routes, redirects, text, heading order, and `aria-*` and `alt` values are unchanged; `git diff` for `src/components/SiteHeader.tsx` is empty; `package.json` has no new dependency; no `.css` file under `src`; no temporary file or running preview server remains
    - _Requirements: 9.9, 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 11.2, 11.3, 11.5, 12.7_

## Notes

- Test sub-tasks are required in this plan, as in the earlier specs; they are not marked optional.
- The design omits a Correctness Properties section because the feature is presentational, so no property-based test tasks apply. The coverage test in task 5.1 is a render-level example test over all routes.
- Each task references specific requirements for traceability.
- Open questions in `requirements.md` (page tone, hover scope, reduced-motion shadow, border, reclassification, shared heading cards) are expected to be answered by the user the next morning. If an answer changes a value, only tasks 1.1, 1.2, and 1.3 change for tone, hover, and border decisions.
- Group 4 sub-tasks edit different files and can run in parallel after group 3.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2"] },
    { "id": 2, "tasks": ["1.3", "2.1", "2.2", "2.3"] },
    { "id": 3, "tasks": ["2.4"] },
    { "id": 4, "tasks": ["3"] },
    { "id": 5, "tasks": ["4.1", "4.2", "4.3", "4.4", "4.5", "4.6"] },
    { "id": 6, "tasks": ["4.7", "5.1"] },
    { "id": 7, "tasks": ["6"] },
    { "id": 8, "tasks": ["7.1"] },
    { "id": 9, "tasks": ["7.2"] },
    { "id": 10, "tasks": ["8.1"] },
    { "id": 11, "tasks": ["8.2"] },
    { "id": 12, "tasks": ["8.3"] }
  ]
}
```
