# Requirements Document

## Introduction

This feature gives every page of the unified SSASR site a consistent layout built around a 1920 x 1080 design size (16:9). At that size, the page content fits neatly in the viewport without excessive scrolling. On larger screens the page keeps the same frame, is centered, and the empty space is filled. On smaller screens, visibility and legibility take priority over fitting everything in one screen.

The work uses Material UI's own layout tools: `Container`, `Grid`, `Stack`, `Box`, responsive `sx` values, `theme.breakpoints`, `theme.spacing`, and `useMediaQuery`. Custom CSS is written only where MUI has no equivalent, and it is passed to components through the `sx` prop.

### Current state (observed in the code)

- `PageLayout` wraps every page in a column with `minHeight: 100vh`. The main area is capped at `maxWidth: 1440px` with 15px side padding. Wider screens get an empty white margin.
- Pages use `Container maxWidth="lg"` (1200px) or a 1140px inner width, so on a 1920px screen most content occupies about 60% of the width.
- The header is a logo row (25px top padding) above a navigation row. It becomes sticky after the hero. Below 1024px it collapses to a drawer.
- The footer is a full dark section followed by a copyright strip.
- Vertical sizes are set per component (hero `maxHeight: 520` at `md`, gallery tiles 150px, BioPhoton cards 160 to 360px images). Nothing budgets the vertical space of a screen.
- The BioPhoton components and several main components do not accept an `sx` prop, so a page cannot adjust their styles.
- The visual-parity spec states that theme breakpoints keep the MUI defaults (`xs 0, sm 600, md 900, lg 1200, xl 1536`). This spec respects that.

## Decisions Assumed in This Document

Each decision can be changed before design starts; the affected requirement is named.

| # | Decision | Assumed value | Affects |
|---|---|---|---|
| D1 | Behaviour above 1920 x 1080 | The page frame is capped at 1920px wide and is not scaled up. It is centered, and the space around it is filled with a background color. The alternative is to scale the frame up uniformly to fit larger 16:9 screens. | Requirement 2 |
| D2 | Meaning of "fits without excessive scrolling" | Two page classes. Compact pages fit completely in 1920 x 1080. Extended pages may scroll, up to 2 screens (2160px) in total height at 1920px width, and use multi-column layouts to stay within that. | Requirements 3, 4 |
| D3 | Smaller screens | No fixed frame below 1920px width. The layout is fluid, may scroll vertically, and never scrolls horizontally. | Requirement 5 |
| D4 | Verification of layout | Layout is measured in a real browser at fixed viewports with an automated script (Playwright, added as a dev dependency). Unit tests in jsdom cannot measure layout. | Requirement 10 |
| D5 | Scope | All 12 main-app pages, the BioPhoton home page, and the 52 BioPhoton sub-pages, plus the shared header and footer. | Requirement 1 |

## Glossary

- **Application**: The unified SSASR React application in `ssasr-unified`.
- **Design_Viewport**: A viewport of exactly 1920 x 1080 CSS pixels.
- **Stage**: The centered page frame that holds the header, content, and footer. At the Design_Viewport it is 1920px wide and at least 1080px tall.
- **Backdrop**: The area outside the Stage on larger screens, filled with a background color.
- **Page_Layout**: The `PageLayout` component that renders the Stage for every route.
- **Compact_Page**: A page whose full content, including header and footer, fits in the Design_Viewport with no vertical scrolling.
- **Extended_Page**: A page that cannot fit in one screen (for example lists, galleries, long text) and may scroll as set by D2.
- **Fold**: The bottom edge of the viewport at load time, before the Visitor scrolls.
- **Layout_Budget**: The vertical space, in pixels, allotted to the header, title bar, content area, and footer at the Design_Viewport.
- **Layout_Tokens**: The named layout constants (stage width, stage height, header height budget) defined once and shared.
- **MUI_Primitives**: Material UI layout components and utilities: `Container`, `Grid`, `Stack`, `Box`, `useMediaQuery`, `theme.breakpoints`, `theme.spacing`, and responsive `sx` values.
- **Visitor**: A person using a web browser to view the Application.
- **Large_Viewport**: A viewport wider than 1920px or taller than 1080px.
- **Small_Viewport**: A viewport narrower than 1920px.
- **Mobile_Viewport**: A viewport narrower than 600px.

## Requirements

### Requirement 1: Page Inventory and Classification

**User Story:** As a developer, I want every page assigned a layout class and a measured baseline, so that the work is complete and verifiable page by page.

#### Acceptance Criteria

1. THE Application SHALL keep a Page Layout Inventory (in the design document) that lists every route: the 12 main-app pages, the BioPhoton home page, and the 52 BioPhoton sub-pages.
2. THE Page Layout Inventory SHALL record, for each route, its class (Compact_Page or Extended_Page), its document height at the Design_Viewport before the change, and its document height after the change.
3. THE initial presumption SHALL be that Home, Gallery, Publications, Research Projects, the BioPhoton home page, and the BioPhoton lists (publications, researchers, news and events, funding) are Extended_Pages, and all other pages are Compact_Pages. The inventory SHALL correct this presumption from measurement.
4. WHEN a Compact_Page cannot fit within the Design_Viewport after layout changes, THEN THE Page Layout Inventory SHALL reclassify it as an Extended_Page and record the reason.

### Requirement 2: Stage Frame and Larger Screens

**User Story:** As a Visitor on a large monitor, I want the site centered at its designed size with no stretched content, so that it looks the same as on a 1920 x 1080 screen.

#### Acceptance Criteria

1. THE Page_Layout SHALL render a Stage whose width is the viewport width up to a maximum of 1920px.
2. WHEN the viewport is wider than 1920px, THE Page_Layout SHALL center the Stage horizontally and fill the remaining space on both sides with the Backdrop.
3. THE Backdrop SHALL use a color from the Theme (a theme palette token), and SHALL NOT be pure black or leave the browser default white as an unstyled gap.
4. THE Stage SHALL keep the 16:9 frame of the Design_Viewport for Compact_Pages: its minimum height SHALL be the viewport height, capped at 1080px (CSS `min(100vh, 1080px)`), which equals the width multiplied by 9/16 at 1920px.
5. WHEN the viewport is taller than the Stage and the page is a Compact_Page, THE Page_Layout SHALL center the Stage vertically and fill the space above and below with the Backdrop.
6. THE Page_Layout SHALL NOT scale content with CSS `transform` or browser zoom, so that text stays crisp and the sticky header keeps working.
7. THE Stage SHALL have a visible edge treatment on Large_Viewports (for example a subtle shadow from `theme.shadows`), so the frame is distinguishable from the Backdrop.
8. THE Page_Layout SHALL define the stage width, stage height, and aspect ratio once, in the Layout_Tokens, and every component SHALL read them from there.

### Requirement 3: Vertical Budget at 1920 x 1080

**User Story:** As a Visitor, I want to see the page's main content without scrolling at 1920 x 1080, so that the first screen is useful.

#### Acceptance Criteria

1. THE Application SHALL allocate the Layout_Budget at the Design_Viewport as: header at most 140px, page title bar at most 100px, footer at most 120px, and the remaining content area at least 720px.
2. WHEN a Compact_Page is shown at the Design_Viewport, THE page SHALL fit completely, header to footer, in 1080px with no vertical scrollbar.
3. WHEN an Extended_Page is shown at the Design_Viewport, THE header, page title, and the first block of content SHALL be visible above the Fold.
4. THE Application SHALL use the width of the Stage for content, by laying out content in 2, 3, or 4 columns with `Grid` at the `lg` and `xl` breakpoints and above, instead of one column limited to 1140px.
5. THE content inside the Stage SHALL keep a readable line length: paragraph text SHALL NOT exceed 100 characters per line at the Design_Viewport (use `ch`-based `maxWidth` in `sx` or a two-column text layout).
6. THE hero carousel on the main Home page and the BioPhoton home page SHALL be sized so that the header, hero, and the heading of the next section are visible at the Design_Viewport.
7. THE footer SHALL be compact at the Design_Viewport: contact details and related-site links SHALL be arranged in one horizontal row of columns, followed by the copyright strip.

### Requirement 4: Extended Pages

**User Story:** As a Visitor reading a long page, I want the content arranged to keep scrolling short, so that I do not scroll through a narrow column on a wide screen.

#### Acceptance Criteria

1. THE total document height of an Extended_Page at the Design_Viewport SHALL be at most 2160px (two screens), unless the content is a list that exceeds this by data volume; in that case the list SHALL use a multi-column or paged layout and the exception SHALL be recorded in the Page Layout Inventory.
2. THE gallery SHALL show tiles in a grid whose column count is derived from the available width with `Grid` and responsive `size` or `xs/sm/md/lg/xl` values, not from fixed pixel widths.
3. THE publication, news, and researcher lists SHALL use `Grid` columns at `md` and above.
4. WHEN a list has more than the number of rows that fit in two screens, THE list SHALL either paginate with the MUI `Pagination` component or use a "show more" control.
5. THE back-to-top control and the sticky header SHALL keep working on Extended_Pages.

### Requirement 5: Smaller Screens

**User Story:** As a Visitor on a laptop, tablet, or phone, I want all content readable and reachable, so that nothing is cut off or too small to use.

#### Acceptance Criteria

1. THE Application SHALL NOT impose a fixed 1920 x 1080 frame on a Small_Viewport. The Stage SHALL be fluid at 100% of the viewport width.
2. THE Application SHALL NOT produce horizontal scrolling at any viewport width from 320px upward.
3. WHEN the viewport is narrower than the `md` breakpoint, THE multi-column layouts SHALL collapse to one column in source order, so that the main content comes before secondary content.
4. THE body text SHALL be at least 14px and tap targets (buttons, links in menus, form controls) SHALL be at least 44 x 44px at viewports narrower than `md`.
5. THE vertical scrolling on a Small_Viewport SHALL be unrestricted. THE Application SHALL NOT shrink fonts, images, or spacing below their readable sizes to avoid scrolling.
6. THE header SHALL keep the existing collapse to a drawer at 1024px and below, and the header height budget SHALL NOT exceed 25% of the viewport height at 360 x 640.
7. THE images SHALL scale down with the container (`maxWidth: '100%'`, `height: 'auto'`) and keep their aspect ratio.
8. WHERE the viewport height is less than 700px (for example landscape phones), THE sticky header SHALL NOT take more than 20% of the viewport height.

### Requirement 6: Use of Material UI

**User Story:** As a developer, I want layout built from MUI's own mechanisms, so that the code is consistent and easy to maintain.

#### Acceptance Criteria

1. THE layout SHALL use MUI_Primitives for structure, spacing, and responsiveness: `Container`, `Grid`, `Stack`, `Box`, responsive `sx` values, `theme.spacing`, and `theme.breakpoints` (`up`, `down`, `between`).
2. THE Application SHALL read conditions about screen size from `theme.breakpoints` (in `sx` values or `useMediaQuery`), not from hard-coded media query strings, except for the existing header collapse query.
3. THE Application SHALL NOT change the values of the default MUI breakpoints. WHERE a rule needs the 1920px width, it SHALL use `theme.breakpoints.up(LAYOUT.stageWidth)` from the Layout_Tokens.
4. THE Application SHALL write a custom style only where no MUI primitive provides it (the Stage frame, the Backdrop, the 16:9 minimum height). Each custom style SHALL be defined once, as a shared `sx` object in a layout module.
5. THE Application SHALL use `theme.palette`, `theme.shadows`, and `theme.shape` values for colors, shadows, and radii in new styles, and SHALL NOT add new hard-coded hex colors.
6. THE Application SHALL NOT add a second stylesheet, global CSS file, or CSS-in-JS library for this feature.

### Requirement 7: Styles Passed Through the `sx` Property

**User Story:** As a developer, I want pages to pass layout styles to components, so that one component can be reused in different layouts without edits.

#### Acceptance Criteria

1. EVERY reusable component that renders a visible root element SHALL accept an optional `sx` prop of type `SxProps<Theme>` and apply it to its root element.
2. WHEN a component has its own base styles, THE component SHALL merge them with the passed `sx` using an array (`sx={[base, ...(Array.isArray(sx) ? sx : [sx])]}`), so that the passed styles override the base styles.
3. THE components covered SHALL include all components in `src/components` and `src/components/biophoton` that render markup, including `PageLayout`, `PageTitle`, `SectionTitle`, `ContentSection`, `SiteHeader`, `SiteFooter`, `ImageGallery`, `HeroCarousel`, `DataTable`, `NewsCard`, `BiophotonNewsCard`, `ResearchCard`, `ResearcherCard`, `PublicationCard`, `PageShell`, `SectionHeading`, `CtaButton`, `EvidenceMaturityLabel`, and `EmblaCarousel`.
4. THE pages SHALL pass page-specific layout (columns, spacing, maximum widths) to components through `sx`, and SHALL NOT wrap components in extra `Box` elements solely to apply styles that `sx` can apply directly.
5. THE passing of `sx` SHALL NOT change the rendered output of a component when `sx` is omitted.
6. THE components SHALL still receive content through props only and SHALL NOT import from `src/data`.

### Requirement 8: Header, Footer, and Shell Changes

**User Story:** As a Visitor, I want the header and footer to take little vertical space on a large screen and stay usable on small ones.

#### Acceptance Criteria

1. THE Site_Header SHALL show the logo and the navigation on one row at the `xl` breakpoint (1536px) and above, so that its height stays within the header budget of Requirement 3.1, and SHALL use two rows with reduced spacing between 1024px and 1535px.
2. THE Site_Header SHALL keep the sticky behaviour, the dropdown and nested menus (including the "BioPhoton Research" menu), the collapsed drawer below 1024px, and the current-item marking.
3. WHEN the Site_Header is sticky, THE Stage SHALL keep its position so that the content does not jump.
4. THE Site_Header and Site_Footer SHALL be inside the Stage and SHALL NOT extend into the Backdrop, except that the sticky header SHALL stay within the Stage width on Large_Viewports.
5. THE footer SHALL stay at the bottom of the Stage on Compact_Pages shorter than the Stage, and SHALL follow the content on Extended_Pages.
6. THE page error boundary and the back-to-top control SHALL keep working, and the back-to-top control SHALL appear inside the Stage's right edge on Large_Viewports.

### Requirement 9: Preserve Existing Behaviour and Content

**User Story:** As the content owner, I want the layout work to change presentation only, so that no content, route, or feature is lost.

#### Acceptance Criteria

1. THE Application SHALL keep every route, redirect, page title, and page content unchanged.
2. THE Application SHALL keep the base-path behaviour (`VITE_BASE_PATH`) and the nginx and Docker configuration working.
3. THE existing Test_Suite (261 tests) SHALL pass after the change. WHEN a test asserts markup or styles that this feature intentionally changes, THE test SHALL be updated to the new expected structure and the change SHALL be noted in the design document.
4. THE Application SHALL keep passing `npm run build` (type check and bundle) with zero TypeScript errors.
5. THE changes SHALL keep the existing accessibility behaviour: heading order, `aria-current` on navigation, image `alt` text, keyboard focus, and visible focus outlines.

### Requirement 10: Verification

**User Story:** As a developer, I want a repeatable way to check the layout, so that I can prove the fit at 1920 x 1080 and the behaviour on other screens.

#### Acceptance Criteria

1. THE Application SHALL include an automated layout check, run in a real browser, that loads each route at each of these viewports: 1920 x 1080, 2560 x 1440, 3440 x 1440, 1366 x 768, 1024 x 768, 768 x 1024, and 375 x 667.
2. WHEN a route is loaded at 1920 x 1080, THE check SHALL assert that Compact_Pages have a document height at most 1080px, and that Extended_Pages have a document height at most 2160px, or are recorded as exceptions in the Page Layout Inventory.
3. WHEN a route is loaded at 2560 x 1440 or 3440 x 1440, THE check SHALL assert that the Stage width is 1920px, that the Stage is horizontally centered (equal left and right space), and that the Backdrop is not the default white.
4. WHEN a route is loaded at any viewport, THE check SHALL assert that the document has no horizontal scrollbar (`scrollWidth` does not exceed `clientWidth`).
5. THE check SHALL write a report with the measured heights per route and viewport, which is used to fill the Page Layout Inventory.
6. THE unit tests in jsdom SHALL cover the `sx` merge behaviour (Requirement 7) and the Layout_Tokens, because jsdom cannot measure layout.
7. THE final result SHALL pass the layout check, the Test_Suite, and the build.

## Out of Scope

- Changing page text, images, colors, fonts, or the brand design beyond what the layout needs.
- Scaling the frame above 1920 x 1080 (see D1; this would be a separate decision).
- Adding or removing routes.
- Dark mode and the runtime theme switcher.
- Performance work such as code-splitting the 640 kB bundle.
