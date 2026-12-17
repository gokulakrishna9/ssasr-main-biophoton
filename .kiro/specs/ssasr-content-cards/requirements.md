# Requirements Document

## Introduction

This feature puts cards around the body content of every page of the unified SSASR site (main-site pages in `src/pages` and BioPhoton pages in `src/pages/biophoton`) and makes those cards stand out from the page background, with a hover effect.

The earlier spec `ssasr-smooth-layout` made cards flat, borderless, white (`#FFFFFF`) surfaces with a 10px radius on a `#FAFAFB` page, with no shadow. A white card on a `#FAFAFB` page has a contrast of about 1.04:1, so cards barely show. `customShadows[0]` (`1px 17px 44px 0px #03022912`) is used only for menus and the hero caption. This spec adds a resting treatment (a slightly darker page tone, a 1px divider border, and a soft resting shadow) and a hover effect, defines one reusable `ContentCard` pattern, and applies it to every page.

Work is theme-level first (Material UI v5.18): `MuiCard` and `MuiPaper` overrides and variants in `src/theme/theme.ts`, shadow entries in `src/theme/templateTokens.ts`, then component props, then `sx`. Custom styles are used only where Material UI cannot express them, each listed with its reason in `design.md`.

This is a specification only. Nothing is implemented by writing these documents.

### Current state (observed in the code)

- `MuiCard` (`src/theme/theme.ts`): `elevation` 0, background `background.paper`, radius `shape.borderRadius * 2.5` (10px), `boxShadow: none`, no border. `MuiPaper` `outlined` variant: no border, no shadow. `MuiCardContent` padding `SPACING.card.padding` (3 = 24px).
- `templateColors.page` is `#FAFAFB`, used as `palette.background.default` (Stage, table head cells, research-links band, funding band). `customShadows` has one entry.
- `SPACING.card` is `{ gap: 3.75, padding: 3, compactGap: 3, compactPadding: 2 }` in `src/layout/tokens.ts`.
- Page body content is mostly not in cards. `ContentSection` is a plain `Box` (`component="section"`, `my: 3`). `ImageGallery`, `VideoPlayer`, `FeedbackForm`, `ContactDetails`, `Quotation`, and `Typography` blocks sit directly on the page. `NewsCard`, `DataTable`, `ResearchCard`, `ResearcherCard`, `BiophotonNewsCard`, `PublicationCard`, and `Paper variant="outlined"` blocks are already card surfaces. 25 of the 53 files in `src/pages/biophoton` use `Paper` or `Card` for part of their content.
- `scripts/layout-inventory.json` classifies 12 main routes and 59 BioPhoton routes as Compact (C, at most 1080px high at 1920 x 1080) or Extended (E, at most 2160px). `/research-team` is Compact with 4px spare height (natural height 1076px). `/biophoton` is Extended and measured 2159px at 1920 wide, 1px under 2160.
- `src/__tests__/smoothLayout.sourceScan.test.ts` fails on hex or `rgb()`/`rgba()` literals and non-`inherit` `fontFamily` in `src/components` and `src/pages`.

## Assumptions

Decisions already made by the user:

| # | Assumption or decision | Affects |
|---|---|---|
| A1 | Scope: content sections become cards. The header (`SiteHeader`), the footer (`SiteFooter`), the title bar (`PageTitle`), and the hero carousel (`HeroCarousel` on Home, the hero band and `EmblaCarousel` on BioPhoton Home) are NOT wrapped in cards. The scope covers both the main site and the BioPhoton pages. | Req 1, 7, 8 |
| A2 | Each `ContentSection`, `DataTable`, `ImageGallery` group, form, video group, and similar content block gets its own card, unless a page's content is a single block, in which case that block is the card. | Req 1, 7, 8 |
| A3 | When a Compact page (at most 1080px) goes over its budget after cards are added, spacing is tightened first (`SPACING.card.compactGap`, `SPACING.card.compactPadding`, smaller section margins). Only then is the page reclassified to Extended in `scripts/layout-inventory.json`, with a recorded reason. | Req 9 |
| A4 | The user confirms details the next morning. Open points are listed in "Open questions" at the end of this document and do not block the design or the tasks. | All |

Decisions made in this spec (flagged, change here if the owner disagrees):

| # | Assumption or decision | Affects |
|---|---|---|
| A5 | **Resting treatment.** The page tone `templateColors.page` changes from `#FAFAFB` to `#F1F3F8` (white-to-page contrast about 1.11:1), every card gets a 1px `divider` border, and every card gets a two-layer soft resting shadow (`customShadows[1]`). The border and the page tone carry the edge on screens and printers where shadows are faint. | Req 3 |
| A6 | **Hover effect for all cards, lift for interactive cards only.** Every card deepens its shadow on hover (`customShadows[2]`, no movement). Only an interactive card, one whose whole surface triggers an action (the `interactive` Card variant), also lifts by 2px. Reason: a lift suggests "click me"; lifting a large reading block, a table, or a form while the visitor reads or types is distracting and misleading. A shadow step is feedback without that promise. | Req 4 |
| A7 | **Motion and input guards.** Hover styles apply only inside `@media (hover: hover)`. The transition (200ms ease on `box-shadow` and `transform`) and the lift apply only inside `@media (prefers-reduced-motion: no-preference)`. Under reduced motion, the lift and the transition are disabled; the shadow still changes instantly on hover, because an instant change is not motion. | Req 4, 5 |
| A8 | A heading-only `ContentSection` (no paragraphs) that directly precedes a `DataTable` or a form is the card title of that block, so both sit in one card (examples: `/research-team`, `/members`, `/contact` Feedback). | Req 1, 7 |
| A9 | A block that is already a card (`NewsCard`, `ResearchCard`, `ResearcherCard`, `BiophotonNewsCard`, `PublicationCard`, a `DataTable` used alone, a `Card` or `Paper variant="outlined"` already on a page) is not wrapped again. Cards are never nested. | Req 1 |
| A10 | The 1px border adds 2px to a card's height. This is accepted and budgeted in Req 9. Card borders and shadows are decorative; WCAG 1.4.11 (3:1 for non-text boundaries) applies to the boundaries of controls that are needed to identify them, so a card edge below 3:1 is not a failure. Text on a card and on the page tone must reach 4.5:1. | Req 6 |
| A11 | A page whose Extended budget is already exhausted (`/biophoton`, 1px spare) is handled by tightening first. If it still exceeds 2160px at 1920 x 1080, a recorded `exception` entry is added to `scripts/layout-inventory.json`, because no larger class exists. | Req 9 |
| A12 | Removing the hex color literals and `fontFamily` rules keeps the source scan passing: colors for shadows and the page tone are defined only in `src/theme/templateTokens.ts` and `src/theme/theme.ts`, which the source scan does not read. | Req 11 |

## Glossary

- **Application**: The unified SSASR React application in `ssasr-unified`.
- **Theme**: The single MUI theme exported from `src/theme/theme.ts`.
- **Template_Tokens**: The constants in `src/theme/templateTokens.ts` (colors, `customShadows`, `CARD_RADIUS_FACTOR`).
- **Page_Tone**: `palette.background.default`, the color behind cards. After this feature it is `#F1F3F8` (assumption A5).
- **Card_Surface**: The white (`palette.background.paper`) rounded surface rendered by a MUI `Card`, or by a `Paper` with `variant="outlined"`, with the resting treatment of Requirement 3.
- **Resting_Treatment**: The 1px `divider` border and the `customShadows[1]` shadow of every Card_Surface.
- **Hover_Effect**: The `customShadows[2]` shadow on hover for every card, plus a 2px upward lift for an Interactive_Card.
- **Interactive_Card**: A card whose whole surface triggers an action (a click or press handler on the card, or a `CardActionArea` filling the card). It uses the `interactive` Card variant.
- **Static_Card**: Any card that is not an Interactive_Card.
- **Content_Card**: The reusable `ContentCard` component in `src/components/ContentCard.tsx`, built on MUI `Card` and `CardContent`, that wraps one content block.
- **Content_Block**: One unit of page body content: a `ContentSection`, a `DataTable`, an `ImageGallery` group, a form, a video group, a `ContactDetails` block, a `Quotation`, a list of facts, or a single paragraph block, together with its heading.
- **Page_Chrome**: The `SiteHeader`, the `SiteFooter`, the `PageTitle` title bar and its breadcrumbs, the hero carousel, the BioPhoton hero band and `EmblaCarousel`, the BioPhoton contact strip, and the back-to-top button.
- **Card_Exempt_Marker**: The attribute `data-card-exempt` set to a non-empty reason string on a non-chrome element that is deliberately not in a card (for example a full-width band that holds cards).
- **Compact_Page**: A page classified `C` in `scripts/layout-inventory.json`.
- **Extended_Page**: A page classified `E` in `scripts/layout-inventory.json`.
- **Layout_Check**: The command `npm run layout:check`, which measures every route at 7 viewports in real Chrome and asserts the height budgets.
- **Reduced_Motion**: The browser setting `prefers-reduced-motion: reduce`.
- **Custom_Style_Exception**: A style that the Theme, props, or `sx` cannot express, recorded with a reason in `design.md`.
- **Visitor**: A person using a web browser to view the Application.

## Requirements

### Requirement 1: Which Content Is Carded

**User Story:** As a Visitor, I want each block of page content in its own card, so that I can see where one block ends and the next begins.

#### Acceptance Criteria

1. THE Application SHALL render each Content_Block in the body of every page in `src/pages` and `src/pages/biophoton` inside exactly one Card_Surface.
2. WHERE a page body consists of one Content_Block, THE Application SHALL render that block as the card of the page.
3. WHEN a heading-only `ContentSection` directly precedes a `DataTable` or a form, THE Application SHALL render the heading and the block inside one Card_Surface.
4. WHEN a Content_Block is already a Card_Surface, THE Application SHALL NOT wrap the Content_Block in a second Card_Surface.
5. THE Application SHALL render the Page_Chrome outside any Content_Card.
6. WHEN a full-width page band holds cards (for example the research-links band or the funding band), THE Application SHALL show Page_Tone behind the cards and SHALL mark the band with a Card_Exempt_Marker.
7. THE Application SHALL keep each Content_Block's heading text, heading level, and heading order unchanged when the heading moves inside a card.
8. WHEN a section heading titles one or more cards that are themselves Card_Surfaces (a list of news cards, a grid of research cards, a single featured card), THE Application SHALL render the heading on Page_Tone above those cards and SHALL mark the heading element with a Card_Exempt_Marker.

### Requirement 2: One Reusable Pattern

**User Story:** As a developer, I want one reusable card pattern, so that pages do not repeat card styles.

#### Acceptance Criteria

1. THE Application SHALL provide a Content_Card component in `src/components/ContentCard.tsx` that renders a MUI `Card` containing a MUI `CardContent`.
2. THE Content_Card SHALL accept the `WithSx` props mixin and SHALL merge a caller's `sx` through `mergeSx`.
3. THE Content_Card SHALL accept an `interactive` prop that selects the `interactive` Card variant, a `dense` prop that applies `SPACING.card.compactPadding`, and a `component` prop that selects the root element (default `div`, `section` for headed blocks).
4. THE Content_Card SHALL set the attribute `data-content-card` on its root element.
5. THE Content_Card SHALL forward `aria-labelledby`, `aria-label`, `id`, and `data-testid` to its root element.
6. THE Content_Card SHALL remove the top margin of its first child and the bottom margin of its last child, so that the card padding is the only space around the content.
7. THE Content_Card SHALL contain no `borderRadius`, `boxShadow`, `border`, `backgroundColor`, or `transition` style, because the Theme supplies them.
8. THE `DataTable` SHALL accept a `framed` prop (default true); WHEN `framed` is false, THE `DataTable` SHALL render its table container without its own Card_Surface, so that it can sit inside a Content_Card.
9. THE Application SHALL define the Resting_Treatment and the Hover_Effect once, in the Theme, so that every `Card` and every `Paper variant="outlined"` receives them without per-page styles.

### Requirement 3: Resting Treatment

**User Story:** As a Visitor, I want cards that stand out from the page background at rest, so that I can see them without hovering.

#### Acceptance Criteria

1. THE Theme SHALL set `templateColors.page`, and therefore `palette.background.default`, to `#F1F3F8`.
2. THE Theme SHALL keep `palette.background.paper` as `#FFFFFF`.
3. THE Theme SHALL give `MuiCard` and `MuiPaper` `variant="outlined"` a `border` of 1px solid `palette.divider` and a `boxShadow` equal to `customShadows[1]`.
4. THE Template_Tokens SHALL define `customShadows[1]` as the resting shadow `0px 1px 2px 0px #0302290f, 0px 4px 14px 0px #0302290d`.
5. THE Theme SHALL keep `customShadows[0]` equal to `1px 17px 44px 0px #03022912` and SHALL keep its use for `.MuiMenu-paper` and the hero caption.
6. THE Theme SHALL keep the Card_Radius of 10px (`shape.borderRadius * CARD_RADIUS_FACTOR`).
7. THE contrast ratio between `palette.background.paper` and `palette.background.default` SHALL be at least 1.1:1.
8. THE Theme SHALL keep `MuiCardContent` padding at `theme.spacing(SPACING.card.padding)`.

### Requirement 4: Hover Effect

**User Story:** As a Visitor, I want cards to react when my pointer is over them, so that the page feels responsive.

#### Acceptance Criteria

1. WHILE a pointer hovers over a Static_Card on a device that supports hover, THE Theme SHALL set the card `boxShadow` to `customShadows[2]` and SHALL set no `transform`.
2. WHILE a pointer hovers over an Interactive_Card on a device that supports hover, THE Theme SHALL set the card `boxShadow` to `customShadows[2]` and `transform` to `translateY(-2px)`, and SHALL set `cursor` to `pointer`.
3. THE Template_Tokens SHALL define `customShadows[2]` as the hover shadow `0px 2px 4px 0px #03022914, 0px 12px 28px 0px #03022920`.
4. WHERE motion is allowed, THE Theme SHALL transition `box-shadow` and `transform` of a card for 200ms with the `ease` timing function.
5. WHILE an element inside a card has keyboard focus, THE Theme SHALL set the card `boxShadow` to `customShadows[2]` and SHALL set no `transform`.
6. THE Application SHALL mark as Interactive_Card only a card whose whole surface triggers an action, and SHALL use the Static_Card behavior for every other card.

### Requirement 5: Motion and Input Guards

**User Story:** As a Visitor who is sensitive to motion or uses a touch screen, I want hover motion turned off, so that cards do not move or stick in a hovered state.

#### Acceptance Criteria

1. THE Theme SHALL apply every hover rule of Requirement 4 only inside `@media (hover: hover)`.
2. WHILE Reduced_Motion is set, THE Theme SHALL set the card `transition` to `none` and the card `transform` to `none`, including on hover.
3. THE Theme SHALL apply the transition of Requirement 4.4 and the lift of Requirement 4.2 only inside `@media (prefers-reduced-motion: no-preference)`.
4. WHILE the device has no hover capability, THE Application SHALL show cards with the Resting_Treatment only.
5. THE Theme SHALL leave the browser focus outline and the MUI `focus-visible` outline of every interactive element in or on a card unchanged.
6. WHERE a card is an Interactive_Card, THE Application SHALL provide a `focus-visible` outline on its focusable element, supplied by MUI `CardActionArea` or `ButtonBase`, and the Theme SHALL NOT set `outline: none` on it.

### Requirement 6: Contrast and Accessibility

**User Story:** As a Visitor with low vision, I want text on cards and on the page to stay readable, so that the new look does not reduce legibility.

#### Acceptance Criteria

1. THE Application SHALL provide `text.primary` and `text.secondary` text on `background.paper` and on the new Page_Tone with a contrast ratio of at least 4.5:1.
2. THE Application SHALL provide the table head text (`text.secondary` on `background.default`) with a contrast ratio of at least 4.5:1.
3. THE Application SHALL keep the documented Brand_Colors contrast exceptions (orange on white 2.65:1 and white on orange 2.65:1) unchanged.
4. THE `design.md` SHALL state the measured contrast ratio between a card edge (the `divider` border over Page_Tone) and the Page_Tone, and SHALL explain why WCAG 1.4.11 does not require 3:1 for decorative card borders and shadows (assumption A10).
5. THE Application SHALL keep every `aria-*` attribute, `alt` text, `role`, landmark element, heading level, and keyboard focus order unchanged.
6. THE Application SHALL keep tap targets of at least 44 x 44px at viewports narrower than `md`.
7. WHEN a Content_Card carries a `section` element with a heading, THE Content_Card SHALL keep the `aria-labelledby` link between the section and its heading.

### Requirement 7: Main-Site Pages

**User Story:** As a Visitor, I want every main-site page laid out in cards, so that the whole site looks consistent.

#### Acceptance Criteria

1. THE Application SHALL render each Content_Block on `/` (welcome text and image, quotations, news items, photo gallery teaser, video teaser, research links) inside a Card_Surface, except the hero carousel (Page_Chrome).
2. THE Application SHALL render the following routes with their Content_Blocks in cards: `/about`, `/members`, `/research-projects`, `/research-team`, `/publications`, `/current-research`, `/biophoton-lab-setup`, `/plant-electrophysiology`, `/polyhouse`, `/gallery`, `/contact`, and the not-found page.
3. WHEN `/research-team` or `/members` renders a heading-only `ContentSection` followed by a `DataTable`, THE Application SHALL render the heading and the table in one card (Requirement 1.3), with the table inside `framed={false}`.
4. WHEN `/contact` renders the contact details, each person block, and the feedback form, THE Application SHALL render the details block, each person block, and the Feedback heading with the form as separate cards.
5. WHEN `/gallery` renders the Photos group and the Videos group, THE Application SHALL render each group, with its heading, in one card.
6. THE Application SHALL keep the Dialog lightbox on `/gallery` outside the card layout.
7. THE Application SHALL keep every route, redirect, text, datum, and `data-testid` value unchanged.

### Requirement 8: BioPhoton Pages

**User Story:** As a Visitor, I want the BioPhoton pages laid out in cards in the same way, so that the two parts of the site match.

#### Acceptance Criteria

1. THE Application SHALL render each Content_Block of every page in `src/pages/biophoton` inside a Card_Surface, except the BioPhoton Home hero band, the carousel, and the contact strip (Page_Chrome).
2. WHEN a BioPhoton page is built on `PageShell` with a single block of text, THE Application SHALL render that block as the card of the page (Requirement 1.2).
3. WHEN a BioPhoton page already uses `Paper variant="outlined"`, `Card`, `ResearchCard`, `ResearcherCard`, `PublicationCard`, or `BiophotonNewsCard` for its content, THE Application SHALL keep that surface as the card and SHALL wrap only the remaining Content_Blocks.
4. THE Application SHALL keep copyright gating of images, every CTA link, the `EvidenceMaturityLabel` colors, heading text and order, and all page text unchanged.
5. THE `PageShell` SHALL keep rendering the `PageTitle` title bar and the optional subtitle outside any card.
6. WHEN the BioPhoton Home page renders the Technology Pipeline stepper, the institutional statement, and the funding panel text, THE Application SHALL render each in a card and SHALL render the Research Pillars, Featured Research, Facilities, and funding tier items as cards without nesting.

### Requirement 9: Layout Budgets and Fallback Order

**User Story:** As the site owner, I want cards added without breaking the viewport budgets, so that the layout stays within the earlier limits.

#### Acceptance Criteria

1. THE Application SHALL keep the header at 140px, the title bar at 100px, and the footer at 120px at 1920 x 1080.
2. THE Application SHALL keep Compact_Pages at most 1080px high and Extended_Pages at most 2160px high at 1920 x 1080, or with a recorded `exception`.
3. THE Application SHALL produce no horizontal overflow at 1920 x 1080, 2560 x 1440, 3440 x 1440, 1366 x 768, 1024 x 768, 768 x 1024, and 375 x 667.
4. IF adding cards makes a Compact_Page taller than 1080px at 1920 x 1080, THEN THE Application SHALL first apply `SPACING.card.compactGap`, `SPACING.card.compactPadding` (through the `dense` prop), and smaller section margins on that page.
5. IF a Compact_Page is still taller than 1080px after the tightening of Requirement 9.4, THEN THE Application SHALL reclassify the page to Extended in `scripts/layout-inventory.json` and in the `ssasr-viewport-layout` inventory table, with a recorded reason.
6. IF `/biophoton` is taller than 2160px at 1920 x 1080 after the tightening of Requirement 9.4, THEN THE Application SHALL add a recorded `exception` entry for that route in `scripts/layout-inventory.json` (assumption A11).
7. THE Application SHALL measure `/research-team` at 1080px and `/biophoton` at 2159px as the tightest pages and SHALL record their final heights in `design.md`.
8. THE Application SHALL NOT remove, shorten, or hide content to meet a height budget.
9. THE Layout_Check SHALL pass with zero failures over all routes and 7 viewports.

### Requirement 10: Preserve Content, Structure, and Out-of-Scope Chrome

**User Story:** As the content owner, I want this change to alter presentation only, so that nothing about content or access is lost, and the header can be replaced later.

#### Acceptance Criteria

1. THE Application SHALL keep every route, redirect, page text, datum, heading text, heading level, heading order, `aria-*` attribute, and image `alt` text unchanged.
2. THE Application SHALL keep `src/components/SiteHeader.tsx` unchanged.
3. THE Application SHALL add no Theme `styleOverrides`, `variants`, or `defaultProps` for `MuiDrawer`, `MuiAppBar`, `MuiToolbar`, `MuiList`, `MuiListItemButton`, `MuiListItemIcon`, `MuiListItemText`, or `MuiMenuItem`.
4. THE Application SHALL keep the Stage, the Backdrop, `PageContainer`, the MUI default breakpoints, and the 1024px header collapse breakpoint unchanged.
5. THE Application SHALL keep the Brand_Colors (orange `#ff7800`, teal `#02706c`), the Nunito font stack, and the template palette entries other than `background.default` unchanged.
6. THE Application SHALL keep the existing `data-testid` values (`news-card`, `news-item`, `research-links`, and the others in the existing tests).

### Requirement 11: Use of Material UI and Recorded Exceptions

**User Story:** As a developer, I want styling done through MUI in a fixed order, so that custom CSS stays minimal and visible.

#### Acceptance Criteria

1. THE Application SHALL apply visual changes in this order: Theme (`MuiCard` and `MuiPaper` `styleOverrides` and `variants`, `customShadows`, palette), then component props, then `sx`.
2. THE Application SHALL use Material UI v5.18 only and SHALL add no new CSS file and no new UI library or runtime dependency.
3. THE Application SHALL read colors, radii, shadows, and spacing from `theme.palette`, `theme.shape`, `theme.customShadows`, `theme.spacing`, `CARD_RADIUS_FACTOR`, and `SPACING`, and SHALL add no hex or `rgb()`/`rgba()` literal and no `fontFamily` other than `inherit` to `src/components` or `src/pages`.
4. THE `design.md` SHALL list each Custom_Style_Exception with the reason MUI cannot express it.
5. THE Application SHALL keep `src/__tests__/smoothLayout.sourceScan.test.ts` passing.

### Requirement 12: Verification

**User Story:** As a developer, I want automated checks that every content block is in a card and that the card styles are correct, so that the look stays correct as pages change.

#### Acceptance Criteria

1. THE vitest suite SHALL assert the Theme card values: the border, the Resting_Treatment shadow, the Hover_Effect shadow and lift, the `interactive` variant, the `@media (hover: hover)` and `@media (prefers-reduced-motion)` rules, the new Page_Tone, the unchanged Card_Radius, and the unchanged `customShadows[0]`.
2. THE vitest suite SHALL assert the contrast ratios of Requirement 6.1 and 6.2 and the white-to-Page_Tone ratio of Requirement 3.7.
3. THE vitest suite SHALL assert that the Content_Card renders a MUI `Card` with `data-content-card`, merges `sx`, forwards `aria-labelledby` and `data-testid`, supports `interactive`, `dense`, and `component`, and that `DataTable` honors `framed`.
4. THE vitest suite SHALL include a render-level test that, for every route in `scripts/layout-inventory.json` plus the not-found route, renders the page and fails when a Content_Block element in the page body (a paragraph, a heading of level 2 to 6, a table, a form, an image, a video, an iframe, a list, or an address outside Page_Chrome and Card_Exempt_Marker elements) has no `[data-content-card]` ancestor or Card_Surface ancestor.
5. THE render-level test SHALL fail when a card is nested inside another card, and SHALL fail when a `data-card-exempt` attribute has an empty value.
6. THE vitest suite SHALL keep the existing tests passing, and a test that fails only because of an intended change SHALL be updated in place and never deleted.
7. THE final state SHALL pass `npx tsc --noEmit`, `npm test`, `npm run build`, and `npm run layout:check`.
8. THE final state SHALL include a real-browser check, run and then removed, of the computed hover style of a Static_Card and an Interactive_Card, with and without Reduced_Motion.

## Out of Scope

- The left navigation, the top bar, and `SiteHeader.tsx` (replaced in a later spec).
- New content, new routes, new data, and copy changes.
- Dark mode and a theme switcher.
- A card-based redesign of the footer, the title bar, or the hero carousel.
- Skeleton loaders, card entrance animations, and card reordering.

## Open questions

These do not block the design or the tasks. The user will confirm them the next morning.

1. Page tone: is `#F1F3F8` acceptable, or should the page stay near the Template `#FAFAFB` and rely on the border and shadow? (assumption A5)
2. Hover scope: is "shadow on all cards, lift on interactive cards only" the intended behavior, or should every card lift? (assumption A6)
3. Reduced motion: should the instant shadow change on hover also be disabled under Reduced_Motion, or only the lift and the transition? (assumption A7)
4. Border: is a visible 1px border wanted on every card, given it adds 2px per card? (assumptions A5, A10)
5. If `/research-team` or `/biophoton` cannot meet its budget after tightening, is reclassification (`/research-team` to E) and a recorded `exception` (`/biophoton`) acceptable? (assumptions A3, A11)
6. Should the heading-only sections on `/members`, `/research-team`, and `/contact` share one card with their table or form? (assumption A8)
