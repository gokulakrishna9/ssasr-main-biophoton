# Requirements Document

## Introduction

This feature adds two things to the unified SSASR site: animation when the user navigates between pages, and a Back button on a page the user navigated to from another page of the site, so the user can return to the page they came from. The Back button is hidden when the user opened the page directly.

Both changes build on the existing React Router 6 data router (`createBrowserRouter`), the shared `PageLayout` (header, `main` with `Outlet`, footer), `ScrollToTop`, and the shared theme in `src/theme/theme.ts`. Animation uses Material UI's transition components and theme transitions first, and CSS keyframes only where MUI has no equivalent. No new dependency is added unless the design shows MUI cannot meet a requirement.

### Current state (observed in the code)

- `src/router/routes.tsx` renders `RootLayout` (mounts `ScrollToTop` and an `Outlet`) around `PageLayout`. `PageLayout` renders `SiteHeader`, `main` containing `PageErrorBoundary` and `Outlet`, `SiteFooter`, and `BackToTop`.
- A route change swaps the page inside `main` instantly. `ScrollToTop` calls `window.scrollTo(0, 0)` in an effect on every pathname change.
- `PageTitle` renders the title bar (orange `primary.main` band with the `h1` and a `Breadcrumbs` trail). BioPhoton pages get it through `PageShell`; the main-app pages use it directly or through their own markup.
- No page has a Back button. The only way back is the browser's Back button or a breadcrumb link.
- The only motion in the app is `HeroCarousel` autoplay, the `BackToTop` button, and smooth scrolling. `PageLayout` and `HeroCarousel` already check `prefers-reduced-motion`. `CssBaseline` has no reduced-motion rule in the theme beyond what `ssasr-smooth-layout` added.
- Layout is measured by `npm run layout:check` (Playwright, real Chrome) against height budgets: Compact pages fit 1920 x 1080, Extended pages stay within 2160px (`ssasr-viewport-layout`).

## Assumptions

Each assumption can be changed before design starts; the affected requirement is named.

| # | Assumption | Affects |
|---|---|---|
| A1 | "Animate page navigation" means two things: (a) the navigation controls in the header (link hover and active state, dropdown menus, mobile drawer) animate, and (b) the page content animates when the route changes. Both are in scope. | Req 1, 2 |
| A2 | The page transition applies to the content area (`main`). The header and footer stay in place and do not animate on route change. | Req 2 |
| A3 | The transition is a short fade combined with a small upward slide. Total duration is at most 300ms. The outgoing page is not held on screen, so navigation is never delayed by an animation. If the design finds that an exit animation can be added without delaying navigation, it may. | Req 2 |
| A4 | "Return to where he started from" means the previous location in the user's own history for this site session (the page they clicked from), including its scroll position when the browser restores it. It does not mean the home page. | Req 4 |
| A5 | The Back button is shown only when the user navigated to the current page from another page of this site. When there is no previous in-site location (the user opened the page directly, from a bookmark, from a search result or external link, or in a new tab), the Back button is not rendered at all. There is no fallback target. | Req 3, 5 |
| A6 | The rule in A5 applies to every route equally, including the two home pages (`/` and `/biophoton`) and the not-found page. A home page shows the Back button when the user arrived from another page of the site (for example by clicking the logo), and hides it on a direct visit. | Req 3 |
| A7 | The Back button sits inside the existing title bar (`PageTitle`), not above or below it, so it adds no page height. Compact pages must still fit 1080px. | Req 3, 8 |
| A8 | Editing `SiteHeader.tsx` is allowed for this spec, but only for motion. Its links, menu structure, breakpoints, collapse behavior, and height budget do not change. | Req 1 |
| A9 | Changing data (navigation items, content, routes, redirects) is out of scope. | All |

## Glossary

- **Application**: The unified SSASR React application in `ssasr-unified`.
- **Page_Transition**: The animation that plays on the content area when the route changes.
- **Nav_Motion**: Animation of the header navigation controls: link hover and active state, dropdown menus, and the mobile drawer.
- **Back_Button**: The control on a page that returns the user to the previous in-site location.
- **Home_Pages**: The routes `/` and `/biophoton`.
- **Previous_Location**: The location the user was on immediately before the current page, within the current browser history for this site. It exists only when the user navigated to the current page from another page of this site.
- **Direct_Entry**: Arriving at a page with no Previous_Location: typing the URL, a bookmark, a search result or external link, a new tab, or a page reload that is the first history entry of the site.
- **Reduced_Motion**: The user setting `prefers-reduced-motion: reduce`.
- **Title_Bar**: The `PageTitle` component (the orange band with the `h1` and the breadcrumbs).

## Requirements

### Requirement 1: Animated navigation controls

**User Story:** As a visitor, I want the navigation menu to respond smoothly when I use it, so that moving through the site feels polished.

#### Acceptance Criteria

1. WHEN the pointer hovers over or keyboard focus lands on a top-level header link, THE Application SHALL change its appearance with a transition of 150ms to 250ms.
2. THE header SHALL mark the link of the current page with an active indicator that animates in (for example an underline growing from the left) when the route changes.
3. WHEN a dropdown menu opens or closes, THE Application SHALL animate it with a fade and a small slide of at most 200ms.
4. WHEN the mobile navigation drawer opens or closes, THE Application SHALL animate it with a slide of at most 300ms.
5. WHEN the user activates a navigation link on a Compact viewport and the drawer is open, THE drawer SHALL close with its closing animation as the route changes.
6. THE animations in this requirement SHALL NOT change the header links, menu structure, collapse breakpoint, or header height (Assumption A8).
7. THE animations SHALL use theme transition values (`theme.transitions`) for duration and easing, so one change adjusts them all.

### Requirement 2: Page transition on route change

**User Story:** As a visitor, I want pages to ease in when I navigate, so that the change from one page to another is not abrupt.

#### Acceptance Criteria

1. WHEN the route pathname changes, THE Application SHALL play the Page_Transition on the content of `main` (Assumption A2).
2. THE Page_Transition SHALL be a fade from opacity 0 to 1 combined with a vertical slide of no more than 16px, with a total duration of no more than 300ms (Assumption A3).
3. THE Page_Transition SHALL NOT delay navigation: the new page SHALL be mounted, focusable, and readable by assistive technology immediately, and no input SHALL be blocked while the animation runs.
4. THE header, footer, and `BackToTop` button SHALL NOT animate or remount on route change.
5. WHEN the route changes, THE Application SHALL continue to scroll to the top of the page (the existing `ScrollToTop` behavior), and the scroll SHALL happen before the animation starts so the user does not see the new page animate from a scrolled position.
6. WHEN the pathname does not change (a query or hash change, or a re-render), THE Application SHALL NOT replay the Page_Transition.
7. WHEN a route is a redirect (a section root redirecting to its first sub-page, or a legacy path), THE Application SHALL play the Page_Transition once, for the final page only.
8. IF a page throws while rendering, THEN THE `PageErrorBoundary` SHALL still catch it and reset on the next route change, and the Page_Transition SHALL NOT hide the error message.
9. THE Page_Transition SHALL be built from MUI transition components and `theme.transitions` (Requirement 1.7), with CSS keyframes only if MUI has no equivalent.
10. THE Page_Transition SHALL NOT add layout shift: during and after the animation, the content area SHALL have the same size and position as without it, and the transition SHALL NOT create horizontal scrolling at any viewport.

### Requirement 3: Back button on navigated pages

**User Story:** As a visitor, I want a Back button on the page I navigated to, so that I can return to where I came from without using the browser controls.

#### Acceptance Criteria

1. WHEN a Previous_Location exists, THE Application SHALL render one Back_Button on the current page, on any route (main-app pages, the Home_Pages, all BioPhoton sub-pages, and the not-found page) (Assumptions A5, A6).
1a. WHEN the page is a Direct_Entry, THE Application SHALL NOT render the Back_Button, and SHALL NOT leave an empty gap, hidden element, or reserved space where it would be.
2. THE Back_Button SHALL be rendered inside the Title_Bar, on the same row as the page heading or directly above the breadcrumbs, so it adds no page height (Assumption A7). The two Home_Pages (`HomePage`, `BiophotonHomePage`) have no Title_Bar; there the Back_Button SHALL be positioned over the top-left corner of the page content (absolutely positioned, taking no layout space) and SHALL NOT cover the header links or the hero text.
3. THE Back_Button SHALL show an arrow icon and the visible text "Back". ON viewports narrower than `sm` (600px), THE Back_Button SHALL show the arrow icon only, so long page titles keep their line count; its accessible name stays "Go back" (Requirement 3.4). (Decided by the owner after the layout check in task 11.1.)
4. THE Back_Button SHALL have an accessible name of "Go back", SHALL be a native `button` or link that is reachable by keyboard in the tab order before the breadcrumb links, and SHALL show a visible focus outline.
5. ON viewports narrower than `md`, THE Back_Button SHALL have a tap target of at least 44 x 44px.
6. THE Back_Button SHALL be readable against the Title_Bar background, meeting a contrast ratio of at least 4.5:1 for its text and icon.
7. THE Back_Button SHALL come from one shared component, and every page SHALL get it through the shared title bar path (`PageTitle`, and `PageShell` for BioPhoton pages), so no page adds its own copy.
8. THE Back_Button SHALL NOT appear more than once in the document and SHALL NOT duplicate the header or breadcrumb links in the accessibility tree under the same name.

### Requirement 4: Back button returns to the starting page

**User Story:** As a visitor, I want Back to take me to the page I just came from, so that I can continue where I left off.

#### Acceptance Criteria

1. WHEN the user activates the Back_Button and a Previous_Location exists, THE Application SHALL navigate to the Previous_Location (Assumption A4), using the router's history navigation (`navigate(-1)`), so the history stack stays consistent with the browser Back button.
2. WHEN the user returns this way, THE Application SHALL restore the Previous_Location's scroll position where the browser provides it, and otherwise show the top of the page.
3. WHEN the user reached the current page through a breadcrumb link, a section redirect, or a legacy redirect, THE Back_Button SHALL still go to the page the user was on before that, not to the redirect source.
4. WHEN the user activates the Back_Button repeatedly, THE Application SHALL step back one history entry per activation. WHEN the user reaches a page that has no Previous_Location, THE Back_Button SHALL no longer be rendered on that page.
5. THE Application SHALL decide that a Previous_Location exists from the router's own history state (for example `location.key !== "default"`), and SHALL NOT use `document.referrer` or an external site as the Previous_Location.
6. THE Back_Button SHALL NOT navigate away from the site. A Previous_Location on another origin SHALL NOT be used.

### Requirement 5: Hidden on direct entry

**User Story:** As a visitor who opened a page directly, I do not want a Back button that has nowhere sensible to go.

#### Acceptance Criteria

1. IF the page is a Direct_Entry, THEN THE Back_Button SHALL be hidden (Assumption A5).
2. THE Application SHALL decide this from the history index (`idx`) that React Router stores in `window.history.state`: the Back_Button is shown when `idx` is greater than 0. The location key is not enough, because a redirect on the first visit gets a new key but does not add a history entry. THE Application SHALL NOT use `document.referrer`, `window.history.length`, or an external site.
3. WHEN the user reloads the page, THE Back_Button SHALL be shown or hidden by the same rule as before the reload (shown if the reloaded entry has an in-site entry before it in the same tab history, hidden otherwise).
4. WHEN the user opens a link in a new tab, THE Back_Button SHALL be hidden in that tab.
5. WHEN the user arrives through a redirect (a section root redirect or a legacy path) from another page of the site, THE Back_Button SHALL be shown. WHEN the redirect is the first entry of the visit, THE Back_Button SHALL be hidden.
6. THE Back_Button SHALL appear or disappear without changing the Title_Bar height (Requirement 8.3).
7. THE base path (`import.meta.env.BASE_URL`) SHALL be respected: the rule SHALL work when the site is served under a sub-path.

### Requirement 6: Reduced motion

**User Story:** As a visitor who is sensitive to motion, I want animations turned off, so that the site is comfortable to use.

#### Acceptance Criteria

1. WHILE Reduced_Motion is active, THE Application SHALL NOT slide or fade the Page_Transition; the new page SHALL appear at once.
2. WHILE Reduced_Motion is active, THE Nav_Motion SHALL change state immediately, with no sliding of menus or the drawer. A color change on hover or focus MAY remain.
3. THE Application SHALL apply the reduced-motion rule from one shared place (the theme or a single hook), and SHALL NOT repeat the media query in each component.
4. WHEN the user changes the system setting while the page is open, THE Application SHALL follow the new setting without a reload.
5. THE Back_Button SHALL behave the same under Reduced_Motion (it has no motion of its own beyond a hover color change).

### Requirement 7: Accessibility and focus

**User Story:** As a keyboard or screen reader user, I want navigation to remain predictable when pages animate.

#### Acceptance Criteria

1. THE Page_Transition SHALL NOT trap or move keyboard focus, and SHALL NOT use `aria-hidden` on the new page at any time.
2. WHEN the route changes, THE Application SHALL keep the current behavior for focus (no new focus jump introduced by this feature).
3. THE Back_Button SHALL be operable with Enter and Space, and SHALL have the same label for all users.
4. Content, headings (text, level, order), routes, redirects, `aria-*` attributes, `alt` text, `data-testid` values, and existing focus outlines SHALL NOT change, apart from the new Back_Button and the Nav_Motion styles.

### Requirement 8: Layout and performance

**User Story:** As the site owner, I want the new motion and button to leave the layout alone and stay fast.

#### Acceptance Criteria

1. THE existing layout budgets (Compact pages fit 1920 x 1080, Extended pages at most 2160px at 1920px width, no horizontal overflow) SHALL still pass after this feature, as measured by `npm run layout:check`.
2. THE layout check SHALL run with animations disabled or complete (for example by emulating Reduced_Motion in Playwright, or by waiting for the transition to end), so that measurements are not taken mid-animation.
3. THE Back_Button SHALL fit in the Title_Bar without increasing the Title_Bar height at any measured viewport, including 375 x 667.
4. THE Page_Transition SHALL animate only `opacity` and `transform`, so it does not trigger layout, and SHALL stay at 60fps in Chrome on a mid-range laptop for the heaviest page.
5. THE feature SHALL NOT add a runtime dependency larger than 10 kB gzipped, and SHALL add none if MUI and React Router meet the requirements.

### Requirement 9: Testing

**User Story:** As a maintainer, I want tests that keep this behavior from regressing.

#### Acceptance Criteria

1. THE test suite SHALL include unit tests that the Back_Button is not rendered on a Direct_Entry (a memory router started on a deep route, on `/`, and on `/biophoton`), and is rendered after navigating from one page to another.
2. THE test suite SHALL include a test that activating the Back_Button returns to the Previous_Location, and that the Back_Button is gone once the user is back on the first entry.
3. THE test suite SHALL include a test that a redirect as the first entry hides the Back_Button, and a redirect reached from another page shows it.
4. THE test suite SHALL include a property test that, for every route in the main-app and BioPhoton route lists (excluding redirects), exactly one Back_Button is rendered after navigating to it from another page, and none is rendered on a Direct_Entry.
5. THE test suite SHALL include a test that the Page_Transition replays when the pathname changes, and does not replay when only the query or hash changes.
6. THE test suite SHALL include a test that under Reduced_Motion the transition has duration 0 (or is skipped).
7. Existing tests that fail only because of an intended change SHALL be updated in place to assert the new value, and tests SHALL NOT be deleted to make the suite pass.
8. `npx tsc --noEmit`, `npm test`, `npm run build`, and `npm run layout:check` SHALL pass at the end of the work.
