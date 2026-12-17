# Requirements Document

## Introduction

This feature restyles the cards, fonts, and colors of the unified SSASR site by taking them from a real template supplied by the user: the Vite + MUI 5 admin dashboard in `base-v1.0.0` (the Template). The Template theme files are the source of truth for card styling, typography, and the color palette. They replace the generic values chosen in the earlier draft of this spec (a 12px radius, three layered shadows, 200ms hover transitions, a lift on hover, alternating section bands, and a guessed type scale).

The work is theme-level first. It is built on Material UI (`@mui/material` v5.18) in this order: the theme in `src/theme/theme.ts` (palette, typography, shape, shadows, component `styleOverrides`, `variants`, and `defaultProps`), then component props, then `sx`. Only styling approach and design tokens are taken from the Template. No Template text, images, data, or markup is copied.

### Scope

In scope: card surfaces, fonts, and colors, defined at theme level and applied to the existing components and pages.

**Out of scope for this spec: the Template's left navigation (the sidebar and its `Drawer`) and the Template's top bar (header, `AppBar`, `Toolbar`).** The user will adopt both in a later spec. This spec leaves the SSASR `SiteHeader` (top bar, navigation links, dropdown menus, and the mobile navigation drawer) unchanged, adds no sidebar, and adds no theme rule that targets those components, so the later spec can replace them without undoing anything done here. The Stage, the Backdrop, and the header, title, and footer height budgets from `ssasr-viewport-layout` stay intact.

### Current state (observed in the code)

- The theme (`src/theme/theme.ts`) sets the palette (orange `#ff7800`, teal `#02706c`, `text.primary` `#7c7c7c`, `text.secondary` `#2b2b2b`, `background.default` and `background.paper` `#ffffff`), bold Georgia headings (h1 2.5rem to h6 1rem), Roboto body text (`body1` 1.0625rem, `body2` 0.9375rem, both with line height 1.6), tap-target overrides below `md`, link colors, and one contained-primary button variant with padding `8px 12px`. It sets no `shape`, no `customShadows`, and no card, paper, chip, or table overrides.
- Fonts are self-hosted through `@fontsource/roboto` and `@fontsource/open-sans`, imported in `src/main.tsx`. `src/components/SectionTitle.tsx` and `src/components/SiteFooter.tsx` hard-code `Open Sans`. No Content-Security-Policy header is set in `nginx.conf` or `security-headers.conf`.
- Card-like surfaces are mixed: `NewsCard` is a plain `Box`; `BiophotonNewsCard`, `ResearcherCard`, and `ResearchCard` are MUI `Card` elements with an explicit `elevation` of 2; `PublicationCard` and many BioPhoton pages use `Paper variant="outlined"` or `Card variant="outlined"`; `DataTable` is a `TableContainer` rendered as a default `Paper`.
- Many components and pages hard-code colors (`#ff7800`, `#2b2b2b`, `#7c7c7c`, `#f5f5f5`, `#ddd`, `#fff`, `#474747`) and one-off shadows (`0 0 12px rgba(0,0,0,0.2)` in `HeroCarousel`, `0 0 25px rgba(0,0,0,0.1)` in `SiteHeader`).
- The Stage is `background.paper` (white) on a `grey.300` Backdrop (`src/layout/sx.ts`).
- The Stage, Backdrop, `PageContainer`, header and footer budgets, and `scripts/layout-check.mjs` from `ssasr-viewport-layout` are in place. Some Compact pages have little spare height (for example `/research-team` is 4px under 1080px).

### Template findings used by this spec

| Area | Template value (source file) |
|---|---|
| Font | Nunito, then `sans-serif`; loaded from Google Fonts in `index.html` (`typography.ts`, `index.html`) |
| Type scale | h1 2.25rem, h2 1.875rem, h3 1.75rem, h4 1.5rem, h5 1.375rem, h6 1.125rem, all weight 700; subtitle1 1rem/400; subtitle2 0.875rem/500; body1 1rem/400; body2 0.875rem/400; caption 0.75rem/600; button 1rem/500 (`typography.ts`) |
| Text colors | `text.primary` `#030229`, `text.secondary` `#333333`, `text.disabled` `#A1A1AC` (`palette.ts`, `colors.ts`) |
| Surfaces | Card and paper `#FFFFFF`, page body `#FAFAFB` (`palette.ts` `info.lighter` and `info.main`; `CssBaseline.tsx`) |
| Neutrals | light `#E0E5F2`, main `#A1A1AC`, dark `#717178`, darker `#555555` (`colors.ts`) |
| Status | success `#3A974C`; warning `#FFD66B`; error `#D11A2A` (light `#FF8F6B`, dark `#A71522`) |
| Tints | 10% alpha tints such as `#605bff1a`, `#3a974c1a` used for chips and icon badges (`colors.ts`) |
| Paper and Card | Paper radius `shape.borderRadius * 2.5` (10px), `boxShadow: none`, no border, white on the `#FAFAFB` page; menu paper shadow `1px 17px 44px 0px #03022912`; `MuiCard` and `MuiCardContent` padding 0; `CardMedia` image radius 10px (`Paper.tsx`, `Card.tsx`, `CardContent.tsx`, `CardMedia.tsx`) |
| Card usage | Section card: Paper with an `h6` title in `text.secondary`; stat card: Paper `p=3`, centered column, spacing 2.5; card grid `spacing={3.75}` (30px) (`top-selling`, `top-cards`) |
| Buttons | `disableElevation`, radius 10px, `textTransform` none, weight 500; contained primary uses `primary.main` with the same color on hover; sizes large `8px 24px`, medium `7px 22px`, small `7px 18.8px`; start icon margin 12 (`Button.tsx`) |
| Chips | Weight 700, minimum width 50, heights 28 and 32, tinted fill with matching text (`Chip.tsx`) |
| Baseline | `html` `scroll-behavior: smooth`; `body` `font-variant-ligatures: none` and page color `#FAFAFB`; `margin` and `padding` reset on every element (`CssBaseline.tsx`) |
| Breakpoints | Custom: sm 580, md 860, lg 1160, xl 1420 (`theme.ts`) |

## Assumptions

| # | Assumption or decision | Affects |
|---|---|---|
| A1 | The earlier assumption that the reference site could not be read is withdrawn. The Template source in `base-v1.0.0` was read directly, and every numeric token in this spec traces to a Template file named in the table above. | All |
| A2 | **Brand-color decision (flagged, change here if the owner disagrees).** The SSASR brand colors stay as `palette.primary` (orange `#ff7800`) and `palette.secondary` (teal `#02706c`), because they carry the SSASR identity and the nav, buttons, and links already use them. The Template palette is adopted for text, surfaces, neutrals, and status colors. The Template violet and blue primary and secondary hues are not adopted. | Req 2, 7 |
| A3 | All typography, headings included, uses Nunito, as in the Template. This replaces the Georgia headings. | Req 3 |
| A4 | **Body-size decision.** The Template `body1` of 1rem is the minimum body size. The current `body1` of 1.0625rem (17px) is above that minimum, was raised on purpose when content text was increased, and is kept. The current `body2` of 0.9375rem is kept for the same reason (the Template uses 0.875rem). The Template `caption` of 0.75rem is replaced by 0.8125rem so that no text falls below the 13px minimum of the earlier spec. | Req 3 |
| A5 | The Template heading sizes are adopted at `sm` and above. The existing smaller `xs` heading sizes stay, because the Template has no small-screen scale. If a Template size breaks a page height budget, that heading level returns to its previous size and the reason is recorded (Requirement 3.8). | Req 3 |
| A6 | The Template sets no line heights. The existing SSASR line heights (headings 1.25, body 1.6) are kept to protect the height budgets. | Req 3 |
| A7 | The Template `Paper` padding of 28px on every paper, the global `margin` and `padding` reset, the `IconButton` size overrides, and the `text`-variant button color are not adopted (reasons in `design.md`). Card padding is set on `CardContent` at 24px, the Template stat-card padding. | Req 5, 7, 8 |
| A8 | The SSASR breakpoints stay at the MUI defaults (xs 0, sm 600, md 900, lg 1200, xl 1536). The Template breakpoints (580, 860, 1160, 1420) are not adopted, because the layout checks and the 1024px header collapse assume the MUI defaults. | Req 1 |
| A9 | Compact pages must still fit 1080px. Where Template values add height to a Compact page, spacing is reduced on that page, or the page is reclassified Extended with a recorded reason. Content is never removed. | Req 6, 10 |
| A10 | The semantic evidence-level colors in `EvidenceMaturityLabel` carry meaning and stay as a recorded exception to the no-hard-coded-hex rule. | Req 9 |
| A11 | Table header styling is derived from Template tokens (page tone fill, `text.secondary`, weight 700). The Template theme has no table override outside its data grid, which was not read. | Req 5 |
| A12 | The footer dark colors (`#292929` background, `#777777` text) have no Template equivalent and are preserved as `palette.grey[900]` and `palette.grey[600]`. | Req 9 |
| A13 | Nunito is self-hosted through `@fontsource/nunito`, matching how Roboto and Open Sans are already delivered. The npm registry is reachable (version 5.3.1, OFL-1.1) and no Content-Security-Policy is set. If the install is impossible in an environment, the fallback is the Template's Google Fonts `<link>` in `index.html`. | Req 4 |

## Glossary

- **Application**: The unified SSASR React application in `ssasr-unified`.
- **Template**: The Vite + MUI 5 dashboard in `base-v1.0.0`, used only as a source of styling approach and design tokens.
- **Theme**: The single MUI theme exported from `src/theme/theme.ts`.
- **Template_Tokens**: The constants in `src/theme/templateTokens.ts`: Template colors, `customShadows`, and `CARD_RADIUS_FACTOR`.
- **Page_Tone**: The Template page color `#FAFAFB`, exposed as `palette.background.default`.
- **Card_Surface**: A white (`palette.background.paper`), borderless, flat (no box shadow) rounded surface rendered by a MUI `Card`, or by a `Paper` with `variant="outlined"`.
- **Card_Radius**: `theme.shape.borderRadius * CARD_RADIUS_FACTOR`, which is 4 x 2.5 = 10px.
- **Card_Spacing**: The card spacing values in `SPACING.card` in `src/layout/tokens.ts`, in `theme.spacing` units: `gap` 3.75, `padding` 3, `compactGap` 3, `compactPadding` 2.
- **Brand_Colors**: Orange `#ff7800` (`palette.primary`) and teal `#02706c` (`palette.secondary`).
- **Font_Stack**: `'Nunito', 'Roboto', 'Open Sans', sans-serif`.
- **Heading_Scale**: The font sizes of h1 to h6 from `sm` upward, with the smaller `xs` sizes unchanged.
- **Out_Of_Scope_Chrome**: The `SiteHeader` component (top bar, navigation links, dropdown menus, mobile navigation drawer) and the MUI components `MuiDrawer`, `MuiAppBar`, `MuiToolbar`, `MuiList`, `MuiListItemButton`, `MuiListItemIcon`, `MuiListItemText`, and `MuiMenuItem`.
- **Stage**: The 1920px page frame from `ssasr-viewport-layout`.
- **Backdrop**: The grey area around the Stage on screens wider than 1920px.
- **Layout_Check**: The command `npm run layout:check`, which measures every route at 7 viewports in real Chrome and asserts the height budgets from `ssasr-viewport-layout`.
- **Compact_Page**: A page classified `C` in `scripts/layout-inventory.json` (at most 1080px high at 1920 x 1080).
- **Extended_Page**: A page classified `E` in `scripts/layout-inventory.json` (at most 2160px high at 1920 x 1080, or a recorded exception).
- **Hard_Coded_Color**: A literal hex color (`#rgb` or `#rrggbb`) or `rgb()` or `rgba()` value in a component or page source file.
- **Custom_Style_Exception**: A style that MUI theme, props, or `sx` cannot express, recorded with a reason in the design.
- **Reduced_Motion**: The browser setting `prefers-reduced-motion: reduce`.
- **Visitor**: A person using a web browser to view the Application.

## Requirements

### Requirement 1: Template as Source of Truth and Scope Boundary

**User Story:** As the site owner, I want the Template to drive card, font, and color styling while the navigation and header stay untouched, so that I can adopt the Template navigation and top bar in a later spec without rework.

#### Acceptance Criteria

1. THE Application SHALL take every design token in Requirements 2 to 8 from the Template files listed in the Template findings table, and SHALL copy no Template text, image, data, or markup.
2. THE Application SHALL leave the markup, behavior, colors, and shadows of the Out_Of_Scope_Chrome unchanged, except that text in it inherits the Theme font.
3. THE Theme SHALL define no `styleOverrides`, `variants`, or `defaultProps` for `MuiDrawer`, `MuiAppBar`, `MuiToolbar`, `MuiList`, `MuiListItemButton`, `MuiListItemIcon`, `MuiListItemText`, or `MuiMenuItem`.
4. THE Application SHALL add no sidebar and no Template navigation component.
5. THE Theme SHALL keep the MUI default breakpoint values (xs 0, sm 600, md 900, lg 1200, xl 1536) and SHALL keep the 1024px header collapse breakpoint as a separate constant.
6. THE Application SHALL keep the Stage, the Backdrop, `PageContainer`, and the budgets of 140px (header), 100px (page title), and 120px (footer) at 1920 x 1080.
7. THE Theme SHALL keep the exported `tokens` object, `HEADER_BREAKPOINT_PX`, and `HEADER_COLLAPSE_QUERY` unchanged, so the unchanged `SiteHeader` keeps working.

### Requirement 2: Palette from the Template

**User Story:** As a Visitor, I want readable text on clean surfaces, so that pages are easy to read and consistent.

#### Acceptance Criteria

1. THE Theme SHALL set `palette.text.primary` to `#030229`, `palette.text.secondary` to `#333333`, and `palette.text.disabled` to `#A1A1AC`.
2. THE Theme SHALL set `palette.background.default` to `#FAFAFB` and `palette.background.paper` to `#FFFFFF`.
3. THE Theme SHALL add `palette.neutral` with `light` `#E0E5F2`, `main` `#A1A1AC`, `dark` `#717178`, and `darker` `#555555`.
4. THE Theme SHALL set `palette.success.main` to `#3A974C`, `palette.warning.main` to `#FFD66B`, and `palette.error` to `light` `#FF8F6B`, `main` `#D11A2A`, and `dark` `#A71522`, and SHALL keep `palette.error.contrastText` as `#ffffff`.
5. THE Theme SHALL keep `palette.primary.main` as `#ff7800` and `palette.secondary.main` as `#02706c` (Brand_Colors, assumption A2), SHALL set `palette.primary.dark` to `#a64d00` so that primary-colored chip text reaches a contrast of at least 4.5:1, and SHALL keep `palette.primary.contrastText` and `palette.secondary.contrastText` as `#ffffff`.
6. THE Theme SHALL add `palette.transparent.primary.main` as `#ff78001a` and `palette.transparent.secondary.main` as `#02706c1a`, the Template's 10% tint pattern applied to the Brand_Colors.
7. THE Theme SHALL set `palette.grey[900]` to `#292929` and `palette.grey[600]` to `#777777`, so that the footer reads its colors from the palette (assumption A12).
8. THE Theme SHALL provide text on `background.paper` and on `background.default` with a contrast ratio of at least 4.5:1 for `text.primary` and `text.secondary`.
9. THE Application SHALL keep the documented Brand_Colors contrast exceptions (orange on white 2.65:1 and white on orange 2.65:1) unchanged.

### Requirement 3: Typography from the Template

**User Story:** As a Visitor, I want one clear, consistent type family and scale, so that pages are easy to scan.

#### Acceptance Criteria

1. THE Theme SHALL set `typography.fontFamily` to the Font_Stack, and h1 to h6 SHALL inherit that family (the Georgia heading family is removed).
2. THE Theme SHALL set the Heading_Scale to h1 2.25rem, h2 1.875rem, h3 1.75rem, h4 1.5rem, h5 1.375rem, and h6 1.125rem at `sm` and above, each with `fontWeight` 700.
3. THE Theme SHALL keep the existing `xs` heading sizes (h1 2rem, h2 1.65rem, h3 1.4rem, h4 1.2rem, h5 1.075rem, h6 1rem) at viewports narrower than `sm`.
4. THE Theme SHALL set `subtitle1` to 1rem and weight 400, `subtitle2` to 0.875rem and weight 500, `caption` to 0.8125rem and weight 600, and `button` to 1rem and weight 500.
5. THE Theme SHALL keep `body1` at 1.0625rem and `body2` at 0.9375rem, both weight 400 (assumption A4), so that body text stays at or above the Template minimum of 1rem for `body1` and 0.875rem for `body2`.
6. THE Theme SHALL keep the heading line height of 1.25, the body line height of 1.6, `typography.fontSize` of 14, and the `MuiCssBaseline` body font size of 1.0625rem (assumption A6).
7. THE Application SHALL keep every text size at or above 13px and body text at or above 14px at every viewport.
8. IF the Layout_Check fails because a Template heading size adds height, THEN THE Application SHALL return only the responsible heading level to its previous size (h1 2.5rem, h2 2rem, h3 1.6rem, h4 1.35rem, h5 1.15rem, h6 1rem) and SHALL record the page, the level, and the measured heights in `design.md`.
9. THE Application SHALL replace each hard-coded `fontFamily` in `SectionTitle` and `SiteFooter` with the Theme font.

### Requirement 4: Font Delivery

**User Story:** As a Visitor, I want the Nunito font to load reliably, so that text looks the same on every device.

#### Acceptance Criteria

1. THE Application SHALL add `@fontsource/nunito` to `package.json` dependencies.
2. THE Application SHALL import the Nunito weights 400, 500, 600, and 700, and the 400 italic style, in `src/main.tsx` next to the existing font imports.
3. THE Font_Stack SHALL list `'Roboto'` and `'Open Sans'` after `'Nunito'` as fallbacks, and SHALL end with `sans-serif`.
4. WHERE `@fontsource/nunito` cannot be installed, THE Application SHALL load Nunito through the Template's Google Fonts `<link>` in `index.html` instead, with `rel="preconnect"` hints and `display=swap`.
5. THE Application SHALL add no CSS file and no UI library for fonts.
6. THE Application SHALL keep the existing Roboto and Open Sans imports, so that the fallback fonts render while Nunito loads.

### Requirement 5: Card Surfaces in the Theme

**User Story:** As a Visitor, I want cards that look the same everywhere, so that content blocks are easy to tell apart.

#### Acceptance Criteria

1. THE Theme SHALL keep `shape.borderRadius` at the MUI default of 4 and SHALL export `CARD_RADIUS_FACTOR` equal to 2.5 from the Template_Tokens, so that Card_Radius equals 10px.
2. THE Theme SHALL set `MuiCard` `defaultProps.elevation` to 0 and `styleOverrides.root` to `backgroundColor` `background.paper`, `borderRadius` Card_Radius, and `boxShadow` `none`, with no border.
3. THE Theme SHALL add a `MuiPaper` variant for `variant: 'outlined'` with `border` `none`, `boxShadow` `none`, `backgroundColor` `background.paper`, and `borderRadius` Card_Radius.
4. THE Theme SHALL set `MuiPaper` `styleOverrides.rounded` to `borderRadius` Card_Radius.
5. THE Theme SHALL set the shadow of `.MuiMenu-paper` to `customShadows[0]`, and `customShadows[0]` SHALL equal `1px 17px 44px 0px #03022912`.
6. THE Theme SHALL set `MuiCardContent` `styleOverrides.root` padding to `theme.spacing(SPACING.card.padding)` and the `&:last-child` bottom padding to the same value.
7. THE Theme SHALL define no hover, transform, or transition rule for `MuiCard` or `MuiPaper`.
8. THE Theme SHALL set `MuiTableCell` head cells to `backgroundColor` `background.default`, `color` `text.secondary`, and `fontWeight` 700 (assumption A11).
9. THE Theme SHALL NOT set padding on `MuiPaper` or `MuiCard` roots (assumption A7).

### Requirement 6: Card Components and Pages

**User Story:** As a Visitor, I want news, research, researcher, publication, and table content shown as Template-style cards, so that I can see where each item starts and ends.

#### Acceptance Criteria

1. THE `NewsCard` component SHALL render its root as a MUI `Card` containing a `CardContent`, and `BiophotonNewsCard`, `ResearcherCard`, and `ResearchCard` SHALL stop passing a fixed `elevation` to `Card`.
2. THE `PublicationCard` component and every page that renders `Paper variant="outlined"` or `Card variant="outlined"` as a content card SHALL show a Card_Surface through the Theme overrides of Requirement 5, without repeating `borderRadius`, `boxShadow`, `border`, or `transition` in `sx`.
3. THE `DataTable` SHALL render its `TableContainer` as a MUI `Card`, so that the table sits in a Card_Surface with the Theme table styles.
4. THE `HeroCarousel` caption panel SHALL use `background.paper`, Card_Radius, and `customShadows[0]` on viewports at `md` and above, because the panel floats over a photograph.
5. WHEN a card image is not full-bleed inside its card, THE card SHALL give the image Card_Radius, and full-bleed card images SHALL be clipped by the card's own radius.
6. THE card components SHALL keep their `data-testid`, heading level, heading text, link targets, `alt` text, and `sx` pass-through behavior.
7. THE card titles that use `h6` SHALL use `color` `text.secondary`, as the Template section cards do.
8. THE pages SHALL lay out card grids with `Grid` `spacing` equal to `SPACING.card.gap` (3.75, which is 30px).
9. WHILE a page is a Compact_Page, THE page SHALL use `SPACING.card.compactGap` and `SPACING.card.compactPadding` (3 and 2) in place of the regular values wherever the regular values would exceed the page's height budget.
10. THE Template stat-card pattern (a 60px tinted circular icon badge above a value and label) SHALL NOT be added, because no SSASR content needs it.

### Requirement 7: Buttons and Chips

**User Story:** As a Visitor, I want buttons and chips that match the card style, so that the interface looks like one system.

#### Acceptance Criteria

1. THE Theme SHALL set `MuiButton` `defaultProps.disableElevation` to true and `styleOverrides.root` to `borderRadius` Card_Radius, `textTransform` `none`, and `fontWeight` 500.
2. THE Theme SHALL set `MuiButton` size paddings to large `theme.spacing(1, 3)` with font size `body1`, medium `theme.spacing(0.875, 2.75)` with font size `body2`, and small `theme.spacing(0.875, 2.35)` with font size `caption`, `startIcon` right margin 12, and `endIcon` left margin 6.
3. THE Theme SHALL style contained primary buttons with `backgroundColor` `primary.main`, `color` `primary.contrastText`, and the same background on hover, and contained secondary buttons with `backgroundColor` `secondary.main`, `color` `secondary.contrastText`, and the same background on hover.
4. THE Theme SHALL remove the `padding: 8px 12px` from the existing contained-primary variant, so that the size paddings of criterion 2 apply, and SHALL keep its `backgroundColor` `#ff7800` and `color` `#ffffff`.
5. THE Theme SHALL keep the `MuiButtonBase` and `MuiIconButton` 44 x 44px minimum size below `md`, SHALL leave the MUI focus-visible outline in place, and SHALL add no `MuiIconButton` size, color, or padding override (assumption A7).
6. THE Theme SHALL keep `MuiLink` colors (orange, with teal on hover) and the default MUI underline.
7. THE Theme SHALL style filled primary chips with `backgroundColor` `transparent.primary.main` and `color` `primary.dark`, and filled secondary chips with `backgroundColor` `transparent.secondary.main` and `color` `secondary.main`.
8. THE Theme SHALL set `MuiChip` `fontWeight` 700 and `minWidth` 50, small chip `height` 28 with `fontSize` `caption`, and medium chip `height` 32 with `fontSize` `body2`, and SHALL NOT set `textTransform` on chip labels.
9. THE `CtaButton` and the other buttons SHALL keep their label text, link target, and `sx` pass-through.

### Requirement 8: Page Surface and Baseline

**User Story:** As a Visitor, I want white cards on a soft page background, so that cards stand out without borders or shadows.

#### Acceptance Criteria

1. THE Stage SHALL use `background.default` (Page_Tone) as its background in place of `background.paper`, and the Backdrop SHALL keep its current `grey.300` color.
2. THE `SiteHeader` SHALL keep its own white background, as the Out_Of_Scope_Chrome stays unchanged.
3. THE Theme SHALL set `MuiCssBaseline` `body` to `fontVariantLigatures: none`, and `html` to `scrollBehavior: smooth`.
4. WHEN Reduced_Motion is set, THE Theme SHALL set `html` `scroll-behavior` to `auto` through a `@media (prefers-reduced-motion: reduce)` rule in `MuiCssBaseline`.
5. WHEN Reduced_Motion is set, THE `BackToTop` handler in `PageLayout` SHALL scroll with `behavior: 'auto'`, and otherwise with `behavior: 'smooth'`.
6. THE Theme SHALL keep the existing `MuiCssBaseline` body font size, line height, and Backdrop color rules.
7. THE Theme SHALL NOT apply the Template's global `margin: 0; padding: 0` reset to all elements (assumption A7).
8. THE Application SHALL NOT place a Card_Surface on a `background.paper` section background, because a white card on white has no visible edge; each page region that contains cards SHALL show Page_Tone behind them.

### Requirement 9: Colors Come from the Theme

**User Story:** As a developer, I want colors, shadows, and fonts read from the Theme, so that the look can be changed in one place.

#### Acceptance Criteria

1. THE component and page source files in `src/components` and `src/pages` SHALL contain no Hard_Coded_Color, except `SiteHeader` (Out_Of_Scope_Chrome, replaced in a later spec) and the recorded Custom_Style_Exceptions (the `EvidenceMaturityLabel` level colors, assumption A10).
2. THE Application SHALL replace `#ff7800` with `primary.main`, `#02706c` with `secondary.main`, `#2b2b2b` with `text.secondary`, `#7c7c7c` with `text.primary`, `#f5f5f5` with `background.default`, `#ddd` with `divider`, `#fff` and `#ffffff` with `background.paper` or `common.white` according to meaning, `#474747` with `text.secondary`, `#292929` with `grey.900`, and `#777777` with `grey.600`.
3. THE Application SHALL replace the hard-coded `boxShadow` in `HeroCarousel` with `customShadows[0]`.
4. THE rendered color of a replaced value SHALL remain unchanged, except for the intended Template changes: `text.primary` (`#7c7c7c` becomes `#030229`), `text.secondary` (`#2b2b2b` becomes `#333333`), and `background.default` and the Stage (`#ffffff` and `#f5f5f5` become `#FAFAFB`).
5. THE Application SHALL add no CSS file, no stylesheet link other than the Requirement 4.4 fallback, and no new UI library, and its only new runtime dependency SHALL be `@fontsource/nunito`.

### Requirement 10: Preserve Layout, Content, and Accessibility

**User Story:** As the content owner, I want this restyle to change presentation only, so that nothing about content, structure, or access is lost.

#### Acceptance Criteria

1. THE Application SHALL keep every route, redirect, heading text, heading level and order, page text, and data unchanged.
2. THE Application SHALL keep `aria-current`, image `alt` text, keyboard focus order, and the visible focus outline on every interactive element.
3. THE Application SHALL keep tap targets of at least 44 x 44px at viewports narrower than `md`.
4. THE Application SHALL keep the header, title, and footer budgets of 140, 100, and 120px at 1920 x 1080, Compact pages at most 1080px, and Extended pages at most 2160px or a recorded exception.
5. THE Application SHALL produce no horizontal overflow at 1920 x 1080, 2560 x 1440, 3440 x 1440, 1366 x 768, 1024 x 768, 768 x 1024, and 375 x 667.
6. WHEN a change adds height to a Compact_Page that would exceed 1080px, THE change SHALL be offset by Requirement 6.9 or by Requirement 3.8, or THE page SHALL be reclassified Extended in `scripts/layout-inventory.json` and in the `ssasr-viewport-layout` inventory table with a recorded reason.
7. THE Application SHALL keep contrast of text on every changed surface equal to or better than before.
8. THE Application SHALL keep the base-path behavior (`VITE_BASE_PATH`) and the nginx and Docker configuration working, including delivery of the font files from `/assets/`.

### Requirement 11: Use of Material UI and Recorded Exceptions

**User Story:** As a developer, I want styling done through MUI in a fixed order, so that custom CSS stays minimal and visible.

#### Acceptance Criteria

1. THE Application SHALL apply visual changes in this order: Theme (palette, typography, shape, shadows, component `styleOverrides`, `variants`, and `defaultProps`), then component props, then `sx`.
2. THE Application SHALL use `theme.breakpoints`, `theme.spacing`, `theme.shape`, `theme.palette`, `theme.customShadows`, and `SPACING` for sizes, spacing, radii, colors, and shadows in new styles.
3. THE design document SHALL list each Custom_Style_Exception with the reason MUI cannot express it.
4. THE Application SHALL NOT copy HTML, CSS, images, or text from the Template.

### Requirement 12: Verification

**User Story:** As a developer, I want automated checks of the new look, so that the restyle stays correct and the layout stays within budget.

#### Acceptance Criteria

1. THE vitest suite SHALL include Theme tests that assert the palette values of Requirement 2, the typography values of Requirement 3, the card overrides of Requirement 5, the button and chip values of Requirement 7, the `MuiCssBaseline` rules of Requirement 8, and that the breakpoints are unchanged.
2. THE vitest suite SHALL assert that `theme.components` has no entry for the Out_Of_Scope_Chrome components of Requirement 1.3.
3. THE vitest suite SHALL assert the contrast of `text.primary` and `text.secondary` on `background.paper` and `background.default`, of `primary.dark` and `secondary.main` on their 10% tints, and of white on `secondary.main`, each at least 4.5:1.
4. THE vitest suite SHALL assert the `SPACING.card` values and that the Stage `sx` uses `background.default`.
5. THE vitest suite SHALL include a source scan that fails when a Hard_Coded_Color appears in `src/components` or `src/pages` outside the recorded exceptions, when a hard-coded `fontFamily` appears there, when a `.css` file exists under `src`, or when `src/main.tsx` lacks the Nunito imports.
6. THE card component tests SHALL assert that the root is a MUI `Card`, that `data-testid` is kept, and that the heading level is unchanged.
7. THE Layout_Check SHALL wait for web fonts (`document.fonts.ready`) before measuring, and SHALL pass with zero failures over all routes and 7 viewports.
8. THE final state SHALL pass `npx tsc --noEmit`, `npm test`, `npm run build`, and `npm run layout:check`.

## Out of Scope

- The Template's left navigation (sidebar and `Drawer`) and top bar (header, `AppBar`, `Toolbar`), including their list, menu, and `IconButton` styling. The user will adopt them in a later spec. Any rule that styles them is deferred to that spec.
- Items from the earlier draft of this spec that the Template does not contain and that are therefore dropped: the 12px radius, the three layered shadows, the 2px hover lift, the 200ms hover transitions, alternating `default` and `alt` section bands and the `SectionBand` component, the hero restyle, the gradient page title, the sticky-header shadow, and the footer restyle beyond colors and fonts.
- The Template breakpoints, the Template data grid, the stat-card icon badge, charts, and the Iconify icon set.
- Changing page text, images, routes, or data.
- Dark mode and a runtime theme switcher.
- Removing the Roboto and Open Sans font packages (they remain as fallbacks).
