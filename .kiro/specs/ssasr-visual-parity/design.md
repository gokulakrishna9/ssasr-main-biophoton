# Design Document

## Overview

This feature restyles the existing SSASR React site to match the look of the live WordPress site at `http://ssasr.org/`, and replaces the hand-written `HeroCarousel` slide mechanism with Embla Carousel (`embla-carousel-react` + `embla-carousel-autoplay`). No page content, route, or data file changes are in scope; only the MUI theme (`src/theme/theme.ts`) and the presentational components (`src/components/*`) change.

Grounding was done directly against the live site and its bundled theme assets, fetched with `curl -k` because of the mismatched TLS certificate:

- `http://ssasr.org/` (rendered HTML, header/nav/hero/footer markup)
- `http://ssasr.org/wp-content/themes/ssasr/lib/css/foundation.css` (Foundation framework styles, incl. `.orbit*` slider CSS)
- `http://ssasr.org/wp-content/themes/ssasr/lib/css/all.css` (theme-specific overrides — colors, header, hero, footer, cards, gallery, tables)
- `http://ssasr.org/wp-content/themes/ssasr/lib/js/vendor/foundation.js` (Foundation JS, incl. the Orbit plugin defaults)
- `http://ssasr.org/wp-content/themes/ssasr/js/app.js` (site-specific sticky-nav / back-to-top / toggler script)

### Orbit autoplay delay confirmation

The hero slider markup on the live homepage is `<div class="orbit hero" role="region" aria-label="..." data-orbit>` with no `data-timer-delay` (or other `data-*` override) attribute — confirmed by fetching the live `home.html` and grepping for `data-orbit`, `data-timer`, `data-auto`, `data-options`. Foundation's Orbit plugin reads `this.options = $.extend({}, Orbit.defaults, this.$element.data(), options)` (`foundation.js` line 7373), so with no data attributes present the element uses `Orbit.defaults` untouched. `Orbit.defaults` (`foundation.js` lines 7778–7860) sets:

```
autoPlay: true,
timerDelay: 5000,
infiniteWrap: true,
swipe: true,
pauseOnHover: true,
accessible: true,
```

**Result: the live site's autoplay delay is 5000ms**, matching Requirement 7.12 and confirming no page-level override changes it. `embla-carousel-autoplay`'s own default `delay` is 4000ms (confirmed from the published `embla-carousel-autoplay@8.6.0` bundle), so the design explicitly configures `delay: 5000` rather than relying on the plugin default.

### Foundation.css / all.css findings used in this design

- `foundation.css` supplies the generic `.orbit`, `.orbit-container`, `.orbit-slide`, `.orbit-caption`, `.orbit-previous/.orbit-next`, `.orbit-bullets` rules and the `.sticky` / `.sticky.is-stuck` rules, none of which carry site-specific colors — the brand look comes entirely from `all.css`.
- `all.css` (fetched, 12.9KB) is the authoritative source for every brand color, spacing, and typography value already captured as "Facts observed" in `requirements.md`; it was re-read in full for this design and the exact rules are cited inline in Components and Interfaces below (e.g. `.opentitle`, `.hero__text`, `.navi__link`, `.footer`, `.featured-post`, `.gallery__single`, `table`/`th`/`td` via `foundation.css`, `.title-section`, `.page-title`).
- `app.js` confirms the sticky/back-to-top logic is a plain scroll-position comparison against `$('.hero').height()` (home) — there is no separate "other pages" height constant in the script; for inner pages without a hero, the comparable threshold is the header's own height, consistent with Requirement 2.9's wording.
- The live footer markup confirms two related-link columns at `large-6`/`large-4` Foundation grid widths (desktop) collapsing to `small-12` (full width) below the grid breakpoint, and a `footer__btm` bar with copyright/credit text — consistent with Requirement 3.6/3.7 and the existing `SiteFooter` props (`contact`, `relatedSites`).

## Architecture

No structural/architectural change: this remains a Vite + React 18 + TypeScript + MUI v5 + react-router v6 SPA. The only architectural addition is the Embla Carousel library as the single slide-rendering mechanism, used by `HeroCarousel` (the only `Carousel_Slider` in the current codebase — confirmed by searching the repo for other slide/carousel-like components; none exist beyond `HeroCarousel`).

```mermaid
flowchart TD
    Theme[src/theme/theme.ts<br/>MUI theme: palette, typography, component overrides] --> App[App.tsx ThemeProvider]
    App --> Layout[PageLayout]
    Layout --> Header[SiteHeader]
    Layout --> Pages[Page components]
    Layout --> Footer[SiteFooter]
    Pages --> Home[HomePage]
    Home --> Hero[HeroCarousel<br/>Embla + Autoplay]
    Pages --> Inner[Inner pages]
    Inner --> PageTitle[PageTitle]
    Inner --> ContentSection
    Inner --> DataTable
    Inner --> ImageGallery
    Inner --> ContactPage
    ContactPage --> FeedbackForm
    Header -.sticky scroll logic.-> ScrollHook[useStickyHeader hook]
    Layout -.back-to-top.-> BackToTop[BackToTop component]
```

New pieces:
- `useStickyHeader` (or equivalent hook/util inside `SiteHeader`/`PageLayout`): encapsulates the scroll-position-vs-threshold comparison so it is independently testable as pure logic (Property, see below) separate from the DOM/scroll-event wiring.
- `BackToTop`: a small component rendered by `PageLayout`, visible when scroll exceeds the same threshold, scrolling to top on click.
- `SectionTitle`: a small presentational component implementing the `.opentitle` styling (orange-underlined, uppercase section headings) used by `HomePage`'s "News and Events" / "Photo Gallery" headings and similar section headings elsewhere, replacing ad hoc `Typography variant="h2"` usage where the live site uses `.opentitle`.

## Components and Interfaces

### Theme (`src/theme/theme.ts`)

Updated palette/typography (all values sourced from `all.css`):

| Token | Value | Source |
|---|---|---|
| `palette.primary.main` (Accent_Orange) | `#ff7800` | `a { color: #ff7800; }`, `.button--primary` |
| `palette.secondary.main` (Accent_Teal) | `#02706c` | `a:hover { color: #02706c; }` |
| `palette.background.default` | `#ffffff` | `body { background: #fff !important; }` |
| light section background (custom token / `grey[100]` override) | `#f5f5f5` | `.pagelinks { background: #f5f5f5; }` |
| `palette.text.primary` (body) | `#7c7c7c` | `body { ... color: #7c7c7c }`, `p { color: #7c7c7c }` |
| strong text | `#2b2b2b` | `.opentitle { color: #2b2b2b }`, `.news__title`, `.featured-post__title` |
| nav default / nav hover | `#9d9c9c` / `#474747` | `.navi__link { color: #9d9c9c }`, `:hover { color: #474747 }` |
| `typography.fontFamily` (body) | `'Roboto', 'Open Sans', sans-serif` | `body { font-family: 'Roboto','Open Sans',sans-serif }` |
| heading font family | `'Georgia', sans-serif`, bold | `h1..h6 { font-family: 'Georgia', sans-serif; font-weight: bold }` |
| body font size | `14px` | `body { font-size: 14px }` |

`theme.ts` also adds a custom breakpoint value (1024px) used only by the header's `useMediaQuery` call (Requirement 1.10/2.2/2.7), implemented either as a literal `"@media (max-width:1024px)"` in `sx`, or as an additional entry merged into `theme.breakpoints` — MUI's default breakpoints (xs/sm/md/lg/xl) are otherwise unchanged so existing responsive behavior (gallery columns, grid layouts) is not disturbed.

Fonts (Requirement 1.7): Roboto and Open Sans are loaded via `@fontsource/roboto` and `@fontsource/open-sans` imports in `main.tsx` (self-hosted, consistent with the project's existing policy of not depending on live third-party CDNs at runtime), or via `<link>` tags to Google Fonts in `index.html` if self-hosting the fonts is out of scope — **decision needed from the user**: self-host via `@fontsource/*` packages (extra npm dependency, no runtime network call) vs. a `<link>` to `fonts.googleapis.com` in `index.html` (matches the Live_Site's own approach, confirmed by `<link rel='dns-prefetch' href='//fonts.googleapis.com' />` in the fetched homepage, but adds a runtime third-party fetch). This design assumes **self-hosted `@fontsource` packages** as the default; the project already keeps all images local rather than hot-linking the live site.

### `SectionTitle` (new component)

```ts
export interface SectionTitleProps {
  children: string;
  centered?: boolean;
}
```
Renders the heading text in Open Sans, 16px, bold, uppercase, 1px letter-spacing, with a `::after`-style 3px-high/65px-wide orange underline (`.opentitle`/`.opentitle:after` in `all.css`). Content-invariant: styling does not depend on the text passed in.

### `SiteHeader` (updated)

Keeps its existing `SiteHeaderProps` (`navItems`, `currentPath`, `title`) but:
- Switches its "mobile" breakpoint from MUI's default `sm` (600px) to the custom 1024px breakpoint (Requirement 1.10/2.2/2.7).
- Renders desktop nav links with `color: '#9d9c9c'`, `'&:hover': { color: '#474747' }`, `padding: '14px'`, and for the selected item `color: '#ff7800'`, `fontWeight: 700`, `borderBottom: '3px solid #ff7800'` (Requirements 2.2–2.4).
- Supports a `subItems?: NavItem[]` field read from `NavItem` (extended type) to render the "Current Research" dropdown; renders a small down-triangle (`::after`-style border-triangle, matching `.menu-item-has-children > a:after`) only when `subItems` is non-empty (Requirement 2.5); desktop dropdown is 240px wide, white, `box-shadow: 0 0 25px rgba(0,0,0,0.1)`, `1px solid #ccc` borders between entries, shown on hover (Requirement 2.6).
- Mobile drawer becomes a full-width list (`1px solid #ddd` separators) with sub-items shown inline (30px left margin, `3px solid #eee` left border) instead of a nested dropdown (Requirement 2.8).
- Delegates the sticky-threshold calculation to a pure function (see Data Models) so the "is sticky" decision is unit/property-testable without a real scroll container.

`NavItem` (in `src/data/types.ts`) gains an optional `subItems?: NavItem[]`; `navigationData` in `src/data/navigation.ts` nests the four "Current Research" children under the "Current Research" item instead of listing them as flat siblings, matching the Live_Site's `<ul class="sub-menu">` structure — this changes the shape of existing exported data but not the route set (Requirement 2.12 still holds: same routes, same label set, now hierarchical).

### `BackToTop` (new component)

```ts
export interface BackToTopProps {
  visible: boolean;
  onActivate: () => void;
}
```
Rendered by `PageLayout`; `visible` is derived from the same sticky-threshold function as `SiteHeader`. `onActivate` calls `window.scrollTo({ top: 0, behavior: 'smooth' })` (Requirement 2.11).

### `HeroCarousel` (rewritten on Embla)

`HeroCarouselProps` (`slides: HeroSlide[]`) and the exported `stepIndex`/`nextIndex`/`prevIndex` helpers are unchanged in signature and behavior (Requirements 7.3–7.4) — Embla's internal index is kept in sync with `stepIndex`-style circular arithmetic so any code (now or in tests) that calls these helpers directly keeps working.

```ts
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';

const [emblaRef, emblaApi] = useEmblaCarousel(
  { loop: true, watchDrag: slides.length > 1 },
  slides.length > 1 ? [Autoplay({ delay: 5000, stopOnMouseEnter: true, stopOnFocusIn: true })] : [],
);
```

- `role="region"` and `aria-roledescription="carousel"` stay on the Embla viewport element (Requirement 7.5).
- Previous/Next `IconButton`s keep their existing accessible names (`"Previous slide"`, `"Next slide"`) and call `emblaApi.scrollPrev()` / `emblaApi.scrollNext()`.
- Bullets call `emblaApi.scrollTo(index)`; the bullet matching `emblaApi.selectedScrollSnap()` gets `aria-current="true"`/`is-active` styling (Requirements 7.10–7.11).
- When `slides.length <= 1`, previous/next controls and bullets are not rendered and the Autoplay plugin is omitted entirely (Requirement 7.15); when `slides.length === 0`, the component renders only the (empty) Embla viewport with no image (Requirement 7.16).
- `prefers-reduced-motion: reduce` is read once via `window.matchMedia('(prefers-reduced-motion: reduce)').matches` and gates whether the `Autoplay` plugin is included in the plugins array at all (Requirement 7.14).
- Caption styling: desktop (≥768px) renders `.hero__text`-equivalent — white background, 25px padding, `box-shadow: 0 0 12px rgba(0,0,0,0.2)`, `width: 320px`, `position: absolute; bottom: 25px; right: 12px` (Requirement 4.2); below 768px the caption renders inline below the image at full width with no shadow (Requirement 4.3). Both share the same headline styling: bold, 16px, `#474747`, `margin-bottom: 15px` (Requirement 4.4).
- On unmount, the `useEffect` cleanup calls `emblaApi?.destroy()`, which transitively stops the Autoplay plugin's timer (Requirement 7.18).

### `ImageGallery` (updated)

Tile styling moves from MUI `ImageList`'s grid model to the flex-wrap model used by `.gallery`/`.gallery__single` in `all.css`: `display:flex; flex-wrap:wrap; justify-content:center`, each tile `margin: 0 10px 15px`, `height:150px`, `width:30%`, `background-size:cover` above 650px; below 650px tiles become `flex-direction:column`, `width:100%`, `height:200px` (Requirements 6.4–6.6). `onItemSelect`/`alt` behavior (Requirement 6.7) is unchanged.

### `DataTable` (updated)

`TableHead` cells get `background:'#f5f5f5'`, `fontWeight:700`, `color:'#2b2b2b'`, `borderBottom:'1px solid #ddd'`; body cells get `color:'#7c7c7c'`, `fontSize:14`. `TableContainer` keeps/adds horizontal scroll (`overflowX:'auto'`) so narrow viewports scroll the table instead of the page (Requirements 6.1–6.3).

### `SiteFooter` / `PageTitle` / `ContentSection` / `Quotation` / `NewsCard` / research-links section

Each gets the literal color/spacing tokens from `all.css`/the requirements table (`#292929` footer background, `#777777` footer text/links with orange hover, `.footer__btm` 50%-opacity strip, `.title-section` orange bar + `.page-title` 34px + `.breadcrumbs` 80%-opacity white, `.entry-title` `#686464`/1.7rem, `.news__*`/`.research__*`/`.featured-post*` colors). These are style-only changes to existing `sx` props; none of the props/exports of these components change.

## Data Models

No persisted data model changes. Two small, additive type changes:

```ts
// src/data/types.ts
export interface NavItem {
  label: string;
  path: string;
  subItems?: NavItem[]; // NEW — optional, for the "Current Research" dropdown
}
```

Pure logic extracted for testability:

```ts
// src/utils/scrollThreshold.ts (new)
/** True once scrollY has passed the given sticky-header threshold. */
export function isPastStickyThreshold(scrollY: number, thresholdPx: number): boolean {
  return scrollY > thresholdPx;
}
```

This mirrors `app.js`'s `if ($(window).scrollTop() > $('.hero').height())` check as a pure, unit-testable function; `SiteHeader`/`BackToTop` call it with the measured hero/header height as `thresholdPx`.

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Redundancy reflection (performed before the properties below)

Several prework-identified properties describe the same underlying invariant and are merged below:
- Requirements 2.9 and 2.10 (sticky on/off) are one property: stickiness is exactly `scrollY > threshold`.
- Requirements 4.2 and 4.3 (desktop vs. mobile caption layout) are one property parameterized by breakpoint.
- Requirements 6.4, 6.5, and 6.6 (gallery tile sizing at various breakpoints) are one property parameterized by breakpoint and item list.
- Requirements 7.4, 7.7, 7.8, and 7.17 (stepping, wrap at last/first, infinite loop) are one circular-stepping property.
- Requirements 7.10 and 7.11 (bullet activation and "current" marking) are one property.
- Requirements 7.15 and 7.16 (hide controls / no autoplay for 0 or 1 slide) are one property parameterized by slide count.

### Property 1: Section title styling is content-invariant

*For any* non-empty heading string passed to `SectionTitle`, the rendered element has `font-family` Open Sans, `font-size` 16px, `font-weight` bold, uppercase text-transform, 1px letter-spacing, and a 3px-high/65px-wide `#ff7800` underline, regardless of the heading text.

**Validates: Requirements 1.8**

### Property 2: Nav link and current-item styling are content-invariant and route-exact

*For any* list of `NavItem`s (arbitrary labels/paths, 1–12 items) and any path chosen from that list as `currentPath`, `SiteHeader` renders exactly the items whose `path` equals `currentPath` with `color:'#ff7800'`, `font-weight:700`, and a 3px `#ff7800` bottom border, and renders every other item with `color:'#9d9c9c'`.

**Validates: Requirements 2.3, 2.4**

### Property 3: Sub-menu indicator presence matches sub-item presence

*For any* list of `NavItem`s where some items have a non-empty `subItems` array and others do not, `SiteHeader` renders the down-triangle indicator if and only if the item has at least one sub-item.

**Validates: Requirements 2.5**

### Property 4: Mobile drawer lists exactly the given items and sub-items

*For any* list of `NavItem`s (including items with and without `subItems`), opening the mobile drawer renders exactly one row per top-level item, and for each item with `subItems`, renders its sub-items inline immediately after it with the 30px-indent/`#eee`-left-border styling.

**Validates: Requirements 2.8**

### Property 5: Sticky header and back-to-top visibility are an exact threshold comparison

*For any* non-negative scroll position and any positive threshold height, `isPastStickyThreshold(scrollY, threshold)` returns `true` if and only if `scrollY > threshold`, and the header's sticky state / `BackToTop`'s visibility driven by this function agree with it.

**Validates: Requirements 2.9, 2.10, 2.11**

### Property 6: Footer link and paragraph color is content-invariant

*For any* `ContactInfo` and any list of `RelatedSite`s (arbitrary address/phone/email/label/url strings), every rendered footer paragraph and link has `color:'#777777'` (outside of hover state).

**Validates: Requirements 3.2**

### Property 7: Footer related-links column layout matches viewport width

*For any* list of `RelatedSite`s and any viewport width, the related-links region renders as two ~48%-wide columns when width ≥ 768px and as one full-width column when width < 768px.

**Validates: Requirements 3.6**

### Property 8: Hero caption layout matches breakpoint, independent of slide content

*For any* `HeroSlide` (arbitrary headline/caption text) and any viewport width, the caption renders as a 320px, 25px-padded, shadowed card positioned bottom-right when width ≥ 768px, and as a full-width, shadow-less block below the image when width < 768px.

**Validates: Requirements 4.2, 4.3**

### Property 9: Hero caption headline styling is content-invariant

*For any* `HeroSlide` headline string, the rendered headline has `font-weight:700`, `font-size:16px`, `color:'#474747'`, and `margin-bottom:15px`.

**Validates: Requirements 4.4**

### Property 10: Hero controls and bullets scale with slide count, independent of position

*For any* slide count ≥ 2, `HeroCarousel` renders exactly one bullet per slide and renders the previous/next controls, all positioned/colored per the `#474747` bottom-right spec, regardless of which slide is currently active.

**Validates: Requirements 4.5**

### Property 11: News item styling is content-invariant

*For any* `NewsEntry` (arbitrary title/excerpt/date/link strings), the rendered news item has a 130px left-floated image, a bold `#2b2b2b` title, a `#7c7c7c` description, and 11px meta text.

**Validates: Requirements 4.6**

### Property 12: News list separators appear on all but the last item

*For any* list of `NewsEntry` items (including 0 or 1 items), every item except the last renders a `4px double #ddd` bottom border/separator, and the last item renders none.

**Validates: Requirements 4.7**

### Property 13: Research link title styling is content-invariant

*For any* research link item (arbitrary title/description strings), the rendered title has `font-weight:700`, `font-size:16px`, and `color:'#2b2b2b'` (outside hover).

**Validates: Requirements 4.9**

### Property 14: Page title styling is content-invariant

*For any* title string passed to `PageTitle`, the rendered `h1` has `font-size:34px` and `margin:0`.

**Validates: Requirements 5.2**

### Property 15: Breadcrumb rendering matches input exactly, with fixed styling

*For any* array of breadcrumbs (arbitrary length/labels/paths), `PageTitle` renders exactly one element per breadcrumb, in order, each styled white at 80% opacity and 12px font-size, with the last breadcrumb non-linked.

**Validates: Requirements 5.3**

### Property 16: Entry title styling is content-invariant

*For any* heading string passed as a `ContentSection` heading, the rendered heading has `color:'#686464'`, `font-size:'1.7rem'`, and `margin-bottom:'4%'`.

**Validates: Requirements 5.4**

### Property 17: Paragraph and list styling is content-invariant

*For any* array of paragraph strings (including an empty array) passed to `ContentSection`, every rendered paragraph has `color:'#7c7c7c'` and `text-align:'justify'`.

**Validates: Requirements 5.5**

### Property 18: Figure caption styling is content-invariant

*For any* caption string rendered by `Quotation`'s figcaption or `ImageGallery`'s tile caption, the rendered caption has `color:'#7c7c7c'` and `font-size:13px`.

**Validates: Requirements 5.6**

### Property 19: Data table header styling is content-invariant

*For any* array of column header strings (including an empty array), every rendered header cell has `background-color:'#f5f5f5'`, `font-weight:700`, `color:'#2b2b2b'`, and a `1px solid #ddd` border.

**Validates: Requirements 6.1**

### Property 20: Data table body styling is content-invariant

*For any* table rows (arbitrary row/column counts and cell text, including zero rows), every rendered body cell has `color:'#7c7c7c'` and `font-size:14px`.

**Validates: Requirements 6.2**

### Property 21: Gallery tile sizing matches breakpoint and item count

*For any* list of `GalleryItem`s (including empty) and any viewport width, each tile renders 150px high and 30% wide when width > 650px, and renders full-width, 200px high, in a single column, when width ≤ 650px; the rendered image count always equals the item count.

**Validates: Requirements 6.4, 6.5, 6.6**

### Property 22: Gallery images always carry their alt text

*For any* list of `GalleryItem`s with non-empty `alt` values, every rendered `img` has an `alt` attribute equal to its item's `alt`.

**Validates: Requirements 6.7**

### Property 23: Carousel index stepping is circular for any slide count

*For any* non-negative current index, delta, and slide count (including 0), `stepIndex`/`nextIndex`/`prevIndex` return the correctly wrapped index, and repeatedly calling `nextIndex` exactly `length` times returns to the starting index.

**Validates: Requirements 7.4, 7.7, 7.8, 7.17**

### Property 24: Hero carousel accessibility attributes are content-invariant

*For any* list of `HeroSlide`s (including empty), `HeroCarousel` exposes a `region` role, `aria-roledescription="carousel"`, and the fixed accessible names `"Previous slide"`/`"Next slide"` on its controls (when rendered).

**Validates: Requirements 7.5**

### Property 25: Hero slide alt text round-trips to the rendered image

*For any* list of `HeroSlide`s with arbitrary non-empty `alt` values, every rendered slide image's `alt` attribute equals that slide's `alt`.

**Validates: Requirements 7.6**

### Property 26: Bullet activation selects the matching slide and marks it current

*For any* slide count ≥ 2 and any bullet index chosen among them, activating that bullet makes the corresponding slide active, and exactly that bullet is marked current.

**Validates: Requirements 7.10, 7.11**

### Property 27: Controls and autoplay are gated on slide count

*For any* slide count, `HeroCarousel` renders without error; previous/next controls and bullets are shown and autoplay is enabled if and only if the slide count is greater than 1; for a count of 0, no slide image is rendered.

**Validates: Requirements 7.15, 7.16**

## Error Handling

- `ImageGallery`, `DataTable`, `NewsCard`, `ContentSection` already guard against missing required fields via `guardRequiredField`/nullish-coalescing (`rows ?? []`, `columns ?? []`, `paragraphs ?? []`); styling changes preserve these guards unchanged.
- `HeroCarousel` must not throw when `slides` is empty: Embla is initialized with `watchDrag:false`/no plugins and the component simply renders no `<img>`, matching the existing test `renders without error and without an image for an empty slides array`.
- If `embla-carousel-react`'s `emblaApi` is `undefined` on the first render (before Embla attaches), all control handlers (`scrollPrev`/`scrollNext`/`scrollTo`) guard with `emblaApi?.`, so clicking controls before mount is a no-op rather than a crash.
- `PageErrorBoundary` in `PageLayout` is unchanged and continues to catch any rendering error in page content, including inside the restyled components.
- The `window.matchMedia` call for `prefers-reduced-motion` is wrapped so that environments without `matchMedia` (if any remain) fail safe to "autoplay enabled" rather than throwing; `setupTests.ts`/test files already mock `matchMedia` for jsdom.

## Testing Strategy

**PBT applicability**: This feature is primarily a styling change to React UI components plus a swap of the slide-rendering library. Most acceptance criteria concern fixed CSS/style values, which are static configuration rather than input-varying logic — these are covered by unit/example tests. However, a substantial subset of criteria are genuinely content-invariant or count/threshold-driven behaviors (style that must hold regardless of arbitrary slide/nav/table/gallery data, or a scroll-position/breakpoint threshold comparison) — these are well suited to property-based testing and are listed as the 27 properties above.

**Library**: `fast-check` (already a dev dependency) is used for all property-based tests, consistent with the existing `*.property.test.tsx` files in the repository (e.g. `HeroCarousel.property.test.tsx`, `SiteHeader.property.test.tsx`, `SiteFooter.property.test.tsx`, `ImageGallery.count.property.test.tsx`).

**Configuration**: every property test runs with `{ numRuns: 100 }` (minimum 100 iterations), as already practiced in this repo's existing property tests.

**Tagging**: each property test includes a comment of the form `// Feature: ssasr-visual-parity, Property N: <property title>` immediately above the `it(...)` block, plus the `**Validates: Requirements X.Y**` reference, mirroring the existing `ssasr-react-website` property test comments.

**One property per test**: each of the 27 properties above is implemented as a single `fc.assert(fc.property(...))` test, placed in a new `*.property.test.tsx` file alongside the component it covers (e.g. `SiteHeader.subMenu.property.test.tsx`, `HeroCarousel.breakpoint.property.test.tsx`, `DataTable.style.property.test.tsx`), rather than extending existing `ssasr-react-website` property test files, so this spec's tests remain independently traceable and the other spec's test files are left untouched (Requirement 8.10).

**Unit/example tests** (not exhaustive — representative set):
- Theme: palette/typography constant assertions (`theme.ts` values for primary/secondary/background/text/heading font), extending the existing `theme.test.ts` contrast-ratio checks with the new palette values and the two documented contrast exceptions below.
- `SiteHeader`: dropdown open-on-hover style (240px/shadow/border), mobile toggler alignment, back-to-top click scrolls to top.
- `SiteFooter`: background/padding, heading font, bottom-strip opacity/size, hover-to-orange style definition.
- `HeroCarousel`: Autoplay `delay` option equals 5000; using fake timers, advancing 5000ms advances exactly one slide; hover/focus pause and resume scenarios; `prefers-reduced-motion: reduce` disables the Autoplay plugin; unmount calls `emblaApi.destroy()` (verified via a mock of `embla-carousel-react`'s returned API, since Embla requires real layout measurement that jsdom does not provide).
- `DataTable`: horizontal-scroll container style below 650px.
- `FeedbackForm`: input border-only/no-shadow style for each of the 4 fields; focus-state border color.
- Dependency/content non-regression: `package.json`/`package-lock.json` list `embla-carousel-react` and `embla-carousel-autoplay`; `navigationData` retains the same label/path set (now nested); the enumerated 11-page Page_Title_Bar/content-container check (extending the existing `pageHeadings.test.tsx` pattern).
- Drag/swipe behavior (Requirement 7.9) is explicitly **not** unit-tested under jsdom (Embla's pointer/drag engine needs real layout); it is covered by manual verification in a real browser after integrating Embla, relying on Embla's own upstream test suite for the drag mechanism itself.

**Test infrastructure for Embla under jsdom** (Requirement 8.3): `setupTests.ts` adds a `ResizeObserver` polyfill/mock and confirms `matchMedia` is mockable per-test (already done ad hoc in multiple test files); Embla also calls `getComputedStyle` and reads `offsetWidth`/`scrollWidth`, which jsdom reports as 0 — tests that need real slide-width math either mock `emblaApi` directly (for destroy/option assertions) or assert on index/ARIA state rather than pixel scroll offsets (for stepping/bullet-selection properties), since jsdom cannot lay out real pixel widths.

**Build/tooling non-regression** (Requirement 8): `npm test`, `npm run build` (`tsc --noEmit && vite build`), and `tsc --noEmit` are re-run after the change set and must report zero failures/errors; any test whose failure is solely due to the intended Embla swap or an intended style value is updated in place to assert the equivalent new behavior/style (Requirement 8.2), per component above (e.g. `HeroCarousel.test.tsx`'s direct DOM/`fireEvent.click` assertions on the hand-written slider need adjusting to call the same accessible-name-based control lookups against the Embla-backed markup, which keeps the test's intent while adapting to the new DOM).

## Documented contrast exceptions (Requirement 1.9)

The Live_Site's own palette does not meet 4.5:1 on every pairing; this design keeps the Live_Site's exact colors (visual parity is the point of this feature) and documents every pairing that falls short of 4.5:1, rather than inventing new brand colors:

| Pairing | Ratio | Where used | Exception reason |
|---|---|---|---|
| `#ff7800` (orange) on `#ffffff` | 2.65:1 | Links (default, non-hover state), `.highlight` text | Matches `all.css` `a { color: #ff7800 }` exactly; the Live_Site itself relies on underline/position, not color alone, to convey "this is a link" |
| `#ffffff` on `#ff7800` | 2.65:1 | `.button--primary` text, `.title-section` page-title bar text | Matches `all.css`/`.button--primary`/`.title-section` exactly; text is large (34px for the title bar) and bold, which WCAG's large-text 3:1 allowance nearly covers, but is recorded here as a full exception since it is below 4.5:1 |
| `#9d9c9c` (nav grey) on `#ffffff` | 2.74:1 | Default (non-current, non-hover) header nav links, `.featured-post__meta` | Matches `.navi__link { color: #9d9c9c }`; the current/hover states (`#ff7800` bold+border, `#474747`) both exist specifically to add a non-color cue (border, weight) on interactive/selected state, and the hover color `#474747` alone reaches 9.29:1 |
| `#777777` (footer grey) on `#292929` | 3.25:1 | Footer paragraph text and links (non-hover) | Matches `.footer p, .footer a { color: #777777 }` on `.footer { background:#292929 }`; footer hover state (`#ff7800` on `#292929`, 5.50:1) and footer headings (`#ffffff`, 14.55:1) both meet the threshold |
| `.footer__btm` text at 50% opacity on `#292929` | ≈1.8:1–4.8:1 depending on base color | Footer bottom copyright/credit strip | Matches `.footer__btm { opacity: 0.5 }` applied to the (already-compliant) white/`#777` footer text; opacity is an intentional Live_Site de-emphasis treatment for secondary legal text, not the primary reading content of the page |
| Breadcrumbs at 80% opacity (white) on `#ff7800` | ≈2.3:1 effective | `.title-section .breadcrumbs` | Matches `.title-section .breadcrumbs { opacity: 0.8 }` on the already-sub-threshold white-on-orange pairing above; breadcrumbs are secondary wayfinding text, not primary content |
| Orbit bullets `#cacaca`/`#8a8a8a` on `#ffffff` | 1.64:1 / 3.45:1 | Hero carousel bullets | Non-text UI indicator (graphical control), not body/heading text, so the 4.5:1 text-contrast criterion does not apply; WCAG's non-text-contrast guidance (3:1) is also not fully met by the unselected-bullet color (`#cacaca`), which is accepted here as matching Foundation's own default Orbit styling unchanged |

All other text/background pairings used by this design (`#7c7c7c` body text on `#ffffff`/`#f5f5f5` at 4.17:1/3.83:1 — see note below —, `#2b2b2b`/`#474747`/`#686464` strong/entry text, `#02706c` teal links, white on `#292929`/`#02706c`) are re-verified by an updated `theme.test.ts` to meet or exceed 4.5:1, except:

- `#7c7c7c` body text on `#ffffff` (4.17:1) and on `#f5f5f5` (3.83:1) are themselves **additional documented exceptions**: they match `all.css`'s `body`/`p`/`li { color: #7c7c7c }` exactly and fall slightly under 4.5:1. This is accepted to preserve visual parity with the Live_Site's actual (slightly low-contrast) body text color rather than substituting a darker grey that would look different from `http://ssasr.org/`.
