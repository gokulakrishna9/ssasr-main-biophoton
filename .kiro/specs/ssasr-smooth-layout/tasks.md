# Implementation Plan: SSASR Smooth Layout

## Overview

Restyle the cards, fonts, and colors of the unified site from the user-supplied Template (`base-v1.0.0`) with Material UI only: add Nunito and the Template tokens; put palette, typography, card, paper, button, chip, and baseline rules in the theme; point the Stage at the Template page tone; convert card-like components; replace hard-coded colors and fonts; adjust card grids on pages; then audit and verify. The design is in `design.md` and the requirements in `requirements.md` in this folder. Implementation language is TypeScript (React 18, MUI v5.18, Vitest). The work builds on `.kiro/specs/ssasr-viewport-layout` and must keep its Stage, Backdrop, budgets, and `layout:check` passing.

Out of scope: the Template's left navigation (sidebar and `Drawer`) and top bar (header). Do not edit `src/components/SiteHeader.tsx` and do not add theme entries for `MuiDrawer`, `MuiAppBar`, `MuiToolbar`, `MuiList`, `MuiListItemButton`, `MuiListItemIcon`, `MuiListItemText`, or `MuiMenuItem`. The user will adopt them in a later spec.

Conventions for every task:

- Any `npm install` must run with `NODE_OPTIONS=--use-system-ca` (PowerShell: `$env:NODE_OPTIONS="--use-system-ca"; npm install ...`). Do not disable certificate checking. The only new dependency is `@fontsource/nunito`.
- Apply styling in this order: theme (`src/theme/theme.ts`), then component props, then `sx`. Write a custom style only where MUI has none, and only the ones listed in the design's Custom Style Exceptions table.
- Read colors, radii, shadows, and spacing from `theme.palette`, `theme.shape`, `theme.customShadows`, `theme.spacing`, `CARD_RADIUS_FACTOR`, and `SPACING` in `src/layout/tokens.ts`. Add no new hex colors outside `src/theme/templateTokens.ts` and `src/theme/theme.ts`, and no CSS files. Do not change the MUI default breakpoint values.
- Take token values from the design's Template Token Mapping tables. Do not copy HTML, CSS, images, or text from the Template.
- Content, routes, redirects, headings (text, level, order), data, `aria-*` attributes, `alt` text, `data-testid` values, focus outlines, and 44px tap targets below `md` do not change. Existing tests that fail only because of an intended change are updated in place to assert the new value, and the change is noted in the commit message and the design's Risks table. Tests are never deleted to make the suite pass.
- Layout numbers (1920, 1080, 140, 100, 120, 2160) are read from `LAYOUT` in `src/layout/tokens.ts`. Do not repeat them elsewhere.
- Any change that adds height must be offset in the order given in the design's Error Handling section: card gap and padding on that page, then the heading fallback table, then reclassification in `scripts/layout-inventory.json` with a recorded reason.
- Run `npx tsc --noEmit` and `npm test` (not `npm test -- --run`) at the end of each numbered group. Do not start the next group while either fails.
- Do not modify anything under the other specs in `.kiro/specs`, except the `ssasr-viewport-layout` inventory row of a page that is reclassified in task 7.2.
- Measure with `npm run build` followed by `npm run layout:check` (it starts `vite preview` itself and needs Chrome).

## Tasks

- [x] 1. Fonts, Template tokens, and theme
  - [x] 1.1 Add the Nunito font package
    - Run `$env:NODE_OPTIONS="--use-system-ca"; npm install @fontsource/nunito` in `ssasr-unified`
    - In `src/main.tsx`, import `@fontsource/nunito/400.css`, `500.css`, `600.css`, `700.css`, and `400-italic.css` next to the existing Roboto and Open Sans imports; keep those imports
    - If the install fails, add the Google Fonts `<link>` pair from the design's Font delivery section to `index.html` instead, and record the reason in the design's Risks table
    - _Requirements: 4.1, 4.2, 4.4, 4.5, 4.6_
  - [x] 1.2 Create the Template tokens and card spacing
    - Create `src/theme/templateTokens.ts` with `CARD_RADIUS_FACTOR` (2.5), `customShadows` (`['1px 17px 44px 0px #03022912']`), `templateColors`, and the `declare module "@mui/material/styles"` augmentation for `Theme.customShadows`, `Palette.neutral`, and `Palette.transparent`
    - Add `SPACING = { card: { gap: 3.75, padding: 3, compactGap: 3, compactPadding: 2 } } as const` to `src/layout/tokens.ts`, leave `LAYOUT` unchanged, and re-export `SPACING` from `src/layout/index.ts`
    - _Requirements: 5.1, 5.5, 6.8, 6.9_
  - [x] 1.3 Update `src/theme/theme.ts`
    - Palette: text, background, neutral, success, warning, error, `primary.dark` `#a64d00`, `transparent.primary` and `transparent.secondary`, `grey[900]` `#292929`, `grey[600]` `#777777`; keep `primary.main`, `secondary.main`, and the contrast texts; remove the `grey[100]` override; add `customShadows`
    - Typography: `fontFamily` `'Nunito', 'Roboto', 'Open Sans', sans-serif`; headings `fontWeight` 700 with no `fontFamily`; Template sizes at `sm` and up and the existing sizes at `xs`; add `subtitle1`, `subtitle2`, `caption` (0.8125rem), and `button`; keep `body1` 1.0625rem, `body2` 0.9375rem, heading line height 1.25, body line height 1.6, and `fontSize` 14
    - Components: `MuiCard`, `MuiPaper` (`rounded`, menu shadow, `outlined` variant), `MuiCardContent`, `MuiTableCell` head, `MuiButton` (defaults, root, contained colors, sizes, icon margins, existing contained-primary variant without `padding`), `MuiChip`, and `MuiCssBaseline` (`html` smooth scroll, reduced-motion rule, `fontVariantLigatures`, existing body rules)
    - Keep `tokens`, `HEADER_BREAKPOINT_PX`, `HEADER_COLLAPSE_QUERY`, `MuiButtonBase`, `MuiIconButton`, and `MuiLink` exactly as they are; add no entry for the out-of-scope components
    - _Requirements: 1.2, 1.3, 1.5, 1.7, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7, 5.8, 5.9, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 8.3, 8.4, 8.6, 8.7, 11.1_
  - [x] 1.4 Theme and token unit tests
    - Extend `src/theme/theme.test.ts` as listed in the design's Testing Strategy: palette values; font family and heading, subtitle, caption, button, and body values; kept line heights; `MuiCard`, `MuiPaper`, `MuiCardContent`, `MuiTableCell`, `MuiButton`, `MuiChip`, and `MuiCssBaseline` output (call override functions with the theme); no `theme.components` entry for the out-of-scope components; unchanged `MuiButtonBase` and `MuiIconButton` output; unchanged breakpoints
    - Add contrast tests: `text.primary` and `text.secondary` on `background.paper` and `background.default`; `primary.dark` on `transparent.primary` over white; `secondary.main` on `transparent.secondary` over white; white on `secondary.main`; each at least 4.5:1 (compute the tint over white); keep the existing exception entries
    - Update in place the assertions that intentionally change: palette text and background values, `grey[100]` (now the MUI default), heading font family and weight, and the contained-primary padding
    - Extend `src/layout/tokens.test.ts` with the `SPACING.card` values
    - _Requirements: 12.1, 12.2, 12.3, 12.4_

- [x] 2. Surfaces, components, and baseline
  - [x] 2.1 Stage surface and back-to-top motion guard
    - In `src/layout/sx.ts`, change `stageSx` `bgcolor` from `background.paper` to `background.default`; leave Backdrop, width, flex layout, and the 1920px shadow unchanged
    - In `PageLayout`, make the back-to-top handler scroll with `behavior: 'auto'` when `window.matchMedia('(prefers-reduced-motion: reduce)').matches` and `'smooth'` otherwise; guard a missing `matchMedia` as `HeroCarousel` does
    - _Requirements: 8.1, 8.2, 8.5_
  - [x] 2.2 Convert card-like components
    - `NewsCard`: root `Box` becomes `Card` with a `CardContent`; keep the floated image with Card_Radius through `sx` (`(t) => t.shape.borderRadius * CARD_RADIUS_FACTOR`); `#2b2b2b` becomes `text.secondary`; keep `data-testid="news-card"` and heading level
    - `BiophotonNewsCard`, `ResearcherCard`: remove `elevation={2}`; `ResearchCard`: stop defaulting `elevation` to a shadow and keep the optional prop; card `h6` titles get `color="text.secondary"`
    - `DataTable`: `TableContainer component={Card}`; replace the hex colors and borders in `headCellSx` and `bodyCellSx` with theme tokens (`divider` for borders); keep columns and `sx` pass-through
    - `HeroCarousel`: caption panel uses `background.paper`, Card_Radius, and `theme.customShadows[0]` from `md` up; replace `CONTROL_COLOR`, `#fff`, and `#474747` with palette keys; keep autoplay, ARIA, and heights
    - `EmblaCarousel`: image radius becomes `shape.borderRadius * CARD_RADIUS_FACTOR`
    - Keep every `data-testid`, heading level, link target, `alt`, and `mergeSx` pass-through
    - _Requirements: 6.1, 6.2, 6.3, 6.4, 6.5, 6.6, 6.7, 9.2, 9.3_
  - [x] 2.3 Replace hard-coded colors and fonts in the other shared components
    - Files: `SectionTitle`, `SiteFooter`, `FeedbackForm`, `ContentSection`, `Quotation`, `ContactDetails`, `PageTitle`, `PageShell`, `SectionHeading`, `PageLayout` (colors only), and any other file in `src/components` with a hex or `rgb(a)` literal, except `SiteHeader`, `EvidenceMaturityLabel` level colors, and the files in task 2.2
    - Apply the mapping in the design's "Hard-coded values replaced" table; replace `fontFamily: 'Open Sans'` in `SectionTitle` and `SiteFooter` with `'inherit'`; footer colors read `grey.900` and `grey.600`
    - Keep the header, title, and footer budgets (140, 100, 120px at 1920 x 1080)
    - _Requirements: 3.9, 9.1, 9.2, 9.4, 10.4_
  - [x] 2.4 Update component and layout tests
    - Update `NewsCard`, `DataTable`, `sx.passthrough`, `HeroCarousel`, `SiteFooter`, `PageTitle`, and BioPhoton card tests only where they assert the old root element, colors, shadows, or fonts; assert root class `MuiCard-root`, kept `data-testid`, and unchanged heading level for each card component
    - Update `src/layout/sx.test.ts` for the Stage background token
    - Add a `LayoutComponents` test: when `matchMedia` reports reduce, back-to-top calls `window.scrollTo` with `behavior: 'auto'`, otherwise `'smooth'`
    - _Requirements: 6.6, 8.5, 12.4, 12.6_

- [x] 3. Checkpoint - Theme and components
  - Ensure all tests pass, ask the user if questions arise. Run `npx tsc --noEmit` and `npm test`.

- [x] 4. Pages: card grids, surfaces, and colors
  - [x] 4.1 Home page and the other pages in `src/pages` (not `src/pages/biophoton`)
    - `HomePage`: the research-links band becomes `bgcolor: 'background.default'` with the inset shadow removed; replace the remaining hex colors; card grids use `Grid spacing={SPACING.card.gap}`
    - Search these pages for `bgcolor` values of `background.paper`, `#fff`, and `#ffffff` that wrap card content, and change them to `background.default` or remove them (white-on-white audit)
    - Keep headings, text, order, and `data-testid` values; on Compact pages use `SPACING.card.compactGap` and pass `'& .MuiCardContent-root': { p: SPACING.card.compactPadding }` through `sx` only where measurement needs it
    - _Requirements: 6.8, 6.9, 8.8, 9.1, 9.2, 10.1_
  - [x] 4.2 BioPhoton pages in `src/pages/biophoton`
    - Card grids use `SPACING.card.gap`; keep the `Paper variant="outlined"` and `Card variant="outlined"` surfaces (the theme variant supplies the Card_Surface) and their `p`, `height`, and `mb` values; give card `h6` titles `color="text.secondary"` where they are card titles
    - Run the same white-on-white audit as task 4.1; replace hex colors; keep copyright gating of images, all CTA links, headings, and text
    - _Requirements: 6.2, 6.7, 6.8, 6.9, 8.8, 9.1, 9.2, 10.1_
  - [x] 4.3 Update page tests
    - Update `pageHeadings.test.tsx`, `GalleryPage.property.test.tsx`, and any Home or BioPhoton page assertions that check changed structure or colors; keep every heading and `data-testid` assertion
    - _Requirements: 10.1, 12.6_

- [x] 5. Audit and measurement script
  - [x] 5.1 Add the source scan test
    - `src/__tests__/smoothLayout.sourceScan.test.ts`: read every `.ts` and `.tsx` file under `src/components` and `src/pages` (skip `*.test.*`); fail on any `#rgb`, `#rrggbb`, `rgb(`, or `rgba(` literal outside the allow-list (the `EvidenceMaturityLabel` level colors and all of `SiteHeader.tsx`, each with its reason); fail on a hard-coded `fontFamily`; fail if any `.css` file exists under `src`; fail if `src/main.tsx` lacks the five Nunito imports; print file and value on failure
    - _Requirements: 9.1, 9.5, 12.5_
  - [x] 5.2 Make `layout:check` wait for fonts
    - In `scripts/layout-check.mjs`, add `await document.fonts.ready` to the page evaluation that runs before measuring, so heights are taken after Nunito has replaced the fallback font
    - _Requirements: 12.7_

- [x] 6. Checkpoint - Pages and audit
  - Ensure all tests pass, ask the user if questions arise. Run `npx tsc --noEmit` and `npm test`.

- [x] 7. Verification
  - [x] 7.1 Run the full layout check
    - `npm run build`, then `npm run layout:check` over all routes and 7 viewports; fix any failure at its source in the order given in the conventions (card gap and padding, then the per-level heading fallback from the design's D4 table, then reclassification) and re-run until zero failures
    - If the unchanged header fails its budget, stop, record the route, viewport, and heights, and ask the user before editing `SiteHeader`
    - _Requirements: 3.8, 10.4, 10.5, 10.6, 12.7_
  - [x] 7.2 Update inventories and Risks
    - Update `scripts/layout-inventory.json` and the matching rows in `.kiro/specs/ssasr-viewport-layout/design.md` for each page reclassified, with the reason; record in this spec's `design.md` Risks table the heading levels that used the fallback (page, level, measured heights), the measured final heights of `/`, `/biophoton`, `/research-team`, the header, title bar, and footer at 1920 x 1080, and every test edited in tasks 1.4, 2.4, and 4.3
    - _Requirements: 3.8, 10.6, 11.3_
  - [x] 7.3 Final check
    - `npx tsc --noEmit`, `npm test`, `npm run build`, and `npm run layout:check` all pass; routes, redirects, heading text and order, and page text are unchanged; accessibility behavior is unchanged (`aria-current`, image `alt`, focus outlines, 44px tap targets below `md`); `SiteHeader.tsx` is unchanged (`git diff` empty); `package.json` adds only `@fontsource/nunito`; `src` has no `.css` file
    - _Requirements: 1.2, 1.3, 9.5, 10.1, 10.2, 10.3, 10.4, 10.5, 10.8, 12.8_

## Notes

- All test tasks are required in this plan, matching the `ssasr-viewport-layout` tasks; Requirement 12 lists them.
- Each task references specific requirements for traceability.
- The design's Correctness Properties section is omitted because the feature is presentational; no property-based test tasks apply.
- Browser measurements (`layout:check`) prove sizes and overflow; jsdom tests prove theme values, component output, contrast ratios, and the source scan.
- Decisions to confirm with the owner when reviewing: the brand-color decision (A2), the body-size decision (A4, D1), and the Nunito-for-headings decision (A3).

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["1.3"] },
    { "id": 2, "tasks": ["1.4", "2.1", "2.2", "2.3"] },
    { "id": 3, "tasks": ["2.4"] },
    { "id": 4, "tasks": ["3"] },
    { "id": 5, "tasks": ["4.1", "4.2"] },
    { "id": 6, "tasks": ["4.3"] },
    { "id": 7, "tasks": ["5.1", "5.2"] },
    { "id": 8, "tasks": ["6"] },
    { "id": 9, "tasks": ["7.1"] },
    { "id": 10, "tasks": ["7.2"] },
    { "id": 11, "tasks": ["7.3"] }
  ]
}
```
