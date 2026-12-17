# Design Document: SSASR Content Cards

## Overview

The site gets cards around its body content, and cards get a visible resting treatment and a hover effect. The approach has three layers, in the order the project conventions require:

1. **Theme** (`src/theme/theme.ts`, `src/theme/templateTokens.ts`): the page tone, two new `customShadows` entries, a 1px divider border, the hover rules, the `interactive` Card variant, and the motion and hover guards. Every `Card` and every `Paper variant="outlined"` in the Application receives them, including the ones that already exist (`NewsCard`, `ResearchCard`, `PublicationCard`, and so on).
2. **One reusable component**: `ContentCard` in `src/components/ContentCard.tsx`, a thin wrapper of MUI `Card` and `CardContent` that adds `data-content-card`, sibling spacing, and first and last child margin trimming. Pages wrap a content block in it and do not repeat styles.
3. **Pages**: each content block in `src/pages` and `src/pages/biophoton` is wrapped, using `dense` and smaller margins only where a height budget requires it.

### Decisions

| # | Decision | Rationale |
|---|---|---|
| D1 | Page tone `#FAFAFB` becomes `#F1F3F8`. | White on `#FAFAFB` is 1.04:1, so the card edge is invisible. `#F1F3F8` gives 1.11:1 and keeps text at 11:1 or better. It stays in the Template's cool-gray family. |
| D2 | Resting: 1px `divider` border plus a two-layer soft shadow `customShadows[1]`. | The border keeps the edge visible where shadows are faint (low-contrast displays, print). The shadow gives depth. Together they stand out without a heavy look. |
| D3 | Hover: all cards deepen the shadow (`customShadows[2]`); only interactive cards also lift 2px. | A lift suggests the card can be pressed. Lifting a long text block, a table, or a form under the pointer while a Visitor reads or types is distracting and misleading. A shadow step is feedback without that promise, and it answers the request that cards react to hover. |
| D4 | Hover applies only under `@media (hover: hover)`. Transition and lift apply only under `@media (prefers-reduced-motion: no-preference)`. Reduced motion forces `transition: none` and `transform: none`. | Touch devices otherwise keep a sticky hovered state after a tap. Motion-sensitive Visitors get no movement. |
| D5 | Keyboard focus inside a card (`:focus-within`) shows the hover shadow, no lift. Outlines are not touched. | Keyboard users get the same feedback as pointer users, and MUI focus-visible outlines stay. |
| D6 | The resting border is a real `border`, not a ring shadow. | The user asked for a divider-colored border, and it reads from `palette.divider`. It adds 2px per card, budgeted in the Error Handling section. |
| D7 | Use a Card `variant`, `interactive`, for interactive cards. | MUI supports custom variants through `variants` and module augmentation, so no per-page `sx` is needed. |
| D8 | `ContentCard` owns sibling spacing (`mb` equal to `SPACING.card.gap`, none on the last child). | Pages stay free of repeated margins. It is a recorded Custom_Style_Exception because MUI `Card` has no margin prop. |

### Contrast measurements (Requirement 6)

| Pair | Ratio | Result |
|---|---|---|
| `#FFFFFF` (card) against `#F1F3F8` (page tone) | about 1.11:1 | Visible tone step. Decorative, no minimum in WCAG. Test floor: 1.1:1. |
| `text.primary` `#030229` on `#FFFFFF` / `#F1F3F8` | about 20:1 / about 18:1 | Pass (4.5:1). |
| `text.secondary` `#333333` on `#FFFFFF` / `#F1F3F8` | about 12.6:1 / about 11.4:1 | Pass (4.5:1). Table head text sits on `#F1F3F8`: 11.4:1. |
| Card edge: `divider` (`rgba(0,0,0,0.12)`) over page tone, about `#D4D6DA` | about 1.3:1 against the page tone, about 1.5:1 against the card | Below 3:1. Not required: WCAG 1.4.11 covers the boundaries of controls needed to identify them. A card is not a control, and its content is identified by heading and text, not by the edge. The shadow and the tone step are additional cues. Form inputs inside cards keep their own MUI outline, unchanged. |

The final ratios are computed by the theme test (task 1.3), not hand-calculated. Measured values replace the approximations above: paper vs page 1.110:1, `text.primary` on paper 20.10:1 and on page 18.11:1, `text.secondary` on paper 12.63:1, `divider` edge vs page 1.31:1 (see "Final measurements").

## Architecture

```mermaid
flowchart TD
  T[templateTokens.ts<br/>page tone, customShadows 1 and 2] --> TH[theme.ts<br/>MuiCard + MuiPaper outlined + interactive variant]
  TH --> CC[ContentCard<br/>Card + CardContent, data-content-card, sibling spacing]
  TH --> EX[Existing cards<br/>NewsCard, ResearchCard, ResearcherCard,<br/>PublicationCard, BiophotonNewsCard, Paper outlined, DataTable]
  CC --> MP[Main-site pages<br/>src/pages]
  CC --> BP[BioPhoton pages<br/>src/pages/biophoton]
  EX --> MP
  EX --> BP
  MP --> LC[layout:check + coverage test]
  BP --> LC
```

Files touched:

| File | Change |
|---|---|
| `src/theme/templateTokens.ts` | Page tone value; `customShadows[1]` and `customShadows[2]`. |
| `src/theme/theme.ts` | `MuiCard` and `MuiPaper` outlined resting treatment, hover rules, guards, `interactive` variant; module augmentation for the variant. |
| `src/components/ContentCard.tsx` (new) | The reusable wrapper. |
| `src/components/DataTable.tsx` | `framed` prop. |
| `src/components/PageTitle.tsx`, `HeroCarousel.tsx`, `biophoton/EmblaCarousel.tsx` | `data-card-exempt` attribute on the root (no other change). |
| `src/components/ResearchCard.tsx` (biophoton) | Use the `interactive` variant when `onClick` is set. |
| `src/pages/*.tsx`, `src/pages/biophoton/*.tsx` | Wrap content blocks. |
| `scripts/layout-inventory.json` | Only if a page is reclassified or given an `exception`. |
| Tests | Theme, `ContentCard`, `DataTable`, render-level coverage test, and in-place updates. |

`src/components/SiteHeader.tsx` is not touched.

## Components and Interfaces

### Template tokens (`src/theme/templateTokens.ts`)

```ts
// templateColors.page: '#FAFAFB' -> '#F1F3F8'
export const customShadows: string[] = [
  '1px 17px 44px 0px #03022912',                              // [0] menus, hero caption (unchanged)
  '0px 1px 2px 0px #0302290f, 0px 4px 14px 0px #0302290d',    // [1] card at rest
  '0px 2px 4px 0px #03022914, 0px 12px 28px 0px #03022920',   // [2] card hover and focus-within
];
```

The shadow color is the Template shadow base `#030229` at 6%, 5%, 8%, and 12.5% alpha. These literals live only in `src/theme`, which the source scan does not read.

### Theme (`src/theme/theme.ts`)

One shared function builds the card surface, so `MuiCard` and `MuiPaper variant="outlined"` cannot drift apart:

```ts
const cardSurface = (t: Theme) => ({
  backgroundColor: t.palette.background.paper,
  borderRadius: t.shape.borderRadius * CARD_RADIUS_FACTOR,
  border: `1px solid ${t.palette.divider}`,
  boxShadow: t.customShadows[1],
  '@media (hover: hover) and (prefers-reduced-motion: no-preference)': {
    transition: t.transitions.create(['box-shadow', 'transform'], { duration: 200, easing: 'ease' }),
  },
  '@media (hover: hover)': { '&:hover': { boxShadow: t.customShadows[2] } },
  '&:focus-within': { boxShadow: t.customShadows[2] },
  '@media (prefers-reduced-motion: reduce)': {
    transition: 'none',
    transform: 'none',
    '&:hover': { transform: 'none' },
  },
});
```

- `MuiCard.styleOverrides.root` returns `cardSurface(t)`. `defaultProps.elevation` stays 0.
- `MuiPaper.variants` outlined returns `cardSurface(t)` (replacing `border: none; boxShadow: none`).
- `MuiCard.variants` adds `interactive`:

```ts
{
  props: { variant: 'interactive' },
  style: ({ theme: t }) => ({
    cursor: 'pointer',
    '@media (hover: hover) and (prefers-reduced-motion: no-preference)': {
      '&:hover': { transform: 'translateY(-2px)' },
    },
  }),
}
```

- Module augmentation (in `theme.ts`, next to the existing `templateTokens.ts` augmentation): `declare module '@mui/material/Paper' { interface PaperPropsVariantOverrides { interactive: true } }`. `Card` takes its `variant` type from `Paper`, so `<Card variant="interactive">` type-checks.
- `MuiPaper.styleOverrides.root` keeps the `.MuiMenu-paper` shadow rule. Other `Paper` uses (menus, dialogs, Alert) have `variant="elevation"` and do not receive the card surface.
- `MuiCardContent` is unchanged (padding `SPACING.card.padding`).
- `MuiTableCell` head keeps `background.default`, now `#F1F3F8`, which reads as a header row on a white card.

Specificity note: the `@media (prefers-reduced-motion: reduce)` block comes after the `no-preference` block and after the `interactive` variant's hover. The variant's lift is inside the `no-preference` query, so under reduced motion it never applies, and the `reduce` block's `transform: none` is a second guard.

### ContentCard (`src/components/ContentCard.tsx`)

```tsx
export interface ContentCardProps extends WithSx {
  children: ReactNode;
  /** Whole card triggers an action: selects the `interactive` Card variant. */
  interactive?: boolean;
  /** Uses SPACING.card.compactPadding and compactGap, for Compact pages near their budget. */
  dense?: boolean;
  /** Root element: 'div' (default) or 'section' for a headed block. */
  component?: ElementType;
  id?: string;
  'aria-labelledby'?: string;
  'aria-label'?: string;
  'data-testid'?: string;
}

export default function ContentCard({ children, interactive, dense, component = 'div', sx, ...rest }: ContentCardProps) {
  const gap = dense ? SPACING.card.compactGap : SPACING.card.gap;
  const padding = dense ? SPACING.card.compactPadding : SPACING.card.padding;
  return (
    <Card
      component={component}
      variant={interactive ? 'interactive' : 'elevation'}
      data-content-card=""
      {...rest}
      sx={mergeSx({ '&:not(:last-child)': { mb: gap } }, sx)}
    >
      <CardContent
        sx={{
          p: padding,
          '&:last-child': { pb: padding },
          '& > :first-child': { mt: 0 },
          '& > :last-child': { mb: 0 },
        }}
      >
        {children}
      </CardContent>
    </Card>
  );
}
```

Notes:
- `dense` uses the tokens in `SPACING.card`; no new numbers.
- The card is exposed to assistive technology as its element (`div` or `section`); no role is added. A `section` without an accessible name is not a landmark, so adding `component="section"` does not create unnamed landmarks. When a block has a heading, the page passes `aria-labelledby` to keep the section named, as `GalleryPage` does today.
- Pages pass `sx` only for layout needs (for example `height: '100%'` in a grid).

### DataTable (`src/components/DataTable.tsx`)

```tsx
export interface DataTableProps extends WithSx { columns: string[]; rows: string[][]; framed?: boolean }
// framed (default true): <TableContainer component={Card}> as today, with the new Theme surface.
// framed={false}: <TableContainer> (a div), margin 0, no surface, for use inside ContentCard.
```

Defaults keep existing usages and tests working. `my: 2` is kept when framed and removed when not framed.

### Interactive cards

An Interactive_Card is one whose whole surface acts. In the current code that is only `ResearchCard` with `onClick`:

- `ResearchCard`: `variant={onClick ? 'interactive' : 'elevation'}`; its existing `cursor` `sx` is removed because the variant supplies it. The "Learn more" `Button` inside keeps its own focus outline. No `aria` change.
- No other component is interactive today. A future whole-card link would use `CardActionArea` inside a card with `variant="interactive"`.

### Exempt markers

`data-card-exempt="<reason>"` is added to: the `PageTitle` root (reason "title bar"), the `HeroCarousel` root ("hero carousel"), the `EmblaCarousel` root ("carousel"), the BioPhoton Home hero band ("hero band"), the BioPhoton contact strip ("contact strip"), the research-links band on Home ("band behind cards"), the funding band ("band behind cards"), and each section heading that sits above cards (Requirement 1.8, reason "heading of a card list"). The attribute is not visible, not announced, and not styled.

### Card plan by page

A block already a card is kept as the card. "CC" means a new `ContentCard`.

**Main site (`src/pages`)**

| Route / file | Plan |
|---|---|
| `/` `HomePage` | The `h1` `welcomeTitle` stays above the grid (page heading). One CC for the welcome text, button, and image grid. One CC per `Quotation`. News heading on Page_Tone (exempt) above the `NewsCard` list; the `li` double-border separators are removed and the list gets `gap: SPACING.card.gap`. One CC for Photo Gallery (heading, gallery, button) and one CC for Videos (heading, player, button). Research-links band: exempt band, one CC per link tile. |
| `/about` `AboutPage` | One CC per `ContentSection` (three). |
| `/members` `MembersPage` | One CC: "Members" `ContentSection` with the first table (`framed={false}`). One CC: "Patrons" heading with its table (A8). |
| `/research-projects` | One CC: the single `ContentSection` (single block). |
| `/research-team` | Two CCs side by side: heading plus table each (`framed={false}`). Tightest page: `dense`, 2px/2px tightening first. |
| `/publications` | One CC per content block (text sections, `ImageGallery` group). |
| `/current-research` | One CC per `ContentSection` and per `ImageGallery` group; the intro and areas list follow the page's current grouping. |
| `/biophoton-lab-setup` | One CC per visit block and per item (heading section plus its gallery). |
| `/plant-electrophysiology`, `/polyhouse` | One CC: `ContentSection` plus `ImageGallery` (a single block). |
| `/gallery` | One CC for Photos (keeps the section, `aria-labelledby`, heading id) and one for Videos (each `VideoPlayer` stays inside the Videos card, in the existing grid). Dialog unchanged. |
| `/contact` | CC for `ContactDetails`; one CC per person; one CC for Feedback heading plus `FeedbackForm`. |
| not found | One CC for the message block (single block). |

**BioPhoton (`src/pages/biophoton`, 53 files)**

| Pattern | Plan |
|---|---|
| Pages with one block of text in `Stack` (for example contact, impact, fund, collaborate pages that are text and CTA) | One CC around the `Stack` content (single block). |
| Pages with text plus `Paper variant="outlined"` or `Card` blocks (`AboutSSASRAbout`, facilities, technology, `FeaturedResearch`, `ResearchProjects`) | Paper and Card blocks stay as the cards (A9). Remaining intro text goes in one CC. Do not nest. |
| Card grids (`ResearcherCard`, `PublicationCard`, `BiophotonNewsCard`, `ResearchCard`) | Cards stay. A heading above them is exempt (Requirement 1.8). |
| `AboutSSASRHistory` (Stepper) | One CC around the stepper. |
| `BiophotonHomePage` | Hero band and carousel exempt. One CC: About SSASR (heading and statement). Research Pillars: heading exempt above `ResearchCard` grid. One CC: Technology Pipeline (heading, stepper, disclaimer). Featured Research and Facilities: the existing `Card`s stay cards; headings exempt. Funding band exempt: heading, copy, note, and CTA buttons in one CC; tier `Card variant="outlined"` items stay cards. Contact strip exempt. |

Exact per-file plans are decided while editing each file; the rules above and the coverage test decide whether a file is finished.

## Data Models

No runtime data models change. The additions are tokens and types:

| Item | Location | Value |
|---|---|---|
| `templateColors.page` | `templateTokens.ts` | `#F1F3F8` (was `#FAFAFB`) |
| `customShadows[1]`, `[2]` | `templateTokens.ts` | strings above |
| `PaperPropsVariantOverrides.interactive` | `theme.ts` augmentation | `true` |
| `ContentCardProps` | `ContentCard.tsx` | above |
| `DataTableProps.framed` | `DataTable.tsx` | `boolean`, default `true` |
| `data-card-exempt` | DOM attribute | non-empty reason string |
| Inventory `exception` | `scripts/layout-inventory.json` | only when needed, with reason |

## Error Handling

Height is the main risk. A card adds height in three ways: `CardContent` padding (2 x 24px, or 2 x 16px when `dense`), the 1px border (2px), and the card gap (30px, or 24px compact) in place of the old section margins (`my: 3` = 24px). Order of measures when a page is over its budget (Requirement 9):

1. **Tighten spacing on that page**: `dense` on its cards (`SPACING.card.compactPadding`), `SPACING.card.compactGap`, and smaller section margins (`ContentSection` `my`, `PageShell` `pt`/`pb`, BioPhoton `sectionSx` `py`). Content is never removed.
2. **Reclassify** a Compact page to Extended in `scripts/layout-inventory.json` and in the `ssasr-viewport-layout` inventory table, with a recorded reason. For `/biophoton` (already Extended, 1px spare), add a recorded `exception`.
3. If the unchanged header, title bar, or footer exceeds its budget (it should not, because none is wrapped), stop and record route, viewport, and heights.

Merging a heading-only section and its table into one card (A8) saves one padding pair and one gap per block, and is the first lever on `/research-team` and `/members`.

Other failure modes:

| Risk | Handling |
|---|---|
| `variant="interactive"` fails to type-check | Keep the augmentation in a file imported by `theme.ts` (`tsconfig` includes `src`); if still unsupported, use a `data-interactive` attribute selector in the Theme instead. Record in Risks. |
| Sticky hover on touch | Hover rules only under `@media (hover: hover)`. |
| Nested cards (a `ContentCard` around a `NewsCard`) | Coverage test fails on a card inside a card. |
| White card on white band | The Stage and bands use `background.default`; the coverage test checks structure only, so tasks include a visual check (white-on-white audit). |
| Existing tests assert `border: none` or `boxShadow: none` | Updated in place to the new values (never deleted). |
| A `Card` used as a layout container with its own surface (for example `TableContainer component={Card}`) | `DataTable` `framed` prop. |

## Testing Strategy

**Property-based testing does not apply.** This feature is presentational: theme values, component markup, and page structure. There is no parser, serializer, or pure function with a large input space, so no Correctness Properties section is included and no property tests are planned. Verification uses unit tests (theme, `ContentCard`, `DataTable`), one render-level coverage test over all routes, the source scan, a real-browser layout check, and a one-off real-browser hover check.

### Unit tests

| Test file | Asserts |
|---|---|
| `src/theme/theme.test.ts` (extend; update in place) | Page tone `#F1F3F8`; `customShadows[0]` unchanged, `[1]` and `[2]` values; `MuiCard` root output has the 1px `divider` border, `customShadows[1]`, Card_Radius, and a `@media (hover: hover)` rule with `customShadows[2]`; transition inside `(hover: hover) and (prefers-reduced-motion: no-preference)` with 200ms and `ease`; `reduce` block sets `transition: none` and `transform: none`; `:focus-within`; `interactive` variant style has `translateY(-2px)` only inside the no-preference query; `MuiPaper` outlined variant equals the card surface; no `outline` rule; no entries for out-of-scope chrome components; contrast ratios (text on paper and page tone at least 4.5:1; paper to page tone at least 1.1:1). |
| `src/components/ContentCard.test.tsx` (new) | Root has `MuiCard-root` and `data-content-card`; `component="section"` renders a `section`; `aria-labelledby`, `id`, `data-testid` forwarded; `sx` merged and wins; `interactive` adds the `interactive` variant class; `dense` changes content padding to `SPACING.card.compactPadding`; first and last child margin trimming present in the style. |
| `src/components/DataTable.test.tsx` (extend) | Default root is `MuiCard-root`; `framed={false}` has no `MuiCard-root`; columns, rows, and `sx` pass-through unchanged. |
| `src/components/biophoton` card tests (extend) | `ResearchCard` with `onClick` uses `interactive`; without it, does not. |
| `src/layout/tokens.test.ts` | `SPACING.card` unchanged. |

### Render-level coverage test (`src/__tests__/contentCards.coverage.test.tsx`)

- Routes: every key of `scripts/layout-inventory.json` plus a not-found path, rendered with `createMemoryRouter(routes)` inside `ThemeProvider`, as `pageHeadings.test.tsx` does.
- For each route, inside `main`, select Content_Block elements: `p, h2, h3, h4, h5, h6, table, form, img, video, iframe, ul, ol, address, dl`.
- A block passes if it has an ancestor that is `[data-content-card]`, `.MuiCard-root`, or `.MuiPaper-outlined`, or an ancestor or self with a non-empty `data-card-exempt`.
- Fails if: a block has no such ancestor (message lists route, tag, and text start); a card is inside another card; a `data-card-exempt` value is empty.
- Gaps: Page_Chrome inside `main` carries `data-card-exempt`; `header` and `footer` are outside `main` and are not scanned; the `h1` is excluded by the selector; MUI portals (Dialog) render outside `main`.
- The test imports route lists from the JSON file, so a new route is covered automatically.

### Existing tests kept

`pageHeadings.test.tsx`, `GalleryPage.property.test.tsx`, `NewsCard.test.tsx`, `ContentSection.test.tsx`, the `FeedbackForm` tests, and `smoothLayout.sourceScan.test.ts` keep passing. Tests that fail only because of the new page structure (for example a `li` border assertion) are updated in place.

### Browser checks

- `npm run build` then `npm run layout:check`: all routes, 7 viewports, zero failures.
- One-off Playwright script (temporary, deleted afterwards, preview server stopped): at 1920 x 1080 read the computed `box-shadow`, `transform`, `border-top-width`, and `transition-duration` of a Static_Card at rest and on hover, and of an Interactive_Card (`/biophoton` Research Pillars with `onClick`, or a temporary mount) on hover, with `reducedMotion: 'no-preference'` and `'reduce'`, and with hover emulation off (`hasTouch: true`, `isMobile: true`).
- Visual check at 1920 x 1080 and 375 x 667 of one page per area for white-on-white cards and wrong tone.

## Custom Style Exceptions

| # | Style | Where | Reason MUI cannot express it |
|---|---|---|---|
| X1 | `'&:not(:last-child)': { mb: gap }` on `ContentCard` | `ContentCard.tsx` | `Card` has no margin or gap prop, and the parent layouts differ (Grid items, Stack, plain flow). One rule on the shared component replaces a margin on every page. |
| X2 | `'& > :first-child': { mt: 0 }`, `'& > :last-child': { mb: 0 }` on the card content | `ContentCard.tsx` | Existing blocks (`ContentSection` `my: 3`, `DataTable` `my: 2`) carry their own margins, and `CardContent` has no prop to trim them. |
| X3 | `@media (hover: hover)` and `@media (prefers-reduced-motion: ...)` blocks | `theme.ts` | MUI has no theme option for media-query-scoped hover and motion. They are written once in the Theme, not in `sx`. |
| X4 | `transform: translateY(-2px)` on hover | `theme.ts` `interactive` variant | MUI has no lift or hover-transform prop. |
| X5 | `data-card-exempt` and `data-content-card` attributes | Components and pages | Needed by the structure test; MUI has no equivalent. They have no visual or accessibility effect. |

## Risks

| Risk | Impact | Mitigation |
|---|---|---|
| `/research-team` has 4px spare at 1080px, and each card adds at least 2px border plus padding. | It will exceed 1080px. | Merge heading and table (A8), `dense`, then reclassify to Extended with a recorded reason (Requirement 9.5). |
| `/biophoton` has 1px spare at 2159px. | It will exceed 2160px. | Tighten `sectionSx`, card `dense`, then a recorded `exception` (A11). |
| Darker page tone affects all `background.default` users: Stage, table head, research-links band, funding band, `HeroCarousel` surround. | Looks different; contrast stays above 4.5:1. | Theme test; visual check; owner confirmation (Open question 1). |
| Removing the `li` double-border separators on Home changes visual rhythm. | None for content. | Cards separate the items; gap `SPACING.card.gap`. |
| Cards add vertical scroll on mobile. | Longer pages at 375 x 667. | No horizontal overflow check; `dense` on mobile is not needed because `xs` uses the same tokens. |
| Whole pages are edited by hand (about 75 files). | Missed block. | Coverage test over all routes. |
| Tests edited in place by this feature. | Record in the commit message and here. | List the edited tests under this table after task 8.2. |

## Final measurements (filled in during task 8.2)

| Item | Value |
|---|---|
| `/research-team` height at 1920 x 1080 | 1080 (budget 1080, 0px spare; tightened with `dense` and `SPACING.card.compactGap`) |
| `/biophoton` height at 1920 x 1080 | 2151 (budget 2160, 9px spare; no exception needed) |
| Pages reclassified or given an `exception`, with reason | None. No page was reclassified and no `exception` entry was added. Thin margins: `/biophoton` 2151/2160, `/biophoton/about/history` 1080/1080. `layout-report.json` (455 entries, 7 viewports) shows no horizontal overflow. |
| Tests edited in place | The repo has no commits, so this list comes from file timestamps (everything modified on 17 Dec, after the 16 Dec smooth-layout work). Edited: `src/theme/theme.test.ts` (task 1.3), `src/components/DataTable.test.tsx` and `src/__tests__/biophoton/components.unit.test.tsx` (task 2.4). New: `src/components/ContentCard.test.tsx` (task 2.4), `src/__tests__/contentCards.coverage.test.tsx` (task 5.1). `NewsCard.test.tsx`, `sx.passthrough.test.tsx`, `LayoutComponents.test.tsx`, `pageHeadings.test.tsx`, and `GalleryPage.property.test.tsx` have timestamps from 16 Dec or earlier, so they were not changed by this feature. |
| Fallbacks used (variant typing, other) | None. `variant="interactive"` type-checks on `Card`; the `data-interactive` fallback was not needed. |

### Hover and motion measurements (task 8.1, real browser at 1920 x 1080)

| Case | Result |
|---|---|
| Static card at rest | Shadow `customShadows[1]`, border 1px `rgba(0,0,0,0.12)` |
| Static card on hover | Shadow `customShadows[2]`, no transform, transition 200ms |
| Interactive card on hover | Shadow `customShadows[2]`, `translateY(-2px)`, 200ms |
| `prefers-reduced-motion: reduce` | Transition 0s, transform none. The shadow still changes on hover, instantly (requirements open question 3) |
| Touch (no hover) | No hover change |

### Measured contrast (theme test, task 1.3)

| Pair | Ratio |
|---|---|
| Paper against page tone | 1.110:1 |
| `text.primary` on paper | 20.10:1 |
| `text.primary` on page tone | 18.11:1 |
| `text.secondary` on paper | 12.63:1 |
| `divider` edge against page tone | 1.31:1 |
