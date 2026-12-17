# Design Document

## Overview

This design implements `requirements.md` in this folder. It gives the unified SSASR site a 1920 x 1080 page frame (the Stage), a compact header and footer, wider multi-column content, `sx` pass-through on every reusable component, and a browser-based layout check.

Confirmed decisions: D1 (no scaling above 1920 x 1080; centered with a filled backdrop), D2 (Compact pages fit in 1080px; Extended pages stay within 2160px), D4 (layout measured in a real browser with Playwright).

The design rests on a baseline measurement taken with the layout check script in real Chrome (455 measurements: 65 routes x 7 viewports). The raw data is in `baseline-layout.json` next to this file.

## Baseline Findings

Measured at 1920 x 1080 before any change:

| Part | Measured | Budget (Requirement 3.1) | Gap |
|---|---|---|---|
| Header (logo row plus nav row) | 172px | 140px | 32px over |
| Page title bar | 91px | 100px | within budget |
| Footer (dark block plus copyright strip) | 221px | 120px | 101px over |
| Space left for content with header, title, footer | 596px | 720px | 124px short |

Further findings:

Measured after task 3.1 to 3.3 (task 3.4 checkpoint, all 65 routes):

| Viewport | Header | Budget | Footer | Budget |
|---|---|---|---|---|
| 1920 x 1080 | 104px | 140px | 120px | 120px |
| 375 x 667 | 72px (10.8%) | 25% (166px) | n/a | n/a |
| 667 x 375 | 72px (19.2%) | 20% (75px) | n/a | n/a |

At 667 x 375 the header first measured 80px (21.3%); collapsed-header vertical padding is now `{ xs: 1.5, sm: 1 }` in `SiteHeader.tsx`. The 1920 x 1080 title bar was not re-measured here (the script's `main section` selector reports 208px, which is not the title bar; task 4 and 7.2 own that check).

- **Page heights.** Of 65 routes, 32 are at most 1080px, 27 are between 1081 and 2160px, and 6 are over 2160px: `/` (2990), `/current-research` (2429), `/biophoton-lab-setup` (2298), `/gallery` (2209), `/biophoton/technology/upe` (2763), `/biophoton` (4349). A height of exactly 1080 means the content is shorter than the screen and the page is stretched by `minHeight: 100vh`.
- **The presumption in Requirement 1.3 was partly wrong.** Publications (1080) and Research Projects (1181) are short. `/biophoton/technology/upe` and `/biophoton-lab-setup`, which the presumption did not list, are long. The inventory below uses measured values.
- **Header and footer savings alone** (-68px and -117px, 185px in total) bring every page up to about 1265px baseline under 1080px.
- **Width.** `PageLayout` caps the main area at 1440px and most pages cap content at 1200px (`Container maxWidth="lg"`) or 1140px. On a 1920px screen that leaves 480 to 720px of unused width, which is why text pages are tall.
- **Large viewports.** Heights are identical at 1920, 2560, and 3440px wide, so nothing changes on large screens today. The area beside the content is plain white (`rgb(255, 255, 255)`), with no frame.
- **Horizontal overflow at 375 x 667.** `/` is 499px wide and `/plant-electrophysiology` is 388px wide. Both break Requirement 5.2 and need fixes. The cause is not known yet; the layout check will locate the element.
- **Carousel heights.** The BioPhoton home carousel is 16:10 at 65% of up to 1200px, so one slide is about 490px tall plus 96px of padding.

## Requirement Adjustments

Two requirements need a small change after the baseline:

| Requirement | Change | Reason |
|---|---|---|
| 2.4 (Stage minimum height) | The Stage minimum height is `min(100vh, 1080px)` instead of "width x 9/16 capped at 1080". | At 1920px wide both give 1080px. The CSS `min()` form needs no calculation, works on every viewport, and keeps the footer at the bottom on small screens. |
| 8.1 (one-row header) | The header is one row at `xl` (1536px) and above. Between 1024px and 1535px it keeps two rows with reduced spacing. | The nine menu items and the logo do not fit in one row at 1200px. The Design_Viewport (1920px) is above `xl`. |

## Architecture

### Layout module

A new folder `src/layout/` holds everything shared by this feature. Nothing else defines layout numbers.

| File | Content |
|---|---|
| `tokens.ts` | `LAYOUT` constants: `stageWidth: 1920`, `stageHeight: 1080`, `headerBudget: 140`, `titleBudget: 100`, `footerBudget: 120`, `extendedMaxHeight: 2160`. |
| `sx.ts` | `backdropSx`, `stageSx`, `contentSx`: the only custom styles of this feature (see below). Also `mergeSx(base, extra)`. |
| `types.ts` | `export interface WithSx { sx?: SxProps<Theme> }`, extended by every component's props. |

`mergeSx` implements Requirement 7.2:

```ts
export function mergeSx(base: SxProps<Theme>, extra?: SxProps<Theme>): SxProps<Theme> {
  return [base, ...(Array.isArray(extra) ? extra : [extra])] as SxProps<Theme>;
}
```

Passed styles come last, so they override the component's base styles. Omitting `sx` yields the same output as today (Requirement 7.5).

### Stage and Backdrop

`PageLayout` renders two nested boxes. Custom styles are used here because MUI has no frame component. They are the only custom styles in the feature besides the 2-column text rule.

```tsx
// Backdrop: fills the viewport, centers the Stage on both axes.
backdropSx = {
  display: 'flex',
  minHeight: '100vh',
  bgcolor: 'grey.300',            // theme palette token (Requirement 2.3)
}

// Stage: the 1920px frame.
stageSx = {
  width: '100%',
  maxWidth: LAYOUT.stageWidth,    // 1920
  minHeight: `min(100vh, ${LAYOUT.stageHeight}px)`,
  m: 'auto',                      // centers horizontally and vertically; margins collapse to 0 when the Stage is taller than the viewport
  display: 'flex',
  flexDirection: 'column',
  bgcolor: 'background.paper',
  [theme.breakpoints.up(LAYOUT.stageWidth)]: { boxShadow: 4 },   // visible edge (Requirement 2.7)
}
```

- `theme.breakpoints.up(1920)` is a MUI call with a number, so the default breakpoint values stay unchanged (Requirement 6.3).
- Below 1920px the Stage is 100% wide and the Backdrop is hidden behind it, so small screens see a normal fluid page (Requirement 5.1).
- The Stage has `data-stage` so the layout check can find it.
- The footer is `mt: 'auto'` inside the column, so on short pages it sits at the bottom of the Stage and on long pages it follows the content (Requirement 8.5).

### Sticky header and back-to-top inside the Stage

- **Header.** Today the sticky header is `position: fixed; left: 0; right: 0`, which would span the whole screen. It changes to `left: 0; right: 0; mx: 'auto'; width: '100%'; maxWidth: LAYOUT.stageWidth`, which centers a fixed element at Stage width with no transform (Requirement 8.4). The existing placeholder (`minHeight: headerHeight`) keeps the page from jumping (Requirement 8.3).
- **Back-to-top.** `BackToTop` moves inside the Stage, after the footer, in a wrapper with `position: sticky; bottom: 0; height: 0; display: flex; justifyContent: flex-end; pr: 2.5`. The button sits in the wrapper at `bottom: 20px`. A sticky wrapper inside the Stage keeps the button at the Stage's right edge on wide screens with no `vw` arithmetic (Requirement 8.6).

### Header

Target 104px at the Design_Viewport (budget 140px).

| Viewport | Layout |
|---|---|
| `xl` (1536px) and above | One row: logo on the left (`maxHeight: 80`), navigation on the right (`flex: 1`, `justifyContent: flex-end`). Row padding `py: 1.5`. Nav links `p: '12px'`. |
| 1024px to 1535px | Two rows as today, with the logo at `maxHeight: 64` and `pt: 1.5`. |
| Below 1024px | Collapsed to the existing drawer. Logo `maxHeight: { xs: 44, sm: 56 }`, toggler `size="large"`. |

Layout switches use `useMediaQuery(theme.breakpoints.up('xl'))` and responsive `sx` values, replacing the fixed `pt: '25px'` and `mb: '10px'`. The existing collapse query (`HEADER_COLLAPSE_QUERY`) stays.

At 375 x 667 the collapsed header is 44px logo plus 24px padding, about 68px, which is 10% of the viewport (limit 25%). At landscape 667 x 375 it is 18% (limit 20%).

### Footer

Target 104px at the Design_Viewport (budget 120px).

```
| Contact (Grid xs=12 lg=4) | Related sites (lg=5, list in 3 columns) | Copyright (lg=3, right-aligned, bottom) |
```

- One `Container` row replaces the stacked block plus separate strip. Padding `py: 2`, no `mt: 4`.
- `xs` and `sm`: the three parts stack in the order contact, related sites, copyright.
- The link list uses `Grid` instead of the current `width: 48%` items.

### Content width and `PageContainer`

A new component `PageContainer` replaces the 12 hard-coded `Container maxWidth="lg"` uses (the nine main pages, `PageTitle`, `SiteFooter`, `NotFoundPage`).

```tsx
<Container maxWidth={false} sx={mergeSx(contentSx, sx)} />
// contentSx = { maxWidth: LAYOUT.stageWidth, px: { xs: 2, md: 4, xl: 10 } }
```

- At the Design_Viewport content is 1920 - 2 x 80 = 1760px wide. At `md` the gutter is 32px, at `xs` 16px.
- `PageLayout`'s own `maxWidth: 1440px` and `px: '15px'` are removed; the Stage supplies the width.
- `PageTitle` uses `PageContainer` so its text aligns with the content's left edge.
- BioPhoton `PageShell` defaults to `maxWidth={false}` and uses `PageContainer`, so all 53 BioPhoton pages change in one place.
- `ContentSection` loses its `maxWidth: 1140` and gains a `columns` prop (default 1). Requirement 3.5 (at most 100 characters per line) is met by columns: `columnCount: { xs: 1, lg: 2 }` with `columnGap: 5` gives about 840px per column, about 100 characters at 14px Roboto. Single-column text blocks that remain use `maxWidth: '100ch'`.

### The `sx` pass-through

Every component in Requirement 7.3 gets `sx?: SxProps<Theme>` through `WithSx` and applies `mergeSx(baseStyles, sx)` to its root element. Where a component already builds an object for its root, only that object is wrapped. Components with several roots (for example `SiteFooter`) take `sx` for the outer element; inner parts keep fixed styles.

Pages pass layout through `sx`, for example:

```tsx
<ResearcherCard {...r} sx={{ gridColumn: { md: 'span 2' } }} />
<ImageGallery items={items} columns={{ xs: 1, sm: 2, lg: 3, xl: 4 }} />
<ContentSection paragraphs={p} columns={{ xs: 1, lg: 2 }} />
```

The `ImageGallery` keeps its flex-wrap `Box`. Its tile width is derived from a `columns` prop (a responsive object such as `{ xs: 1, sm: 2, lg: 3, xl: 4 }`) as `calc(100% / n - gap)` per breakpoint. The default reproduces today's 30% tiles and single column at 650px.

### Responsive grids with MUI

Rules for pages (Requirement 6.1, 6.2):

- Card lists: `Grid container spacing={{ xs: 2, md: 3 }}`, items `xs={12} sm={6} lg={4} xl={3}` as the data volume requires.
- Five equal tiles in a row (funding tiers): `xs={12} sm={6} md={4} xl` (the bare `xl` prop means equal share).
- Side-by-side blocks (text next to image): `md={6}`; below `md` they stack in source order.
- Size-dependent code uses `theme.breakpoints.up/down/between` in `sx` or `useMediaQuery`. The only fixed media query that remains is the header collapse (1024px).

### Smaller screens

- Fluid below 1920px, vertical scrolling allowed, no content shrinking (Requirement 5.1, 5.5).
- Tap targets of 44px (Requirement 5.4): one theme override in `src/theme/theme.ts`, `MuiButtonBase` and `MuiIconButton` styled with `[theme.breakpoints.down('md')]: { minHeight: 44, minWidth: 44 }`. This is the only theme change; default breakpoint values stay as they are.
- Images already use `maxWidth: 100%`; the few that do not (`ContentSection img`, `welcomeImage`) gain it.
- The two horizontal overflows (`/` and `/plant-electrophysiology` at 375px) are fixed at their source. The layout check reports the offending element; a safety net such as `overflowX: 'clip'` on the Stage is not used because it would hide the same problem on other routes.

## Page Layout Inventory (Requirement 1)

Class `C` is a Compact_Page (must fit 1080px) and `E` is an Extended_Page (at most 2160px). The baseline column is the measured document height at 1920 x 1080. `C` pages marked "fits after" need only the header and footer savings; the estimate is the baseline minus 185px. The "After" column is the document height measured at 1920 x 1080 by `layout-report.json` (task 8.1). A Compact page measuring 1080px is at the Stage minimum height, so its content may be shorter. Where a class differs from the original plan, the reason is in the last column and in `scripts/layout-inventory.json`.

| Route | Baseline (px) | After (px) | Class | Strategy and result |
|---|---|---|---|---|
| `/` | 2990 | 2085 | E | Hero + welcome row; News (7 cols) beside Gallery teaser and Video (5 cols); research-links band. Target about 2100. |
| `/about` | 1664 | 1275 | E | Reclassified: natural content height 1275px exceeds 1080px, so it stays Extended (design wanted to try promoting to C). Plan: Text in 2 columns at lg and up (columnCount). Try to promote to C. |
| `/members` | 1454 | 1080 | C | Reclassified E to C. Promoted to C: natural content height 930px (document 1080px is the Stage minimum height, not content). Original plan: Member lists in Grid columns at md and up. Try to promote to C. |
| `/research-projects` | 1181 | 1080 | C | Fits after header (-68px) and footer (-117px) savings: about 996px. |
| `/research-team` | 1647 | 1080 | C | Reclassified E to C. Compact by 4px: natural content height 1076px; margin is thin, so a font or data change could push it over 1080px. Original plan: Person lists in Grid columns at md and up. Try to promote to C. |
| `/publications` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/current-research` | 2429 | 1753 | E | Two-column text; link cards in a row; target about 1900. |
| `/biophoton-lab-setup` | 2298 | 1596 | E | Two-column text; images in a Grid row; target about 1900. |
| `/plant-electrophysiology` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/polyhouse` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/gallery` | 2209 | 1762 | E | Tile columns by breakpoint (2/3/4/6); target about 1700. |
| `/contact` | 1551 | 1080 | C | Reclassified E to C. Promoted to C: natural content height 877px (document 1080px is the Stage minimum height, not content). Original plan: Details and feedback form side by side (Grid 5/7). Try to promote to C. |
| `/biophoton` | 4349 | 2111 | E | Pillars in one row at xl, featured research and facility side by side, funding tiers in one row, smaller carousel; target about 2100. |
| `/biophoton/about/about-ssasr` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/about/vision-and-mission` | 1118 | 1080 | C | Fits after header (-68px) and footer (-117px) savings: about 933px. |
| `/biophoton/about/history` | 1305 | 1080 | C | Fits after header (-68px) and footer (-117px) savings: about 1120px. |
| `/biophoton/about/governance` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/about/scientific-advisory` | 1185 | 1080 | C | Fits after header (-68px) and footer (-117px) savings: about 1000px. |
| `/biophoton/about/institutional-partners` | 1110 | 1080 | C | Fits after header (-68px) and footer (-117px) savings: about 925px. |
| `/biophoton/research/research-areas` | 1407 | 1080 | C | Reclassified E to C. Original plan: Area cards 3 per row at lg. |
| `/biophoton/research/research-projects` | 1223 | 1080 | C | Fits after header (-68px) and footer (-117px) savings: about 1038px. |
| `/biophoton/research/translational-research` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/research/featured-research` | 1804 | 1160 | E | Publication card and images side by side; notes in 3 columns. |
| `/biophoton/technology/upe` | 2763 | 1161 | E | Infographic and text cards side by side (Grid 6/6), image max height 640; target about 1500. |
| `/biophoton/technology/biophotonics` | 1096 | 1080 | C | Fits after header (-68px) and footer (-117px) savings: about 911px. |
| `/biophoton/technology/imaging` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/technology/spectroscopy` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/technology/ai-computational` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/facilities/upe-facility` | 1782 | 1116 | E | Text and equipment list beside the photo grid. |
| `/biophoton/facilities/imaging` | 1569 | 1080 | C | Reclassified E to C. Original plan: Text and equipment list beside the photo grid. |
| `/biophoton/facilities/spectroscopy` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/facilities/molecular-biology` | 1449 | 1080 | C | Reclassified E to C. Original plan: Text and equipment list beside the photo grid. |
| `/biophoton/facilities/computational` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/researchers/scientists` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/researchers/principal-investigators` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/researchers/research-scholars` | 1690 | 1093 | E | Researcher cards 3 per row at xl. |
| `/biophoton/publications/journal-articles` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/publications/reviews` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/publications/books` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/publications/patents` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/publications/reports` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/translation/technology-pipeline` | 1123 | 1080 | C | Fits after header (-68px) and footer (-117px) savings: about 938px. |
| `/biophoton/translation/prototypes` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/translation/validation` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/translation/industry-opportunities` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/collaborate/academic` | 1385 | 1277 | E | Opportunity cards in a row; example text beside image. |
| `/biophoton/collaborate/industry` | 1160 | 1080 | C | Fits after header (-68px) and footer (-117px) savings: about 975px. |
| `/biophoton/collaborate/clinical` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/collaborate/agricultural` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/collaborate/technology` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/fund-research/funding-opportunities` | 1541 | 1244 | E | Program cards 3 per row at lg. |
| `/biophoton/fund-research/equipment` | 1150 | 1080 | C | Fits after header (-68px) and footer (-117px) savings: about 965px. |
| `/biophoton/fund-research/sponsor-a-researcher` | 1086 | 1080 | C | Fits after header (-68px) and footer (-117px) savings: about 901px. |
| `/biophoton/fund-research/csr` | 1106 | 1080 | C | Fits after header (-68px) and footer (-117px) savings: about 921px. |
| `/biophoton/fund-research/philanthropy` | 1126 | 1080 | C | Fits after header (-68px) and footer (-117px) savings: about 941px. |
| `/biophoton/news-and-events/news` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/news-and-events/events` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/news-and-events/workshops` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/news-and-events/announcements` | 1575 | 1171 | E | News cards 3 per row at lg. |
| `/biophoton/impact/research-impact` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/impact/annual-reports` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/impact/funding-reports` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/contact/general-contact` | 1148 | 1080 | C | Fits after header (-68px) and footer (-117px) savings: about 963px. |
| `/biophoton/contact/research-collaboration` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |
| `/biophoton/contact/funding-inquiry` | 1080 | 1080 | C | Already fits. Footer sits at the bottom of the Stage. |

## Layout Check (Requirement 10)

`scripts/layout-check.mjs` already exists and produced the baseline. It uses Playwright's `chromium` driver with the installed Chrome (`channel: "chrome"`), so no browser download is needed. It loads every route at 1920x1080, 2560x1440, 3440x1440, 1366x768, 1024x768, 768x1024, and 375x667, and records document height, horizontal overflow, the Stage rectangle, and the header, footer, and title bar rectangles.

Planned additions:

- **`--assert` mode** that enforces Requirements 10.2 to 10.4 using `scripts/layout-inventory.json` (route to class, plus recorded exceptions):
  - at 1920x1080, Compact pages have `docHeight <= 1080` and Extended pages `docHeight <= 2160`;
  - at 2560x1440 and 3440x1440, the Stage has width 1920, equal left and right space (within 1px), and the body background is not `rgb(255, 255, 255)`;
  - at every viewport, `scrollWidth <= clientWidth`;
  - at 1920x1080 the header is at most 140px, the title bar at most 100px, and the footer at most 120px.
- **`--serve` flag** that starts `vite preview` on port 4173 (the build must exist) and stops it at the end, so one command runs the whole check.
- **npm script** `layout:check` = `node scripts/layout-check.mjs --serve --assert`.
- **Report** written to `layout-report.json` and ignored by git (added to `.gitignore`); the baseline stays in this spec folder.

Environment note: the network re-signs HTTPS, so `npm install` of `@playwright/test` needed `NODE_OPTIONS=--use-system-ca` (Node trusts the Windows certificate store). Certificate checking was not disabled. Anyone installing dependencies on a similar network needs the same option or the extra CA certificate described in the `Dockerfile`.

## Testing Strategy

| Level | What | Where |
|---|---|---|
| Unit (jsdom) | `mergeSx` returns base styles unchanged when `sx` is omitted, and the passed style wins when both set the same key | `src/layout/sx.test.ts` |
| Unit (jsdom) | `LAYOUT` token values and the derived `stageSx` (maxWidth 1920, minHeight `min(100vh, 1080px)`) | `src/layout/tokens.test.ts` |
| Component | Each component in Requirement 7.3 applies a passed `sx` to its root (computed style or class check), and renders the same markup without it | one parameterised test, `src/components/sx.passthrough.test.tsx` |
| Component | `PageLayout` renders the Stage with `data-stage`, header, main, and footer in order; BackToTop is inside the Stage | updated `LayoutComponents.test.tsx` |
| Existing | The 261 existing tests; those asserting changed markup are updated in place (see Risks) | unchanged locations |
| Browser | The layout check in `--assert` mode over 65 routes x 7 viewports | `scripts/layout-check.mjs` |

jsdom cannot measure layout, so size claims are proven only by the browser check (Requirement 10.6).

## Correctness Properties

- **P1: no style loss.** For every component in Requirement 7.3, rendering with `sx` omitted produces the same DOM as before the change.
- **P2: fit.** At 1920 x 1080, every Compact route has `docHeight <= 1080` and every Extended route has `docHeight <= 2160` or a recorded exception.
- **P3: frame.** At any viewport wider than 1920px, the Stage width is 1920px and left space equals right space.
- **P4: no sideways scroll.** At every measured viewport, no route has horizontal overflow.
- **P5: content preserved.** The set of routes, headings, and text content is unchanged; the Page Layout Inventory has an entry for every route.

## Risks and Open Points

| Risk | Handling |
|---|---|
| Existing tests assert header or footer markup and styles (`SiteHeader.test.tsx`, `SiteHeader.property.test.tsx`, `SiteFooter.property.test.tsx`, `LayoutComponents.test.tsx`, `pageHeadings.test.tsx`). | They are run after each phase. A test is edited only when it asserts something this feature intentionally changes, and each edit is listed in the commit message. |
| The footer headings and link lists are in `SiteFooter` with `contactHeading` props that pages may not pass. | Layout changes keep the same props and children order. |
| Heights depend on fonts and lazy images. | The check script removes `loading="lazy"` and waits for images before measuring, and it runs in the same Chrome every time. |
| The Home and BioPhoton home targets (about 2100px) are close to the 2160px limit. | They are verified early (phase 5). If a page cannot meet the limit, it is recorded as an exception with the reason (Requirement 4.1). |
| The 2-column text rule uses `columnCount`, which MUI has no component for. | It is an `sx` value passed to `ContentSection`, which is the allowed custom style (Requirement 6.4). |
| The overflow causes at 375px are not yet known. | Found with the layout check in phase 6; fixed at source. |
| Nested fixed positioning of the sticky header inside a centered Stage. | Header uses `mx: auto` with `maxWidth`, not transforms. Checked at 3440 x 1440. |
| Tests asserting markup or styles that this feature intentionally changed (task 8.3 reconciliation). | Final run: `npm test` passes (41 files, 323 tests) and `npx tsc --noEmit` is clean. Task 8.3 needed no further test edits. The in-place updates were made in the task that changed each structure: `LayoutComponents.test.tsx` (2.4, Stage with `data-stage`, header/main/footer order, back-to-top inside the Stage); `SiteHeader.test.tsx`, `SiteHeader.property.test.tsx`, `SiteFooter.property.test.tsx` (3.3, header rows, padding, footer list widths); `ContentSection.test.tsx` (4.3, new default column structure, no fixed 1140px width); `ImageGallery.test.tsx` (4.4, responsive tile width); `PageShell` property test (4.5, default `maxWidth={false}`); `pageHeadings.test.tsx` and `GalleryPage.property.test.tsx` (5.8, page structure); `theme.test.ts` (6.1, tap-target overrides, default breakpoints unchanged). No test was deleted. |

## Rollout Order

The order keeps the app working and the tests green after each phase.

1. **Foundations (no visual change).** Add `src/layout/` (tokens, `mergeSx`, `WithSx`), unit tests, and `sx` on all components in Requirement 7.3.
2. **Stage and Backdrop.** Update `PageLayout`, the sticky header positioning, and `BackToTop`. Measure at 2560 and 3440.
3. **Header and footer compaction.** New header rows and footer layout. Measure the budgets.
4. **Content width.** Add `PageContainer`; switch the nine main pages, `PageTitle`, `NotFoundPage`, and BioPhoton `PageShell`. Add the `columns` props.
5. **Extended pages.** Main Home, Gallery, Current Research, BioPhoton Lab Setup, then BioPhoton home and UPE, then the mid-length pages in the inventory.
6. **Small screens.** Tap targets, overflow fixes, and the 375 x 667 and landscape checks.
7. **Verification.** Add `--assert` and `--serve`, run the full check, fill the "after" column of the inventory, run the test suite and build, and update the inventory classes from the measurements.

## Out of Scope

Same as the requirements: no content changes, no scaling above 1920 x 1080, no dark mode, no new routes.
