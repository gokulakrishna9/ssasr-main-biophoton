# Design Document

## Overview

This design implements `requirements.md` in this folder. It restyles the cards, fonts, and colors of the unified SSASR site from the theme files of the user-supplied Template (`base-v1.0.0`, a Vite + MUI 5 admin dashboard), using only Material UI v5.18. Most of the change is in `src/theme/theme.ts` and one new constants file, `src/theme/templateTokens.ts`. Components then drop hard-coded colors and shadows and read from the theme.

The Template's left navigation and top bar are out of scope (Requirement 1). The `SiteHeader` is not edited, and the theme gets no rule for the components that a later navigation spec will replace. The Stage, Backdrop, and the header, title, and footer budgets from `ssasr-viewport-layout` stay intact.

The earlier draft of this spec used guessed values. They are replaced as follows.

| Earlier guess | Replaced by (Template source) |
|---|---|
| Reference page unreadable (A1) | Template source read directly; A1 withdrawn |
| `shape.borderRadius` 12 | `shape.borderRadius` stays 4; cards, buttons, and papers use 4 x 2.5 = 10px (`Paper.tsx`, `Button.tsx`) |
| Three layered shadows, hover lift | Flat cards: no shadow, no border; one soft shadow (`1px 17px 44px 0px #03022912`) for menus and floating panels (`Paper.tsx`, `shadows.ts`) |
| 200ms hover transitions | None; the Template defines no card or paper transitions |
| Alternating section bands, `SectionBand` | Single Page_Tone `#FAFAFB` page with white cards (`CssBaseline.tsx`, `Paper.tsx`) |
| Georgia headings, Roboto body | Nunito for every variant (`typography.ts`, `index.html`) |
| Guessed heading sizes and line heights | Template heading sizes; SSASR line heights kept (A6) |

## Architecture

### Order of work

1. **Font delivery**: `@fontsource/nunito` and its imports in `src/main.tsx`.
2. **Template_Tokens** (`src/theme/templateTokens.ts`) and **Card_Spacing** (`src/layout/tokens.ts`).
3. **Theme** (`src/theme/theme.ts`): palette, typography, card, paper, button, chip, table, and baseline overrides.
4. **Stage surface** (`src/layout/sx.ts`) and baseline motion guard (`PageLayout`).
5. **Components**: cards, `DataTable`, `HeroCarousel`, hard-coded colors and fonts.
6. **Pages**: card grid gaps, outlined surfaces, white-on-white audit, hard-coded colors.
7. **Verification**: vitest tests, source scan, `layout:check`.

```mermaid
flowchart TD
  F[main.tsx: Nunito imports] --> T
  K[templateTokens.ts + SPACING.card] --> T[theme.ts: palette, typography, overrides]
  T --> S[Stage uses background.default]
  T --> C[Cards, DataTable, HeroCarousel read theme]
  S --> P[Pages: card grids on Page_Tone]
  C --> P
  P --> V[vitest + source scan + layout:check]
```

### What is deliberately not touched

The following stay exactly as they are, so the later navigation and top-bar spec starts from a clean state.

| Item | Why |
|---|---|
| `src/components/SiteHeader.tsx` (links, dropdowns, drawer, sticky shadow, hex colors) | Out of scope; replaced later |
| `MuiDrawer`, `MuiAppBar`, `MuiToolbar`, `MuiList`, `MuiListItemButton`, `MuiListItemIcon`, `MuiListItemText`, `MuiMenuItem` theme entries | Not added; asserted absent by a test |
| `MuiIconButton` size, color, and padding overrides from the Template | The header's menu toggler is an `IconButton`; deferred with the header |
| `tokens` export, `HEADER_BREAKPOINT_PX`, `HEADER_COLLAPSE_QUERY` | The unchanged header reads them |
| `LAYOUT` budgets (140, 100, 120, 2160) and the 1920px Stage width | `ssasr-viewport-layout` |
| MUI default breakpoints | Layout checks and the 1024px collapse assume them (A8) |

## Template Token Mapping

### Colors

Template colors live in `colors.ts` and `palette.ts`. The Template stores its card and page colors in `palette.info.lighter` and `palette.info.main`, which is not idiomatic MUI. The SSASR theme uses `palette.background.paper` and `palette.background.default` for the same values and leaves `palette.info` at the MUI default.

| Role | Template | SSASR theme key | Value |
|---|---|---|---|
| Card and paper surface | `info.lighter` | `background.paper` | `#FFFFFF` |
| Page tone | `info.main`, body background | `background.default` | `#FAFAFB` |
| Body text | `text.primary` | `text.primary` | `#030229` |
| Secondary text, card titles | `text.secondary` | `text.secondary` | `#333333` |
| Disabled text | `text.disabled` | `text.disabled` | `#A1A1AC` |
| Neutrals | `neutral` | `neutral` (new) | light `#E0E5F2`, main `#A1A1AC`, dark `#717178`, darker `#555555` |
| Success, warning | `success.main`, `warning.main` | same keys | `#3A974C`, `#FFD66B` |
| Error | `error` | same key | light `#FF8F6B`, main `#D11A2A`, dark `#A71522` |
| Primary hue | violet `#605BFF` | **not adopted** (brand) | `primary.main` stays `#ff7800` |
| Secondary hue | blue `#5B93FF` | **not adopted** (brand) | `secondary.main` stays `#02706c` |
| Chip and badge tints | `transparent.*` | `transparent.primary`, `transparent.secondary` (new) | `#ff78001a`, `#02706c1a` |

**Brand-color decision (assumption A2, flagged).** The Template's violet and blue are the Template's own identity. SSASR keeps its orange and teal as `primary` and `secondary` because the header, links, buttons, and page title bar use them. The Template palette is adopted for everything else. If the owner prefers the Template hues, the change is two values in `src/theme/templateTokens.ts` and the contrast tests recompute.

Derived value: `primary.dark` is set to `#a64d00`. The MUI auto-derived dark orange (`#cc6000`) gives 4.0:1 on white, below the 4.5:1 minimum for chip text. `#a64d00` gives about 5.7:1 on white and about 5.1:1 on the 10% orange tint. The test in Requirement 12.3 asserts this.

Contrast facts that follow from the new text colors: `#030229` on `#FFFFFF` is about 19.5:1 and `#333333` on `#FAFAFB` is about 12:1. Both are better than the old `#7c7c7c` on white (4.17:1, a documented exception in `theme.test.ts`). That exception entry stays in the test as a record of the old token, because the `tokens` object is kept.

### Typography

| Variant | Template | SSASR value | Decision |
|---|---|---|---|
| `fontFamily` | `Nunito, sans-serif` | `'Nunito', 'Roboto', 'Open Sans', sans-serif` | Template font, with the already-loaded fonts as fallback (A13) |
| h1 | 2.25rem / 700 | 2.25rem / 700 (`sm`+), 2rem (`xs`) | Template |
| h2 | 1.875rem / 700 | 1.875rem / 700, 1.65rem (`xs`) | Template |
| h3 | 1.75rem / 700 | 1.75rem / 700, 1.4rem (`xs`) | Template |
| h4 | 1.5rem / 700 | 1.5rem / 700, 1.2rem (`xs`) | Template |
| h5 | 1.375rem / 700 | 1.375rem / 700, 1.075rem (`xs`) | Template |
| h6 | 1.125rem / 700 | 1.125rem / 700, 1rem (`xs`) | Template |
| subtitle1 | 1rem / 400 | 1rem / 400 | Template (same as the MUI default already in use) |
| subtitle2 | 0.875rem / 500 | 0.875rem / 500 | Template |
| body1 | 1rem / 400 | **1.0625rem** / 400 | **Decision D1**: floor is 1rem; 17px kept because content text was raised on purpose |
| body2 | 0.875rem / 400 | **0.9375rem** / 400 | **Decision D1**: floor is 0.875rem; 15px kept for the same reason |
| caption | 0.75rem / 600 | **0.8125rem** / 600 | **Decision D2**: the 13px minimum text size from the earlier spec wins over 12px |
| button | 1rem / 500 | 1rem / 500 | Template |
| line heights | none set | headings 1.25, body 1.6 | **Decision D3**: kept to protect height budgets (A6) |

The `xs` sizes are the previous SSASR sizes. They are all smaller than the matching `sm`+ size, so the scale stays monotonic.

**Decision D4 (heading fallback, Requirement 3.8).** The Template sizes are larger than the previous SSASR sizes for h3 to h6 (+0.15, +0.15, +0.225, +0.125 rem) and smaller for h1 and h2 (-0.25, -0.125 rem). The adoption is tried first. `layout:check` is the gate. If a page fails because of one heading level, only that level returns to its previous size:

| Level | Adopted (Template) | Fallback (previous SSASR) |
|---|---|---|
| h1 | 2.25rem | 2.5rem |
| h2 | 1.875rem | 2rem |
| h3 | 1.75rem | 1.6rem |
| h4 | 1.5rem | 1.35rem |
| h5 | 1.375rem | 1.15rem |
| h6 | 1.125rem | 1rem |

The result (adopted or fallback, with measured heights) is recorded in the Risks table at the end of task 7.

Heading colors: the Template sets no heading color in `typography.ts`. Headings keep the default `text.primary`. The Template section-card titles use `color="text.secondary"` as a prop, so SSASR card `h6` titles pass that prop (Requirement 6.7).

### Font delivery

`@fontsource/nunito` (version 5.3.1, OFL-1.1, confirmed on the npm registry) is imported in `src/main.tsx` the same way the Roboto and Open Sans packages are:

```ts
import "@fontsource/nunito/400.css";
import "@fontsource/nunito/500.css";
import "@fontsource/nunito/600.css";
import "@fontsource/nunito/700.css";
import "@fontsource/nunito/400-italic.css";
```

Weights 400, 500, 600, and 700 cover the Theme (400 body, 500 buttons and subtitle2, 600 caption and card titles that pass `fontWeight={600}`, 700 headings and chips). The Template's weight 800 (stat values) is not used. The 400 italic covers the italic text in `Quotation`, `PublicationCard`, and `BiophotonHomePage`.

Why self-hosted rather than the Template's Google Fonts link: the project already self-hosts its fonts, so there is no third-party request at page load and a future Content-Security-Policy needs no font origin. No CSP exists today (`nginx.conf` and `security-headers.conf` set none), so either route is allowed. Vite emits the font files under `/assets/` with content-hashed names, which nginx already serves (`location /assets/`), and the base path is handled by Vite (Requirement 10.8).

Fallback (A13): if the package cannot be installed, add the Template's `<link rel="preconnect">` pair and `<link href="https://fonts.googleapis.com/css2?family=Nunito:ital,wght@0,400;0,500;0,600;0,700;1,400&display=swap" rel="stylesheet">` to `index.html` instead. The Font_Stack is the same in both routes.

`layout:check` must measure after fonts have loaded. `scripts/layout-check.mjs` waits for `networkidle` but not for `document.fonts.ready`; task 5.2 adds that wait.

## Theme Changes (`src/theme/theme.ts`)

The existing exports (`tokens`, `HEADER_BREAKPOINT_PX`, `HEADER_COLLAPSE_QUERY`, `theme`, default export) keep their names and values. `tokens` is not edited, because `theme.test.ts` asserts it with `toEqual` and `SiteHeader` reads it.

### New file `src/theme/templateTokens.ts`

```ts
export const CARD_RADIUS_FACTOR = 2.5;            // Paper.tsx, Button.tsx: shape.borderRadius * 2.5
export const customShadows = ["1px 17px 44px 0px #03022912"]; // shadows.ts

export const templateColors = {
  page: "#FAFAFB", paper: "#FFFFFF",
  textPrimary: "#030229", textSecondary: "#333333", textDisabled: "#A1A1AC",
  neutral: { light: "#E0E5F2", main: "#A1A1AC", dark: "#717178", darker: "#555555" },
  success: "#3A974C", warning: "#FFD66B",
  error: { light: "#FF8F6B", main: "#D11A2A", dark: "#A71522" },
} as const;

declare module "@mui/material/styles" {
  interface Theme { customShadows: string[] }
  interface ThemeOptions { customShadows?: string[] }
  interface Palette { neutral: PaletteColor; transparent: { primary: PaletteColor; secondary: PaletteColor } }
  interface PaletteOptions { neutral?: PaletteColorOptions; transparent?: { primary: PaletteColorOptions; secondary: PaletteColorOptions } }
}
```

This file is a TypeScript constants file, not a stylesheet. The brand colors stay in `tokens` in `theme.ts`.

### Palette

```ts
palette: {
  primary:   { main: tokens.accentOrange, dark: "#a64d00", contrastText: "#ffffff" },
  secondary: { main: tokens.accentTeal, contrastText: "#ffffff" },
  error:   { ...templateColors.error, contrastText: "#ffffff" },
  success: { main: templateColors.success },
  warning: { main: templateColors.warning },
  neutral: templateColors.neutral,
  transparent: { primary: { main: "#ff78001a" }, secondary: { main: "#02706c1a" } },
  text: { primary: templateColors.textPrimary, secondary: templateColors.textSecondary, disabled: templateColors.textDisabled },
  background: { default: templateColors.page, paper: templateColors.paper },
  grey: { 900: "#292929", 600: "#777777" },   // footer colors (A12); grey[100] stays the MUI default #f5f5f5
},
customShadows,
```

`grey[100]` is no longer overridden. The MUI default for `grey[100]` is already `#f5f5f5`, so the existing assertion holds without the override.

### Typography

`headingStyle` becomes `{ fontWeight: 700 }` (no `fontFamily`, so headings inherit). `headingSizes` is replaced by a table of `[sm and up, xs]` pairs with the Template values first. `heading()` keeps `lineHeight: 1.25` and the `down("sm")` rule. `body1` and `body2` keep their sizes and line height; `subtitle1`, `subtitle2`, `caption`, and `button` are added as in the table above.

### Component overrides

```ts
MuiCard: {
  defaultProps: { elevation: 0 },
  styleOverrides: { root: ({ theme: t }) => ({
    backgroundColor: t.palette.background.paper,
    borderRadius: t.shape.borderRadius * CARD_RADIUS_FACTOR,
    boxShadow: "none",
  }) },
},
MuiPaper: {
  styleOverrides: {
    rounded: ({ theme: t }) => ({ borderRadius: t.shape.borderRadius * CARD_RADIUS_FACTOR }),
    root: ({ theme: t }) => ({ "&.MuiMenu-paper": { boxShadow: t.customShadows[0] } }),
  },
  variants: [{
    props: { variant: "outlined" },
    style: ({ theme: t }) => ({
      border: "none", boxShadow: "none",
      backgroundColor: t.palette.background.paper,
      borderRadius: t.shape.borderRadius * CARD_RADIUS_FACTOR,
    }),
  }],
},
MuiCardContent: { styleOverrides: { root: ({ theme: t }) => ({
  padding: t.spacing(SPACING.card.padding),
  "&:last-child": { paddingBottom: t.spacing(SPACING.card.padding) },
}) } },
MuiTableCell: { styleOverrides: { head: ({ theme: t }) => ({
  backgroundColor: t.palette.background.default, color: t.palette.text.secondary, fontWeight: 700,
}) } },
MuiButton: {
  defaultProps: { disableElevation: true },
  styleOverrides: {
    root: ({ theme: t }) => ({ borderRadius: t.shape.borderRadius * CARD_RADIUS_FACTOR, textTransform: "none", fontWeight: 500 }),
    containedPrimary:   ({ theme: t }) => ({ color: t.palette.primary.contrastText,   backgroundColor: t.palette.primary.main,   "&:hover": { backgroundColor: t.palette.primary.main } }),
    containedSecondary: ({ theme: t }) => ({ color: t.palette.secondary.contrastText, backgroundColor: t.palette.secondary.main, "&:hover": { backgroundColor: t.palette.secondary.main } }),
    sizeLarge:  ({ theme: t }) => ({ padding: t.spacing(1, 3),         fontSize: t.typography.body1.fontSize }),
    sizeMedium: ({ theme: t }) => ({ padding: t.spacing(0.875, 2.75),  fontSize: t.typography.body2.fontSize }),
    sizeSmall:  ({ theme: t }) => ({ padding: t.spacing(0.875, 2.35),  fontSize: t.typography.caption.fontSize }),
    startIcon: { marginRight: 12 },
    endIcon: { marginLeft: 6 },
  },
  variants: [ /* existing contained primary variant: backgroundColor #ff7800, color #ffffff; padding removed */ ],
},
MuiChip: { styleOverrides: {
  root: { fontWeight: 700, minWidth: 50 },
  sizeSmall:  ({ theme: t }) => ({ height: 28, fontSize: t.typography.caption.fontSize }),
  sizeMedium: ({ theme: t }) => ({ height: 32, fontSize: t.typography.body2.fontSize }),
  filledPrimary:   ({ theme: t }) => ({ color: t.palette.primary.dark,   backgroundColor: t.palette.transparent.primary.main }),
  filledSecondary: ({ theme: t }) => ({ color: t.palette.secondary.main, backgroundColor: t.palette.transparent.secondary.main }),
} },
MuiCssBaseline: { styleOverrides: (t) => ({
  html: { scrollBehavior: "smooth" },
  "@media (prefers-reduced-motion: reduce)": { html: { scrollBehavior: "auto" } },
  body: { fontSize: "1.0625rem", lineHeight: 1.6, fontVariantLigatures: "none", backgroundColor: t.palette.grey[300] },
}) },
```

`MuiButtonBase`, `MuiIconButton` (existing 44px tap-target rules) and `MuiLink` (orange, teal hover) stay as they are.

### Where the design departs from the Template, and why (assumption A7)

| Template behavior | SSASR decision | Reason |
|---|---|---|
| `MuiPaper` root `padding: spacing(3.5)` on every paper | Not adopted. Card padding is on `MuiCardContent` (24px) | A paper padding would also pad `Menu`, `Popover`, `Dialog`, and the header drawer, and would break existing `Paper` usages that set their own `p`. The visible result for cards is the same: padded content inside a rounded white surface |
| Card padding 28px (`spacing(3.5)`) for section cards | 24px (`spacing(3)`, the Template stat-card padding) | Protects the 2160px Extended and 1080px Compact budgets; one value, `SPACING.card.padding` |
| `MuiCard` and `MuiCardContent` padding 0 | `MuiCard` has no padding rule; `MuiCardContent` carries the padding | Equivalent outcome without a padded outer surface |
| `MuiCardMedia` `img` radius 10px on all images | Not set in the theme. Card `overflow: hidden` (MUI default) clips full-bleed images to the card radius; standalone images get Card_Radius through `sx` | Rounding all four corners of a full-bleed top image would leave rounded bottom corners against the card text |
| `MuiButton` `text` variant: `text.secondary` color, `background: transparent !important` | Not adopted | SSASR text buttons act as links ("View all photos") and keep the primary color; `!important` removes hover feedback |
| Contained button `color: info.light` | `primary.contrastText` (`#ffffff`) | `info.light` is not set in the Template palette, so it resolves to an auto-generated near-white |
| `CssBaseline` `*, *::before, *::after { margin: 0; padding: 0 }` | Not adopted | Would remove paragraph margins, list padding, and `address` margins on every page and change every page height |
| `MuiIconButton` paddings and font sizes | Not adopted | The header toggler is an `IconButton`; deferred with the header |
| `MuiLink` `underline: 'none'` with a router behavior | Not adopted | SSASR links already route through `RouterLink`; removing underlines weakens link affordance in body text |
| `MuiPaginationItem`, `MuiDivider` margins | Not adopted | No pagination in SSASR; Divider margins would shift section heights |
| `MuiChip` `textTransform: capitalize` | Not adopted | It would change the displayed case of content labels |
| Custom breakpoints (580, 860, 1160, 1420) | Not adopted (A8) | Layout checks and the 1024px collapse assume MUI defaults |
| Hover feedback on contained buttons | Same background on hover, as in the Template | Source of truth; one-line change in `containedPrimary` and `containedSecondary` if a darker hover is wanted later |

## Card Spacing (`src/layout/tokens.ts`)

```ts
export const SPACING = {
  card: { gap: 3.75, padding: 3, compactGap: 3, compactPadding: 2 },
} as const;
```

`gap` 3.75 is the Template grid `spacing` (30px). `padding` 3 is the Template stat-card padding (24px). `compactGap` and `compactPadding` are not Template values; they are the budget escape hatch for Compact pages (assumption A9). `LAYOUT` is unchanged and `SPACING` is re-exported from `src/layout/index.ts`.

## Surfaces

### Stage and page tone

`src/layout/sx.ts` `stageSx` changes `bgcolor: 'background.paper'` to `'background.default'`. This is a color-only change; the Stage width, height rules, flex layout, and 1920px box shadow are untouched, so the `ssasr-viewport-layout` budgets do not move. The Backdrop (`grey.300`) is untouched. White cards now sit on `#FAFAFB`, as in the Template.

The unchanged `SiteHeader` keeps its explicit white background. The footer keeps its dark background. The page title bar keeps its orange bar.

White-on-white audit: a card on a `background.paper` or `#fff` wrapper has no visible edge. Tasks 4.1 and 4.2 search `src/pages` and `src/components` for `bgcolor` values of `background.paper`, `#fff`, and `#ffffff` around card content, and change those wrappers to `background.default` or remove them.

Visual separation between a white card and `#FAFAFB` is a difference of about 1.04:1. The Template accepts this for its cards. Cards are not interactive containers, so WCAG 1.4.11 (non-text contrast) does not require a boundary, and all card content keeps its own contrast.

### Cards in the component library

| Component | Change |
|---|---|
| `NewsCard` | Root `Box` becomes `Card`; content moves inside `CardContent`; the floated 130px image keeps its float and gets Card_Radius through `sx`; `#2b2b2b` becomes `text.secondary` |
| `BiophotonNewsCard`, `ResearcherCard` | Remove `elevation={2}`; title `h6` gets `color="text.secondary"`; everything else unchanged |
| `ResearchCard` | Keep the optional `elevation` prop for callers but stop defaulting it to a shadow; title `h6` gets `color="text.secondary"` |
| `PublicationCard` | `Paper variant="outlined"` stays; the Theme variant makes it a flat Card_Surface; `sx` keeps `p: 2, mb: 2` |
| `DataTable` | `TableContainer component={Paper}` becomes `component={Card}`; `headCellSx` and `bodyCellSx` lose hex colors (head fill and weight come from `MuiTableCell`; borders use `divider`); columns and `sx` pass-through unchanged |
| `HeroCarousel` | Caption panel: `bgcolor background.paper`, `borderRadius` Card_Radius, `boxShadow` `customShadows[0]` from `md` up; `CONTROL_COLOR` and `#474747` become `text.secondary`; autoplay, ARIA, and slide heights unchanged |
| `EmblaCarousel` (BioPhoton) | `theme.shadows[8]` image shadow stays an MUI token; `borderRadius` stays `shape.borderRadius * 2`, changed to `shape.borderRadius * CARD_RADIUS_FACTOR` so images match Card_Radius |

Pages that render `Paper variant="outlined"` or `Card variant="outlined"` (the BioPhoton About, Facilities, Collaborate, Contact, and Fund pages and `BiophotonHomePage`) need no per-file card edit: the Theme `outlined` variant gives them the Card_Surface. Their `sx` values for `p`, `height`, and `mb` stay.

Card grids use `Grid spacing={SPACING.card.gap}`. Where a Compact page would exceed 1080px, the page uses `compactGap` and passes `'& .MuiCardContent-root': { p: SPACING.card.compactPadding }` through `sx`.

### Hard-coded values replaced

| Literal | Replacement | Rendered color |
|---|---|---|
| `#ff7800` | `primary.main` | unchanged |
| `#02706c` | `secondary.main` | unchanged |
| `#2b2b2b` | `text.secondary` | `#333333` (Template) |
| `#7c7c7c` | `text.primary` | `#030229` (Template) |
| `#f5f5f5` | `background.default` | `#FAFAFB` (Template) |
| `#ddd` | `divider` | MUI default divider |
| `#fff`, `#ffffff` | `background.paper` (surfaces) or `common.white` (text and icons on color) | unchanged |
| `#474747` | `text.secondary` | `#333333` |
| `#292929` | `grey.900` | unchanged |
| `#777777` | `grey.600` | unchanged |
| `0 0 12px rgba(0,0,0,0.2)` (`HeroCarousel`) | `customShadows[0]` | Template shadow |
| `fontFamily: 'Open Sans'` (`SectionTitle`, `SiteFooter`) | `'inherit'` | Nunito stack |
| `#f5f5f5` band with inset shadow (`HomePage` research-links) | `bgcolor: 'background.default'`, inset shadow removed | `#FAFAFB`, flat |

`SiteHeader` is skipped (out of scope). Its entry in the source scan allow-list carries the reason "replaced by the navigation and top-bar spec".

## Components and Interfaces

| Item | Kind | Interface |
|---|---|---|
| `src/theme/templateTokens.ts` | new | `CARD_RADIUS_FACTOR`, `customShadows`, `templateColors`, type augmentation |
| `src/theme/theme.ts` | modified | Same exports. Adds palette, typography, `customShadows`, and component overrides |
| `src/layout/tokens.ts` | modified | Adds `SPACING`. `LAYOUT` unchanged |
| `src/layout/sx.ts` | modified | `stageSx` background token |
| `src/main.tsx` | modified | Nunito imports |
| `package.json` | modified | `@fontsource/nunito` dependency |
| `NewsCard`, `BiophotonNewsCard`, `ResearcherCard`, `ResearchCard`, `PublicationCard`, `DataTable`, `HeroCarousel`, `EmblaCarousel` | modified | Same props, see the table above |
| `SectionTitle`, `SiteFooter`, `PageLayout`, `FeedbackForm`, `ContentSection`, `Quotation`, `ContactDetails`, `PageTitle`, `PageShell`, `SectionHeading` | modified where they hold hex colors, fonts, or the back-to-top scroll | Same props |
| `SiteHeader` | **not modified** | Out of scope |
| `scripts/layout-check.mjs` | modified | Waits for `document.fonts.ready` before measuring |

## Data Models

No data model changes. `src/data` is not touched, and components still receive content through props only.

## Custom Style Exceptions (Requirement 11.3)

| # | Where | Style | Why MUI cannot express it with theme, props, or plain `sx` values |
|---|---|---|---|
| E1 | Theme `MuiCssBaseline` | `@media (prefers-reduced-motion: reduce)` rule that sets `scroll-behavior: auto` | `theme.breakpoints` covers width only, and MUI has no helper for the motion preference. It is a rule inside the theme, not a stylesheet |
| E2 | Theme `MuiPaper` root | `'&.MuiMenu-paper'` selector | Targets the paper that MUI `Menu` renders. This is the Template's own selector and has no prop equivalent |
| E3 | `EvidenceMaturityLabel` | Hex colors for evidence levels | The colors carry meaning (grey, blue, orange, green) with no palette slot of the same contrast. Allow-listed in the source scan (A10) |
| E4 | `ContentSection` | `columnCount`, `columnGap`, `breakInside` | Existing exception from `ssasr-viewport-layout`; MUI has no multi-column component. Unchanged |
| E5 | `src/layout/sx.ts` | `@media (min-width:1920px)` Stage shadow | Existing exception from `ssasr-viewport-layout`. Unchanged |
| E6 | `SiteHeader` | Hex colors and shadows | Out of scope; recorded so the source scan can name it. Removed by the navigation and top-bar spec |
| E7 | `index.html` (fallback only) | Google Fonts `<link>` | Used only if `@fontsource/nunito` cannot be installed (Requirement 4.4) |

## Why Property-Based Testing Does Not Apply

This feature changes presentation: theme values, component styling, and fonts. It has no parser, serializer, or data transformation with a meaningful "for all inputs" statement, and rendering and layout cannot be property-tested in jsdom. The pure parts (theme values, token constants, contrast ratios) are fixed values that example tests check exactly. Verification relies on example-based unit tests, a source scan, and the browser-based Layout_Check.

## Error Handling

- **Nunito fails to load** (offline, blocked): the Font_Stack falls back to Roboto, then Open Sans, then `sans-serif`. `@fontsource` uses `font-display: swap`, so text stays visible.
- **Missing `matchMedia`** (jsdom, old browsers): the back-to-top helper treats it as not reduced, as `HeroCarousel` already does.
- **A Template heading size or font metric pushes a page over its budget**: `layout:check` fails and names the route and height. Fix in this order: reduce card gap and padding on that page (Requirement 6.9); return the responsible heading level to its previous size (Requirement 3.8); reclassify the page as Extended with a recorded reason.
- **A hard-coded color or font added later**: the source scan fails and names the file and value.

## Testing Strategy

Property-based testing is not used (see the section above). The tests are example-based.

| Level | What | Where |
|---|---|---|
| Unit (theme) | Palette values (Requirement 2); typography family, sizes, weights, and kept line heights (Requirement 3); `MuiCard` defaults and override output; `MuiPaper` `outlined` variant, `rounded`, and menu shadow; `MuiCardContent` padding from `SPACING.card.padding`; `MuiTableCell` head; `MuiButton` defaults, size paddings, contained colors, and the contained-primary variant without padding; `MuiChip` sizes and filled colors; `MuiCssBaseline` `html` smooth scroll, reduced-motion rule, and ligatures; breakpoints unchanged | `src/theme/theme.test.ts` (extended) |
| Unit (theme scope) | `theme.components` has no entry for the Out_Of_Scope_Chrome components; `MuiButtonBase` and `MuiIconButton` output unchanged | `src/theme/theme.test.ts` |
| Unit (contrast) | `text.primary` and `text.secondary` on `background.paper` and `background.default`; `primary.dark` and `secondary.main` on their 10% tints; white on `secondary.main`; all at least 4.5:1. The existing documented exceptions stay | `src/theme/theme.test.ts` |
| Unit | `SPACING.card` values; `CARD_RADIUS_FACTOR` and `customShadows[0]`; `stageSx` uses `background.default` | `src/layout/tokens.test.ts`, `src/layout/sx.test.ts`, `src/theme/theme.test.ts` |
| Component | Each card root has class `MuiCard-root`, keeps `data-testid` and heading level; `DataTable` renders in a card; back-to-top uses `behavior: 'auto'` when `matchMedia` reports reduce, else `'smooth'` | existing card, `DataTable`, and `LayoutComponents` tests, updated |
| Source scan | No Hard_Coded_Color in `src/components` or `src/pages` outside the allow-list (E3, E6); no hard-coded `fontFamily`; no `.css` file under `src`; `src/main.tsx` imports the five Nunito files | `src/__tests__/smoothLayout.sourceScan.test.ts` |
| Existing | All current tests. Those asserting intentionally changed values (palette text and background, heading font family and weight, the contained-primary padding, the Stage background) are updated in place and listed in the Risks table | unchanged locations |
| Browser | `layout:check --assert` over all routes and 7 viewports, after `document.fonts.ready` | `scripts/layout-check.mjs` |

Pixel appearance, font rendering, and flat-card edges are not measurable in jsdom. Heights and overflow are proven by `layout:check`. The visual result is reviewed by eye at 1920 x 1080 and 375 x 667 with a card page, a table page, and the Home page.

## Risks and Open Points

| Risk | Handling |
|---|---|
| Nunito metrics and the larger h3 to h6 sizes add height to Compact pages (`/research-team` has 4px of margin). | Offset order in Error Handling (card gap and padding, then heading fallback D4, then reclassification). `layout:check --assert` is the gate. |
| Nunito widths change the unchanged header's nav text. The header budget (140px) and the 1024px collapse are fixed. | `layout:check` covers the header height and overflow at all 7 viewports. `SiteHeader` is not edited in this spec. If the header budget fails, the task stops, records the route, viewport, and heights, and asks the user whether to accept a header edit or to fall back to the previous font for the header only. |
| `text.primary` darkens body text (`#7c7c7c` to `#030229`) across the site. | Intended Template change (Requirement 9.4). Contrast improves from 4.17:1 to about 19.5:1. |
| Flat white cards on `#FAFAFB` are subtle. | Matches the Template. Non-interactive; see Surfaces. |
| Cards or papers sitting on a white wrapper lose their edge. | White-on-white audit in tasks 4.1 and 4.2. |
| Button size paddings replace the `8px 12px` padding; buttons get wider. | Intended (Requirement 7.4). Test updated; `layout:check` verifies pages with buttons. |
| Contained buttons give no hover color change (Template behavior). | Recorded; one-line change if a darker hover is wanted. |
| `theme.test.ts` asserts palette text and background values, Georgia headings, and the `8px 12px` padding. | Those assertions are updated in place to the new values, with the old values noted in the commit message. `tokens` is not edited, so the token and contrast-exception tests stay valid. |
| `ssasr-visual-parity` chose Roboto and Georgia to match the live site. | Superseded for fonts and text colors by the user's instruction to use the Template. Recorded here; that spec's files are not edited. |
| Brand-color decision (A2) may differ from the owner's wish. | Flagged. Two values in `templateTokens.ts` and `theme.ts` change it. |

### Verification record (task 7.2)

Measured with `npm run build` then `npm run layout:check` (455 measurements, 0 failures, 0 horizontal overflow), read from `layout-report.json` at 1920 x 1080.

**Heading fallback (D4).** None used. All six levels kept the Template sizes (h1 2.25rem, h2 1.875rem, h3 1.75rem, h4 1.5rem, h5 1.375rem, h6 1.125rem), so there is no page, level, or before/after height to record.

**Reclassification.** None. `scripts/layout-inventory.json` and the inventory rows in `.kiro/specs/ssasr-viewport-layout/design.md` are unchanged, because every route passes `--assert` with its current class.

| Item at 1920 x 1080 | Height (px) | Budget (px) |
|---|---|---|
| `/` document (Extended) | 1827 | 2160 |
| `/biophoton` document (Extended) | 2159 | 2160 (1px margin) |
| `/research-team` document (Compact) | 1080 | 1080 (the Stage minimum; content area 868px between header and footer) |
| Header (all routes) | 104 | 140 |
| Title bar (routes that have one, e.g. `/about`) | 91 | 100 |
| Footer (all routes) | 108 | 120 |

`/biophoton` has 1px of margin, so any added content or font change there needs a re-check. `/research-team` still fits at 1080px.

**Tests edited or added for this spec** (tasks 1.4, 2.4, 4.3, 5.1; identified from file timestamps, since the project has no git commits yet):

- Task 1.4: `src/theme/theme.test.ts` (palette, typography, component overrides, contrast, out-of-scope absence, `grey[100]` default, heading family and weight, contained-primary padding), `src/layout/tokens.test.ts` (`SPACING.card`).
- Task 2.4: `src/components/NewsCard.test.tsx`, `src/components/DataTable.test.tsx`, `src/components/HeroCarousel.test.tsx`, `src/components/LayoutComponents.test.tsx` (back-to-top motion), `src/components/sx.passthrough.test.tsx`, `src/layout/sx.test.ts` (Stage `background.default`), `src/__tests__/biophoton/components.unit.test.tsx` (`MuiCard-root`).
- Task 4.3: `src/pages/pageHeadings.test.tsx`, `src/pages/GalleryPage.property.test.tsx`.
- Task 5.1 (new): `src/__tests__/smoothLayout.sourceScan.test.ts`.

## Rollout Order

1. Font package, `templateTokens.ts`, `SPACING.card`, and the theme with its unit tests.
2. Stage surface, baseline motion guard, and back-to-top.
3. Cards, `DataTable`, `HeroCarousel`, and hex and font replacement in shared components.
4. Pages: card grid gaps, white-on-white audit, hex replacement.
5. Source scan and `layout-check.mjs` font wait.
6. Verification: type check, tests, build, `layout:check`, inventory updates, and the Risks table with measured heights.
