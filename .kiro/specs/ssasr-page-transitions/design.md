# Design Document

## Overview

This design implements `requirements.md` in this folder. It adds three things to the unified SSASR site:

1. **Page_Transition**: a short fade and upward slide of the content area when the route changes.
2. **Nav_Motion**: transitions on the header links, the active-link indicator, the dropdown menus, and the mobile drawer.
3. **Back_Button**: a button in the title bar that returns the user to the previous page. It is rendered only when the user navigated to the current page from another page of the site.

Everything is built from MUI transitions, `theme.transitions`, and two small hooks. One new dependency is not needed: `keyframes` comes from `@emotion/react`, which is already a direct dependency (`^11.14.0`).

The design follows the conventions of the earlier specs: theme values first, then component props, then `sx`; layout numbers come from `src/layout/tokens.ts`; content, routes, headings, `aria-*`, `alt`, and `data-testid` values do not change; tests that fail only because of an intended change are updated in place.

### Findings from the code that shape the design

| Finding | Consequence |
|---|---|
| `useLocation().key` is not a reliable "navigated here" signal. A redirect (`<Navigate replace>`) on the first visit gets a new key but adds no history entry. | The Back_Button uses the history index `window.history.state.idx` that React Router stores (`idx > 0`). A first-visit redirect keeps `idx` at 0 (Requirement 5.5). |
| `HomePage` and `BiophotonHomePage` have no `PageTitle`. All other pages (12 main-app pages directly, 52 BioPhoton pages through `PageShell`, and the not-found page) use `PageTitle`. | The title bar hosts the Back_Button for those pages. The two home pages get a floating variant from `PageLayout`. |
| White text on `primary.main` (`#ff7800`) is about 2.8:1. Requirement 3.6 needs 4.5:1. | The button is a white pill with `primary.dark` text (`#a64d00`, about 5.7:1 on white, asserted in `ssasr-smooth-layout`). |
| The title bar's `h1` is 30px tall below `md` (1.5rem x 1.25). The theme gives every button a 44px minimum height below `md` (`MuiButtonBase`). | A 44px button would add 14px to the title bar. The button is fixed at 28px high and gets its 44px tap target from a transparent `::after` hit area (Requirements 3.5, 8.3). |
| `CssBaseline` sets `html { scroll-behavior: smooth }`. `ScrollToTop` calls `window.scrollTo(0, 0)`, so every route change scrolls smoothly. | With a fade-in this would show the new page sliding up while it fades. `ScrollToTop` is changed to scroll instantly, before paint (Requirement 2.5). |
| `ScrollToTop` always scrolls to 0, including on history Back. | It also remembers scroll positions per history entry and restores them on Back (Requirement 4.2). |
| The theme test asserts the `MuiCssBaseline` reduced-motion rule is exactly `{ html: { scrollBehavior: "auto" } }`. | No global reduced-motion CSS is added. Reduced motion is decided by one hook, `useReducedMotion` (Requirement 6.3). |
| Dropdown menus are plain `ul` elements that toggle `opacity` and `pointerEvents` on `li:hover` and `li:focus-within`, with no transition. `SiteHeader.test.tsx` asserts `opacity` is `"0"` when closed. | Keep the same opacity and `pointerEvents` toggle, and add `transform` and a `transition`. No `visibility` or `display` change, so keyboard focus and the existing test keep working. |
| The hero caption is at the bottom (`bottom: 25`, `md` and up) of `HeroCarousel`. | A floating Back_Button at the top-left of the home pages does not cover the hero text. |
| `MuiDrawer anchor="top"` already slides using theme durations (`enteringScreen` 225ms, `leavingScreen` 195ms). Its links already call `closeDrawer` on click. | Requirements 1.4 and 1.5 hold today. The design makes the durations explicit and gives them a reduced-motion switch. |

## Architecture

### Order of work

1. **Motion tokens and hooks**: `MOTION` in `src/layout/tokens.ts`, `useReducedMotion`, `useCanGoBack`.
2. **Scroll**: update `ScrollToTop` (instant scroll before paint, per-entry restore on Back).
3. **Page_Transition**: `PageTransition` component, mounted in `PageLayout` inside the error boundary.
4. **Back_Button**: `BackButton` component; insert it into `PageTitle`; add the floating variant to `PageLayout`.
5. **Nav_Motion**: `SiteHeader` link transition, active indicator, dropdown transform, drawer durations.
6. **Tests**: unit tests, property tests, updates to existing tests.
7. **Verification**: `layout:check` with a second pass that shows the Back_Button, `tsc`, `npm test`, `npm run build`, Docker run.

```mermaid
flowchart TD
  T[tokens.ts: MOTION] --> PT
  H1[useReducedMotion] --> PT[PageTransition]
  H1 --> SH[SiteHeader motion]
  H1 --> BB
  H2[useCanGoBack] --> BB[BackButton]
  ST[ScrollToTop: instant scroll + restore] --> PL
  PT --> PL[PageLayout: boundary > PageTransition > Outlet]
  BB --> PTi[PageTitle: inline]
  BB --> PL
  PTi --> PS[PageShell + main-app pages]
  PL --> V[vitest + layout:check + docker]
  SH --> V
```

### What is deliberately not touched

| Item | Why |
|---|---|
| `navigationData`, `biophotonSections`, route paths, `legacyRedirects` | Assumption A9: no data or route changes |
| Header links, menu structure, `HEADER_COLLAPSE_QUERY`, header height, sticky logic | Assumption A8: motion only |
| `MuiCssBaseline` rules in the theme | A theme test asserts them exactly; reduced motion goes through the hook |
| `PageErrorBoundary` | It stays outside the transition so an error message is never animated away (Requirement 2.8) |
| Page components under `src/pages` | The Back_Button arrives through `PageTitle` and `PageLayout` only (Requirement 3.7) |
| Existing local `matchMedia` checks in `PageLayout.handleBackToTop` and `HeroCarousel` | Out of scope; they work and are not part of the new motion |

## Components and Interfaces

### `src/layout/tokens.ts`: `MOTION`

Added next to `LAYOUT` and `SPACING`, and re-exported from `src/layout/index.ts`. `LAYOUT` and `SPACING` do not change.

```ts
export const MOTION = {
  /** Vertical offset the page slides from, in px (Requirement 2.2: at most 16). */
  pageShiftPx: 16,
  /** Dropdown slide offset, in px. */
  menuShiftPx: 8,
  /** Back button height, in px. Equal to or below the shortest title-bar heading row (Requirement 8.3). */
  backButtonHeightPx: 28,
  /** Tap target height below md, in px (Requirement 3.5). */
  tapTargetPx: 44,
} as const;
```

Durations are not stored here. They come from `theme.transitions.duration` so one theme change adjusts all of them (Requirement 1.7):

| Use | Theme value | ms |
|---|---|---|
| Page_Transition | `duration.short` | 250 |
| Link color, active indicator, dropdown | `duration.shorter` | 200 |
| Drawer open / close | `duration.enteringScreen` / `duration.leavingScreen` | 225 / 195 |

All are at or below the limits in the requirements (300ms page, 250ms link, 200ms dropdown, 300ms drawer). A test asserts it (Requirement 9.5, 9.6).

### `src/utils/useReducedMotion.ts`

```ts
/** True while `prefers-reduced-motion: reduce` matches. Follows live changes. */
export function useReducedMotion(): boolean;
```

Built on `useSyncExternalStore` over `window.matchMedia("(prefers-reduced-motion: reduce)")` with a `change` listener. It returns `false` when `matchMedia` is missing (the default test mock in `setupTests.ts` already provides one). This is the one shared place that decides reduced motion (Requirement 6.3). The live listener meets Requirement 6.4.

### `src/utils/useCanGoBack.ts`

```ts
/** True when the user navigated to the current page from another page of this site. */
export function useCanGoBack(): boolean;
```

Reads `window.history.state?.idx` and returns `typeof idx === "number" && idx > 0`. It calls `useLocation()` so the component re-renders on every navigation.

How React Router sets `idx`: on the first load it writes `idx: 0` with `replaceState`; each `push` writes `idx + 1`; each `replace` keeps the same `idx`. That gives these results:

| Situation | `idx` | Back_Button |
|---|---|---|
| Typed URL, bookmark, search or external link, new tab | 0 | Hidden |
| First visit lands on a redirect (`<Navigate replace>`) | 0 | Hidden (Req 5.5) |
| Click from `/about` to `/members` | 1 | Shown |
| Click a section link that redirects to its first sub-page | 2 (push) then replace keeps 2 | Shown |
| Reload on that page | State persists, `idx` 2 | Shown (previous entry is in-site) |
| Reload of a first-visit page | 0 | Hidden (Req 5.3) |
| Back to the first entry of the visit | 0 | Hidden (Req 4.4) |
| `createMemoryRouter` (tests) | no `window.history.state` | Hidden |

`idx > 0` means React Router itself pushed an earlier entry in this tab, so `navigate(-1)` stays on the site (Requirement 4.6). External pages visited in between cannot create an `idx` greater than 0 for a page on this site, because a full page load starts again at 0.

### `src/components/BackButton.tsx`

```ts
export interface BackButtonProps extends WithSx {
  /** "inline" sits in the title bar. "floating" overlays the top-left of the page (home pages). */
  placement?: "inline" | "floating";
}
export const FLOATING_BACK_PATHS = ["/", "/biophoton"] as const;
export function isFloatingBackPath(pathname: string): boolean; // ignores a trailing slash
export default function BackButton(props: BackButtonProps): JSX.Element | null;
```

Behavior:

- Returns `null` when `useCanGoBack()` is false. Nothing is rendered, so no gap, hidden element, or reserved space is left (Requirement 3.1a).
- `onClick` calls `navigate(-1)` (Requirement 4.1). The history stack stays consistent with the browser Back button.
- Markup: MUI `Button` (`variant="contained"`, `disableElevation`, `startIcon={<ArrowBackIcon />}`), text "Back", `aria-label="Go back"`, `data-testid="back-button"`. A native `button`, so Enter and Space work and it is in the tab order (Requirements 3.4, 7.3).
- Colors: `bgcolor: "common.white"`, `color: "primary.dark"`, hover `alpha(common.white, 0.9)`. Text and icon contrast is about 5.7:1 on white (Requirement 3.6).
- Focus: `&.Mui-focusVisible { outline: 2px solid <text.secondary>; outlineOffset: 2px }`. `#333333` on the orange bar is about 6:1.
- Size: `height: MOTION.backButtonHeightPx`, `minHeight: 0`, `minWidth: 0`, `py: 0`, `lineHeight: 1`, and `flexShrink: 0`. The `MuiButtonBase` rule gives 44px minimum below `md`; the `sx` overrides it. The tap target is restored with a transparent `::after` (`position: absolute; inset: -8px 0`, giving 44px) below `md`, so the layout box stays at 28px (Requirements 3.5, 8.3).
- `placement="floating"` adds `position: absolute; top: 12px; left: <gutter>; zIndex: 2`. It uses the same gutters as `PageContainer` (`contentSx`) so it lines up with page content.

### `src/components/PageTitle.tsx` (changed)

The `h1` moves into a flex row with the Back_Button. The breadcrumbs stay below.

```tsx
<PageContainer>
  <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
    <Typography variant="h1" sx={{ ...existing, flex: 1, minWidth: 0 }}>{title}</Typography>
    <BackButton />
  </Box>
  <Breadcrumbs .../>
</PageContainer>
```

When the button is hidden, the row holds only the `h1`, which lays out exactly as before: the `h1` is a flex item with `m: 0`, and the row's height is the `h1` height. When it is shown, the row height is `max(h1, 28px)`, and the `h1` is never shorter than 30px, so the title bar does not grow (Requirement 8.3). A very long title at 375px wide can wrap to an extra line because the button takes about 80px of width. This is covered in the Risks table and by the layout check.

`PageShell` already renders `PageTitle`, so the 52 BioPhoton sub-pages and the 11 main-app pages with a title bar get the button with no page edits (Requirement 3.7).

### `src/components/PageLayout.tsx` (changed)

```tsx
<Box component="main" sx={{ flexGrow: 1, width: "100%", boxSizing: "border-box", position: "relative" }}>
  {isFloatingBackPath(pathname) && <BackButton placement="floating" />}
  <PageErrorBoundary resetKey={pathname}>
    <PageTransition>
      <Outlet />
    </PageTransition>
  </PageErrorBoundary>
</Box>
```

- The floating Back_Button is outside `PageTransition`, so it does not animate or remount with the page (Requirement 2.4).
- It uses `pathname` and a path list instead of route `handle` and `useMatches`, because `useMatches` needs a data router and existing tests render `PageLayout` under `MemoryRouter`.
- The header, footer, and `BackToTop` stay outside `PageTransition` (Requirement 2.4).

### `src/components/PageTransition.tsx`

```tsx
const enter = keyframes`
  from { opacity: 0; transform: translateY(${MOTION.pageShiftPx}px); }
  to   { opacity: 1; transform: none; }
`;

export default function PageTransition({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const reduce = useReducedMotion();
  return (
    <Box
      key={pathname}
      data-page-transition={reduce ? "off" : "on"}
      sx={reduce ? undefined : (t) => ({
        animation: `${enter} ${t.transitions.duration.short}ms ${t.transitions.easing.easeOut} backwards`,
      })}
    >
      {children}
    </Box>
  );
}
```

Why this shape:

- **`key={pathname}`** replays the animation when the pathname changes and not on a query or hash change or a re-render (Requirements 2.1, 2.6). Redirects commit only the final route, so the animation plays once for the final page (Requirement 2.7).
- **Enter-only.** The old page is gone at once, so navigation is never delayed and the new page is mounted, focusable, and readable immediately (Requirement 2.3, Assumption A3). No input is blocked because the animation is pure CSS.
- **`backwards` fill mode.** The `from` frame applies before the animation starts, and nothing is left behind after it ends. A resting `transform` or `opacity` would create a containing block for `position: fixed` and `sticky` descendants; with `backwards` the element is unstyled once it finishes (Requirement 2.10).
- **Only `opacity` and `transform`.** No layout or paint-heavy properties (Requirement 8.4). During the 250ms the content is up to 16px lower; the final size and position are the same as without the animation, and a translate does not change widths, so there is no horizontal overflow and Embla measures the same widths.
- **MUI first (Requirement 2.9).** MUI has no component that fades and translates together (`Fade` only fades, `Slide` moves the whole element off screen, `Grow` scales). The `keyframes` helper is the exception, listed below.
- **Reduced motion.** The wrapper stays (so `key` still remounts) but has no animation (Requirement 6.1).
- **Errors.** The boundary is the parent. When a page throws, the boundary replaces its children with the alert, which is shown unanimated. On the next route change the boundary resets and the new `PageTransition` mounts (Requirement 2.8).

### `src/components/ScrollToTop.tsx` (changed)

```tsx
const positions = new Map<string, number>();

export default function ScrollToTop(): null {
  const { key } = useLocation();
  const type = useNavigationType();
  const keyRef = useRef(key);

  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
    const onScroll = () => positions.set(keyRef.current, window.scrollY);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useLayoutEffect(() => {
    keyRef.current = key;
    const top = type === "POP" ? positions.get(key) ?? 0 : 0;
    window.scrollTo({ top, left: 0, behavior: "instant" });
  }, [key, type]);

  return null;
}
```

- **Instant, before paint.** `useLayoutEffect` runs before the browser paints and `behavior: "instant"` ignores the smooth `scroll-behavior` set on `html`. The new page is at the top when the animation's first frame is drawn (Requirement 2.5).
- **Restore on Back.** Positions are saved per history entry key from scroll events. A `POP` (browser Back, Forward, or `navigate(-1)`) restores the saved position, or 0 if none. This replaces the browser's own restoration (`scrollRestoration = "manual"`), which fires before React has rendered the old page and would clamp to the wrong height (Requirement 4.2).
- **Key, not pathname.** Two entries with the same pathname get separate positions. A query or hash change also scrolls to the top (the app does not use them; the router already treats a changed key as a new entry).
- `RootLayout` in `routes.tsx` still mounts it once for every route (earlier Requirement 4.6).

### `src/components/SiteHeader.tsx` (motion only)

`useReducedMotion()` is called once. `t.transitions` values come from the theme through `sx` callbacks. Nothing about links, structure, breakpoints, or height changes (Requirement 1.6).

| Change | Detail |
|---|---|
| Link hover and focus (Req 1.1) | Add `transition: t.transitions.create(["color"], { duration: t.transitions.duration.shorter })` to `linkBase`. The color change stays under reduced motion (Req 6.2). |
| Active indicator (Req 1.2) | The `borderBottom` stays `3px solid transparent` for every link so no layout moves. A `::before` bar (`position: absolute; left: 0; right: 0; bottom: -3px; height: 3px; bgcolor: accentOrange; transformOrigin: left`) has `transform: selected ? "scaleX(1)" : "scaleX(0)"` and a `transform` transition. When the route changes, the old link's bar shrinks and the new link's bar grows from the left. Under reduced motion, no transition. |
| Dropdown (Req 1.3) | The submenu `ul` gets `transform: translateY(-8px)` when closed and a `transition` on `opacity` and `transform`. The existing open rule on the parent `li` (`&:hover > ul, &:focus-within > ul`) adds `transform: "none"` next to `opacity: 1`. Nested flyouts slide in from the side they open toward (`translateX(-8px)` right, `translateX(8px)` left). Under reduced motion: no transform and `transition: "none"`. |
| Drawer (Req 1.4, 1.5) | `transitionDuration={reduce ? 0 : { enter: duration.enteringScreen, exit: duration.leavingScreen }}`. The existing `onClick={closeDrawer}` on every drawer link closes it with the exit animation as the route changes. |

`::before` is free on these links; the dropdown arrow already uses `::after`.

## Back_Button visibility: scenarios

| Scenario | Result | Requirement |
|---|---|---|
| Open `/about` directly | Hidden | 5.1 |
| Open `/biophoton` directly | Hidden | 5.1, A6 |
| Open `/biophoton/about-ssasr` (redirect) directly | Hidden | 5.5 |
| `/` then click About | Shown on About, back goes to `/` | 3.1, 4.1 |
| `/about` then click the logo | Shown on `/` (floating) | 3.1, A6 |
| Click a breadcrumb or menu link | Shown; Back returns to the page the user clicked from | 4.3 |
| Click Back until the first entry | Button disappears on that page | 4.4 |
| Open a link in a new tab | Hidden in the new tab | 5.4 |
| Reload | Same as before the reload | 5.3 |
| Unknown URL (not-found page) | Hidden on direct entry, shown if navigated from the site | 3.1 |

## Custom Style Exceptions

MUI has no equivalent for these, so they use `keyframes` or `sx` pseudo-elements. Every color, duration, and easing still comes from the theme.

| Where | Custom style | Why MUI has no equivalent |
|---|---|---|
| `PageTransition` | `keyframes` fade + translate | `Fade`, `Slide`, `Grow`, and `Collapse` do not combine a fade with a small offset on a block that stays in flow |
| `SiteHeader` active link | `::before` bar with `scaleX` | No MUI component grows an underline from the left |
| `BackButton` | `::after` hit area below `md` | MUI's tap-target rule makes the box 44px, which would grow the title bar |
| `SiteHeader` dropdown | `transform` on the existing `ul` | The dropdown is a custom list, not an MUI `Menu` |

## Data Models

No data changes (Assumption A9). The only new types are the component props above and `MOTION`.

## Error Handling

| Case | Handling |
|---|---|
| A page throws while rendering | `PageErrorBoundary` shows the alert (no animation). It resets on the next route change; `PageTransition` mounts again (Req 2.8). |
| `window.history.state` is `null` or has no numeric `idx` | `useCanGoBack` returns `false`. The button is hidden. |
| `navigate(-1)` when `idx > 0` but the entry was removed (unusual) | The browser stays on the page; the button still works for the next press. No exception path is needed. |
| `matchMedia` missing (old browser, some tests) | `useReducedMotion` returns `false` (animation runs; it is only 250ms). |
| `behavior: "instant"` unsupported in an older browser | The browser treats an unknown `behavior` as `auto`, which follows the page's CSS (smooth). The scroll still happens before the fade completes; this is a cosmetic difference only. |
| The Back_Button makes a title wrap to an extra line at 375px | Detected by the layout check (Requirement 8.3). Fallbacks in the Risks table. |

## Testing Strategy

Vitest + React Testing Library + fast-check, jsdom. jsdom supports `window.history.replaceState`, so browser routers work in tests. The existing `JsdomSafeRequest` shim from `routing.test.tsx` is reused for client-side navigation.

Helper for tests (in a test utility file): `renderApp(path, { direct })`. For a direct entry it calls `window.history.replaceState(null, "", path)` and creates `createBrowserRouter(routes)`. For an in-site entry it starts at `/`, then calls `router.navigate(path)`.

| File | Covers | Req |
|---|---|---|
| `src/utils/useCanGoBack.test.tsx` | `idx` 0, 1, missing, non-numeric; updates after navigation | 5.2 |
| `src/utils/useReducedMotion.test.tsx` | initial value, live change event, missing `matchMedia` | 6.4 |
| `src/components/BackButton.test.tsx` | hidden on direct entry (deep route, `/`, `/biophoton`); shown after navigation; click returns to previous page; gone on the first entry; first-visit redirect hides it; redirect from another page shows it; accessible name "Go back", visible text "Back"; tab order before the breadcrumb links | 3.3, 3.4, 5.1, 5.5, 9.1 to 9.3 |
| `src/components/BackButton.contrast.test.ts` | contrast of `primary.dark` on white is at least 4.5:1 | 3.6 |
| `src/components/PageTransition.test.tsx` | wrapper remounts when the pathname changes and not when only the query or hash changes; `data-page-transition` is `off` under reduced motion; duration from the theme is 250ms; keyframes `translateY` is at most 16px; only `opacity` and `transform` appear in the keyframes | 2.2, 2.6, 6.1, 9.5, 9.6 |
| `src/components/PageLayout` additions in `LayoutComponents.test.tsx` | floating button only on `/` and `/biophoton`; header and footer not inside `PageTransition`; error boundary still shows the alert | 2.4, 2.8 |
| `src/components/SiteHeader.test.tsx` additions | closed submenu keeps `opacity: 0`; open rule adds `transform: none`; reduced motion removes transforms; drawer duration | 1.1 to 1.5, 6.2 |
| `src/__tests__/backButton.routes.property.test.tsx` | see properties below | 9.4 |

### Properties (fast-check)

| # | Property | Check |
|---|---|---|
| P1 | For every route in the main-app and BioPhoton route lists (no redirects), a direct entry renders no Back_Button | `fc.constantFrom(...paths)`: no `[data-testid="back-button"]` |
| P2 | For every such route, navigating to it from `/` renders exactly one Back_Button, and clicking it returns to `/` | exactly one; location is `/` after click |
| P3 | For a random sequence of k in-site navigations, k clicks on Back end on the first page with no Back_Button | `fc.array(constantFrom(paths), {minLength: 1, maxLength: 6})` |
| P4 | `PageTransition` remounts on a pathname change and does not on a query or hash change | key identity of the wrapper node |

### Existing tests updated in place

| Test | Change | Reason |
|---|---|---|
| `LayoutComponents.test.tsx` `ScrollToTop` | **Done.** The existing test now asserts `scrollTo({ top: 0, left: 0, behavior: "instant" })` (it asserted `scrollTo(0, 0)`); two tests added for restore on POP | Behavior of `ScrollToTop` |
| `src/router/routing.test.tsx` | **Done.** The `JsdomSafeRequest` shim moved to `src/__tests__/helpers/router.tsx` and is imported; assertions unchanged | Shared by the new router tests |
| `PageTitle` tests, `pageHeadings.test.tsx`, `sx.passthrough.test.tsx` | **No change needed.** They passed with the `h1` in a flex row | |
| `SiteHeader.test.tsx`, `SiteHeader.property.test.tsx` | **No change needed.** The existing assertions passed; new motion tests were appended | |
| Test timeouts | `backButton.routes.property.test.tsx` properties have a 120s timeout; they render the whole app many times and exceeded the 5s default under full-suite load | |

Tests are never deleted to make the suite pass.

## Verification

1. `npx tsc --noEmit` and `npm test` after each numbered group of tasks.
2. `npm run build`, then `npm run layout:check` with two changes to `scripts/layout-check.mjs`:
   - Both passes run in a context with `reducedMotion: "reduce"`, so measurements are never taken mid-animation (Requirement 8.2).
   - A second pass opens each route with an init script `history.replaceState({ idx: 1, key: "layout-check", usr: null }, "")`. React Router reads this on load, so the Back_Button is shown. The pass records the title-bar height (`section[data-card-exempt="title bar"]`) and asserts it equals the height from the first pass (button hidden) at every viewport, including 375 x 667, and that exactly one `[data-testid="back-button"]` exists (Requirements 8.1, 8.3). The first pass asserts there is none.
3. Rebuild and run the Docker image, then check by hand: navigate between pages (fade and slide), hover the menu, open the drawer at 375px, open a page directly (no Back button), click through two pages and press Back, and turn on reduced motion in the operating system (no slide or fade).

## Risks

| Risk | Impact | Mitigation |
|---|---|---|
| A long title wraps to an extra line at 375px because the button takes width from the `h1` | Title bar grows on that page; fails Requirement 8.3 | The layout check finds it. Fallbacks in order: reduce the gap and button padding; on `xs` position the button absolutely at the top-right of the title bar (no width taken from the `h1`); if a title still collides, report to the owner, because the visible text "Back" (Requirement 3.3) is the next thing to give. **Outcome:** the first layout check failed at 375x667 only, on 20 of 65 routes (title bar +30px, or +60px on two pages); all other viewports passed. Fallback 1 was applied below `sm` (gap 8px, padding 8px, icon gap 4px, text 0.875rem; about 122px of row width down to about 75px), which left 9 routes failing. Fallback 2 was not applied: an absolutely positioned button would sit on top of the wrapped title text. **Owner decision:** below `sm` the button is arrow-only (36 x 28px box, 44 x 44px hit area, name "Go back"); Requirement 3.3 was amended. This left 2 routes failing at 375x667: `/biophoton/technology/ai-computational` ("AI and Computational Science", 335px of a 343px row) and `/biophoton/facilities/upe-facility` (last line 329px of 343px). With 8px or less to spare, no button fits beside these titles. **Owner decision:** accepted for now, to be revisited. Both routes carry a `backButtonWrap` reason in `scripts/layout-inventory.json`; `layout:check` skips the title and document height comparison for them below 600px wide only, and every other assertion still applies. Final `layout:check`: 455 measurements passed, and these two routes at 375x667 are the only ones whose height changes with the Back button (title bar +30px). |
| `idx` is a React Router internal (stored in `history.state`, not a documented API) | A future React Router major version could rename it | `useCanGoBack` is the single place that reads it; a unit test pins the contract; the router is pinned to `^6.30.6` |
| Duplicating a tab copies its history, so `idx > 0` in a new tab with no useful previous page | Back button shows; `navigate(-1)` goes to the earlier in-site page of the copied history | Acceptable: the copied history is real and in-site |
| `ScrollToTop` takes over scroll restoration (`scrollRestoration = "manual"`) | Positions are kept in memory only, so a full reload loses them and shows the top | Same as before (the old code always scrolled to the top); Back inside the app restores correctly |
| Remounting the page on `key={pathname}` | Pages already differ per route, so little changes; Embla carousels initialize on mount as before | `HeroCarousel` and `EmblaCarousel` tests keep passing; manual check on the home pages |
| Dropdown transform could hide the submenu briefly under the pointer while moving between link and menu | Menu flicker | `pointerEvents` still switches only on `:hover` and `:focus-within` of the parent `li`, which contains both; the offset is 8px and the menu stays attached to the link |
| `behavior: "instant"` is a newer `ScrollBehavior` value | Older browsers fall back to `auto` (smooth, from CSS) | Cosmetic only (Error Handling table) |

## Requirements Traceability

| Requirement | Where it is met |
|---|---|
| 1.1 to 1.7 | `SiteHeader` motion table; theme durations; drawer durations |
| 2.1 to 2.10 | `PageTransition`, `PageLayout`, `ScrollToTop`, `useReducedMotion` |
| 3.1 to 3.8 | `BackButton`, `PageTitle` row, `PageLayout` floating variant, contrast and size rules |
| 4.1 to 4.6 | `BackButton` `navigate(-1)`, `ScrollToTop` restore, `useCanGoBack` |
| 5.1 to 5.7 | `useCanGoBack` scenarios table |
| 6.1 to 6.5 | `useReducedMotion` and its callers |
| 7.1 to 7.4 | CSS-only animation, no focus or `aria-hidden` changes, native `button` |
| 8.1 to 8.5 | `layout-check` two-pass change, 28px button, `opacity`/`transform` only, no new dependency |
| 9.1 to 9.8 | Testing Strategy and Verification |
