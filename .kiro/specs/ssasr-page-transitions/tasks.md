# Implementation Plan: SSASR Page Transitions and Back Button

## Overview

Add page-change animation, header navigation motion, and a Back button to the unified SSASR site. The Back button shows only when the user navigated to the page from another page of the site. The work adds two hooks (`useReducedMotion`, `useCanGoBack`), a `PageTransition` and a `BackButton` component, changes `ScrollToTop`, `PageTitle`, `PageLayout`, and `SiteHeader`, and extends `scripts/layout-check.mjs`. The requirements are in `requirements.md` and the design in `design.md` in this folder. Implementation language is TypeScript (React 18, MUI v5.18, React Router 6, Vitest, fast-check).

Conventions for every task:

- Apply styling in this order: theme values (`theme.transitions`, `theme.palette`), then component props, then `sx`. Custom styles (`keyframes`, `::before`, `::after`, `transform`) only where the design's Custom Style Exceptions table lists them.
- Read durations and easing from `theme.transitions`. Read the numbers 16, 8, 28, and 44 from `MOTION` in `src/layout/tokens.ts`; do not repeat them elsewhere. Add no new hex colors outside the ones already in `SiteHeader.tsx` (`tokens.accentOrange` and friends), and add no CSS files.
- Import `keyframes` from `@emotion/react`. Add no new dependency.
- Reduced motion is decided only by `useReducedMotion`. Do not add a `matchMedia` call or a global reduced-motion CSS rule anywhere else, and do not change the `MuiCssBaseline` entry in `src/theme/theme.ts` (a theme test asserts it).
- Content, routes, redirects, headings (text, level, order), data, `aria-*` attributes, `alt` text, `data-testid` values (apart from the new `back-button`), and existing focus outlines do not change. Do not edit anything under `src/pages`, `src/data`, or the other specs in `.kiro/specs`.
- `SiteHeader.tsx` changes are for motion only: no change to links, menu structure, collapse breakpoint, or header height.
- Existing tests that fail only because of an intended change are updated in place to assert the new behavior, and the change is noted in the design's "Existing tests updated in place" table. Tests are never deleted to make the suite pass.
- Run `npx tsc --noEmit` and `npm test` at the end of each numbered group. Do not start the next group while either fails.
- Do not commit or push unless the user asks.
- Tests that navigate with the router under jsdom reuse the `JsdomSafeRequest` shim from `src/router/routing.test.tsx` (copy it into a shared test helper `src/__tests__/helpers/router.tsx` in task 1.4, and import it from there).

## Tasks

- [x] 1. Motion tokens, hooks, and test helper
  - [x] 1.1 Add `MOTION` to the layout tokens
    - In `src/layout/tokens.ts`, add `MOTION = { pageShiftPx: 16, menuShiftPx: 8, backButtonHeightPx: 28, tapTargetPx: 44 } as const` with the doc comments from the design; leave `LAYOUT` and `SPACING` unchanged
    - Re-export `MOTION` from `src/layout/index.ts`
    - _Requirements: 2.2, 3.5, 8.3_
  - [x] 1.2 Create `useReducedMotion`
    - Create `src/utils/useReducedMotion.ts` using `useSyncExternalStore` over `window.matchMedia("(prefers-reduced-motion: reduce)")`, subscribing to its `change` event
    - Return `false` when `window.matchMedia` is not a function (server snapshot and missing API)
    - Create `src/utils/useReducedMotion.test.tsx`: initial `true` and `false`, a live `change` event updates the value, missing `matchMedia` returns `false`
    - _Requirements: 6.3, 6.4_
  - [x] 1.3 Create `useCanGoBack`
    - Create `src/utils/useCanGoBack.ts`: call `useLocation()` (so the component re-renders on navigation) and return `typeof window.history.state?.idx === "number" && window.history.state.idx > 0`
    - Create `src/utils/useCanGoBack.test.tsx`: `idx` 0, 1, missing (`null` state), and non-numeric all give the expected result; the value updates after a router navigation
    - _Requirements: 4.5, 5.1, 5.2_
  - [x] 1.4 Create the shared router test helper
    - Create `src/__tests__/helpers/router.tsx` exporting the `JsdomSafeRequest` shim (installed once on import) and `renderApp(path, { direct })` that renders `createBrowserRouter(routes)` inside the theme provider
    - For `direct: true`, call `window.history.replaceState(null, "", path)` before creating the router. For `direct: false`, start at `/` with `replaceState(null, "", "/")` and then call `router.navigate(path)`
    - Update `src/router/routing.test.tsx` to import the shim from the helper instead of defining it, with no change to its assertions
    - _Requirements: 9.1, 9.2_
- [x] 2. Checkpoint - Tokens, hooks, helper
  - Run `npx tsc --noEmit` and `npm test`; both must pass before group 3 starts.
- [x] 3. Scroll behavior
  - [x] 3.1 Update `ScrollToTop`
    - In `src/components/ScrollToTop.tsx`, implement the design's version: a module-level `Map` of scroll positions keyed by `location.key`, a passive `scroll` listener that records `window.scrollY` for the current key, `history.scrollRestoration = "manual"`, and a `useLayoutEffect` on `[key, type]` that scrolls to the saved position for `POP` and to 0 otherwise, with `behavior: "instant"`
    - Keep `RootLayout` in `src/router/routes.tsx` mounting it once for every route
    - _Requirements: 2.5, 4.2_
  - [x] 3.2 Update and extend the `ScrollToTop` tests
    - In `src/components/LayoutComponents.test.tsx`, update the existing `ScrollToTop` test in place: assert `scrollTo` is called with `{ top: 0, left: 0, behavior: "instant" }` on mount and after each navigation
    - Add a test: after scrolling to 400 on page A, navigating to B and going back (`POP`), `scrollTo` is called with `top: 400`; a back to an entry with no saved position scrolls to 0
    - _Requirements: 2.5, 4.2, 9.7_
- [x] 4. Page transition
  - [x] 4.1 Create `PageTransition`
    - Create `src/components/PageTransition.tsx` as in the design: a `Box` with `key={pathname}`, `data-page-transition` set to `"on"` or `"off"`, and (when motion is allowed) `animation: ${enter} ${duration.short}ms ${easing.easeOut} backwards`, where `enter` is a `keyframes` from `opacity: 0; transform: translateY(MOTION.pageShiftPx px)` to `opacity: 1; transform: none`
    - Use `useReducedMotion()`; under reduced motion add no animation but keep the wrapper and the `key`
    - _Requirements: 2.1, 2.2, 2.3, 2.6, 2.7, 2.9, 2.10, 6.1, 8.4_
  - [x] 4.2 Mount it in `PageLayout`
    - In `src/components/PageLayout.tsx`, wrap `<Outlet />` with `<PageTransition>` inside `PageErrorBoundary`; keep the header, footer, and `BackToTop` outside it
    - Do not change the `PageErrorBoundary` class or its `resetKey`
    - _Requirements: 2.1, 2.4, 2.8_
  - [x] 4.3 Page transition tests
    - Create `src/components/PageTransition.test.tsx`: the wrapper node is replaced when the pathname changes and kept when only the query or hash changes (property P4, `fc.constantFrom` over a few paths); `data-page-transition` is `"off"` under reduced motion and `"on"` otherwise; the theme duration used is 250ms and at most 300ms; a theme-independent check that the keyframes `translateY` equals `MOTION.pageShiftPx` and is at most 16; only `opacity` and `transform` appear in the keyframes
    - In `LayoutComponents.test.tsx`, add tests for `PageLayout`: header, footer, and the back-to-top container are not inside `[data-page-transition]`; a page that throws still shows the error alert, and the alert resets on the next route change
    - _Requirements: 2.2, 2.4, 2.6, 2.8, 6.1, 9.5, 9.6_
- [x] 5. Checkpoint - Scroll and page transition
  - Run `npx tsc --noEmit` and `npm test`; both must pass before group 6 starts.
- [x] 6. Back button
  - [x] 6.1 Create `BackButton`
    - Create `src/components/BackButton.tsx` with `placement?: "inline" | "floating"`, `FLOATING_BACK_PATHS = ["/", "/biophoton"]`, and `isFloatingBackPath(pathname)` (ignores one trailing slash)
    - Return `null` when `useCanGoBack()` is false. Otherwise render an MUI `Button` (`variant="contained"`, `disableElevation`, `startIcon` `ArrowBackIcon` from `@mui/icons-material/ArrowBack`) with visible text "Back", `aria-label="Go back"`, `data-testid="back-button"`, and `onClick={() => navigate(-1)}`
    - Style: `bgcolor: "common.white"`, `color: "primary.dark"`, hover `alpha(common.white, 0.9)`, `height: MOTION.backButtonHeightPx`, `minHeight: 0`, `minWidth: 0`, `py: 0`, `lineHeight: 1`, `flexShrink: 0`; focus-visible outline `2px solid` `text.secondary` with offset 2; below `md`, an `::after` hit area (`position: absolute`, `inset: -8px 0`) so the tap target is `MOTION.tapTargetPx`
    - `placement="floating"` adds `position: absolute`, `top: 12`, `left` equal to the `contentSx` gutters (`xs` 16px, `md` 32px, `xl` 80px), and `zIndex: 2`; accept and merge `sx` with `mergeSx`
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 4.1, 4.6, 5.1, 7.3_
  - [x] 6.2 Add it to `PageTitle`
    - In `src/components/PageTitle.tsx`, put the `h1` and `<BackButton />` in a flex row (`display: flex`, `alignItems: center`, `justifyContent: space-between`, `gap: 2`); give the `h1` `flex: 1` and `minWidth: 0`; keep the breadcrumbs below the row and every existing style and prop unchanged
    - Do not add the button to any page file; `PageShell` and the 12 main-app pages get it through `PageTitle`
    - _Requirements: 3.2, 3.7, 3.8, 8.3_
  - [x] 6.3 Add the floating variant to `PageLayout`
    - In `src/components/PageLayout.tsx`, give `main` `position: "relative"` and render `<BackButton placement="floating" />` before `PageErrorBoundary` only when `isFloatingBackPath(pathname)`; keep it outside `PageTransition`
    - _Requirements: 2.4, 3.1, 3.2_
  - [x] 6.4 Back button unit tests
    - Create `src/components/BackButton.test.tsx` using `renderApp`: hidden on a direct entry at a deep route, at `/`, and at `/biophoton`; shown after navigating from `/` to `/about`; clicking it returns to `/`; it is gone once the first entry is reached; a direct visit to a section redirect (for example `/biophoton/about-ssasr`) hides it and a redirect reached from another page shows it; accessible name "Go back" and visible text "Back"; the button comes before the breadcrumb links in tab order; the floating variant renders on `/` and `/biophoton` and not inline on other routes; the not-found page follows the same rule
    - Create `src/components/BackButton.contrast.test.ts`: contrast of `theme.palette.primary.dark` on `common.white` is at least 4.5:1, and of `text.secondary` on `primary.main` (the focus outline) at least 3:1
    - _Requirements: 3.3, 3.4, 3.6, 4.1, 4.4, 5.1, 5.5, 9.1, 9.2, 9.3_
  - [x] 6.5 Back button property tests
    - Create `src/__tests__/backButton.routes.property.test.tsx` with fast-check: P1 (direct entry renders none for every main-app and BioPhoton route, redirect routes excluded), P2 (navigating from `/` renders exactly one and clicking returns to `/`), P3 (for a random sequence of 1 to 6 in-site navigations, the same number of Back clicks ends on the first page with no button)
    - Build the route list from `routes` and `createBiophotonRoutes()` so a new page is covered automatically
    - _Requirements: 3.8, 9.4_
  - [x] 6.6 Update affected existing tests
    - Run the suite; for `PageTitle` tests, `src/pages/pageHeadings.test.tsx`, and `src/components/sx.passthrough.test.tsx`, update in place only if a test fails because the `h1` is now inside a flex row. Heading text, level, and order must still be asserted
    - Record any change in the design's "Existing tests updated in place" table
    - _Requirements: 7.4, 9.7_
- [x] 7. Checkpoint - Back button
  - Run `npx tsc --noEmit` and `npm test`; both must pass before group 8 starts.
- [x] 8. Header navigation motion
  - [x] 8.1 Link transition and active indicator
    - In `src/components/SiteHeader.tsx`, call `useReducedMotion()` once. Add a `color` transition (`theme.transitions.create("color", { duration: duration.shorter })`) to `linkBase`, kept under reduced motion
    - For the top-level desktop links: keep `borderBottom: 3px solid transparent` for every link, add `position: "relative"` and a `::before` bar (`left: 0`, `right: 0`, `bottom: -3px`, `height: 3px`, background `tokens.accentOrange`, `transformOrigin: left`) with `transform: selected ? "scaleX(1)" : "scaleX(0)"` and a `transform` transition of `duration.shorter`; no transition under reduced motion
    - Keep `aria-current`, the bold weight, and the orange text color of the selected link
    - _Requirements: 1.1, 1.2, 1.6, 1.7, 6.2_
  - [x] 8.2 Dropdown slide
    - On the desktop submenu `ul` elements (top-level and nested), add `transform` (`translateY(-8px)` for the top-level menu, `translateX(-8px)` for a right-opening flyout, `translateX(8px)` for a left-opening flyout, using `MOTION.menuShiftPx`) and a transition on `opacity` and `transform` of `duration.shorter`
    - Add `transform: "none"` to the existing open rules (`&:hover > ul, &:focus-within > ul`) next to `opacity: 1`; keep the `opacity: 0` and `pointerEvents: "none"` closed state and add no `visibility` or `display` change
    - Under reduced motion: `transform: "none"` in both states and `transition: "none"`
    - _Requirements: 1.3, 1.6, 1.7, 6.2_
  - [x] 8.3 Drawer durations
    - Set `transitionDuration` on the `Drawer` to `0` under reduced motion, and otherwise `{ enter: duration.enteringScreen, exit: duration.leavingScreen }`; keep `onClick={closeDrawer}` on every drawer link
    - _Requirements: 1.4, 1.5, 6.2_
  - [x] 8.4 Header motion tests
    - Extend `src/components/SiteHeader.test.tsx`: a closed submenu keeps `opacity: 0` and has a `transform` and an `opacity`/`transform` transition; the open rule includes `transform: none`; under reduced motion there is no transform offset and the transition is `none`; the selected link's `::before` has `scaleX(1)` and the others `scaleX(0)`; the drawer's `transitionDuration` is 0 under reduced motion and the theme values otherwise; activating a drawer link closes the drawer
    - Assert all durations are at most 250ms for links and at most 200ms for dropdowns, and the drawer durations are at most 300ms
    - If an existing header test fails because of the indicator change, update it in place and record it in the design
    - _Requirements: 1.1 to 1.7, 6.2, 9.7_
- [x] 9. Checkpoint - Header motion
  - Run `npx tsc --noEmit` and `npm test`; both must pass before group 10 starts.
- [x] 10. Layout check
  - [x] 10.1 Reduced motion and a Back-button pass
    - In `scripts/layout-check.mjs`, create every browser context with `reducedMotion: "reduce"` so no measurement is taken mid-animation
    - Add a second pass per viewport: a context with `page.addInitScript(() => history.replaceState({ idx: 1, key: "layout-check", usr: null }, ""))` that visits every route and records `titleBar` (existing selector) and the count of `[data-testid="back-button"]` as `backButtons`; store these as `withBack` on each result
    - Add assertions under `--assert`: the first pass finds 0 Back buttons on every route; the second pass finds exactly 1 on every route; where both passes have a title bar, `withBack.titleBar.height` equals `titleBar.height` at every viewport (including 375x667); document height and horizontal overflow of the second pass obey the existing budgets
    - Keep the report format and the existing assertions; add a line for the new results to the console summary
    - _Requirements: 8.1, 8.2, 8.3_
- [x] 11. Verification
  - [x] 11.1 Full automated checks
    - Run `npx tsc --noEmit`, `npm test`, `npm run build`, and `npm run layout:check` (needs Chrome); all must pass
    - If the layout check reports a title bar that grows with the Back button (long title at 375px), apply the design's Risks fallbacks in order and record the one used in the design: reduce the gap and button padding; position the button absolutely at the top right on `xs`; and if a title still collides, stop and ask the user about the visible "Back" text (Requirement 3.3)
    - _Requirements: 8.1, 8.3, 9.8_
  - [x] 11.2 Run it in Docker and check by hand
    - Rebuild with `docker build -t ssasr-unified .`, replace the `ssasr-unified` container (`docker rm -f ssasr-unified`, then `docker run -d --name ssasr-unified -p 8081:8080 ssasr-unified`), and wait for it to report healthy
    - Check in a browser at http://localhost:8081: pages fade and slide in when navigating; menu links, the active underline, and dropdowns animate; the drawer slides at 375px; a page opened directly has no Back button; after clicking from one page to another the Back button shows and returns to the first page with its scroll position; the Back button on `/` after clicking the logo is at the top-left and does not cover hero text; turning on reduced motion in the operating system removes the slide and fade
    - Report anything that could not be checked (for example no browser available) instead of marking it done
    - _Requirements: 1.1 to 1.5, 2.1 to 2.5, 3.1 to 3.6, 4.1 to 4.4, 5.1, 6.1, 6.2_
  - [x] 11.3 Final check
    - Confirm no file under `src/pages`, `src/data`, or the other specs changed (`git status`), that no new dependency was added to `package.json`, and that the design's Risks and "Existing tests updated in place" tables reflect what was done
    - _Requirements: 7.4, 8.5, 9.8_

## Notes

- Each task references specific requirements for traceability.
- jsdom tests prove component output, theme values, history rules, and contrast ratios. They cannot prove how the animation looks or that the title bar keeps its height; `layout:check` and the manual check in 11.2 do.
- The Back button depends on `window.history.state.idx`, which React Router writes. `useCanGoBack` is the only place that reads it, and its unit test pins the contract.
- Decisions to confirm with the owner when reviewing: the Back button on the two home pages (floating, top-left), the white pill style, and the visible "Back" text on small screens (the first thing to change if a long title wraps at 375px).

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["1.4"] },
    { "id": 2, "tasks": ["2"] },
    { "id": 3, "tasks": ["3.1", "4.1"] },
    { "id": 4, "tasks": ["3.2", "4.2"] },
    { "id": 5, "tasks": ["4.3"] },
    { "id": 6, "tasks": ["5"] },
    { "id": 7, "tasks": ["6.1"] },
    { "id": 8, "tasks": ["6.2", "6.3"] },
    { "id": 9, "tasks": ["6.4", "6.5"] },
    { "id": 10, "tasks": ["6.6"] },
    { "id": 11, "tasks": ["7"] },
    { "id": 12, "tasks": ["8.1", "8.2", "8.3"] },
    { "id": 13, "tasks": ["8.4"] },
    { "id": 14, "tasks": ["9"] },
    { "id": 15, "tasks": ["10.1"] },
    { "id": 16, "tasks": ["11.1"] },
    { "id": 17, "tasks": ["11.2"] },
    { "id": 18, "tasks": ["11.3"] }
  ]
}
```
