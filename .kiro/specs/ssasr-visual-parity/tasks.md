# Implementation Plan: SSASR Visual Parity

## Overview

Restyle the existing React site to match http://ssasr.org/ and replace the hand-written `HeroCarousel` slide mechanism with Embla Carousel (`embla-carousel-react` + `embla-carousel-autoplay`). Implementation language is TypeScript (React 18, MUI v5, Vitest, fast-check). Work proceeds in this order: dependencies and test infrastructure, theme, shared logic and data, then one task group per component, then non-regression checks.

Conventions for every task:
- Fonts are self-hosted through `@fontsource/roboto` and `@fontsource/open-sans` (the design default), not a Google Fonts `<link>`.
- Any `npm install` must run with the environment variable `NODE_OPTIONS=--use-system-ca` (PowerShell: `$env:NODE_OPTIONS="--use-system-ca"; npm install ...`).
- New property tests go in new `*.property.test.tsx` files, each with `{ numRuns: 100 }` and a comment `// Feature: ssasr-visual-parity, Property N: <title>`.
- Do not modify anything under `.kiro/specs/ssasr-react-website`.
- Existing tests that fail only because of the Embla swap or an intended style change are updated in place to assert the same behavior or the new style (Requirement 8.2). These update tasks are not optional.

## Tasks

- [x] 1. Add dependencies and Embla test infrastructure
  - [x] 1.1 Install runtime dependencies
    - Run `npm install embla-carousel-react embla-carousel-autoplay @fontsource/roboto @fontsource/open-sans` with `NODE_OPTIONS=--use-system-ca`
    - Confirm all four packages are under `dependencies` in `package.json` and present in `package-lock.json`
    - _Requirements: 1.7, 7.19, 8.9_

  - [x] 1.2 Add jsdom support for Embla in `src/setupTests.ts`
    - Add a `ResizeObserver` mock and an `IntersectionObserver` mock
    - Add a default `window.matchMedia` mock that individual tests can override
    - Keep all existing setup behavior unchanged
    - _Requirements: 8.3_

  - [x] 1.3 Load self-hosted fonts in `src/main.tsx`
    - Import the `@fontsource/roboto` and `@fontsource/open-sans` weights the theme uses (400 and 700)
    - _Requirements: 1.7_

- [x] 2. Update the MUI theme
  - [x] 2.1 Update `src/theme/theme.ts` with the Live_Site tokens
    - Palette: primary `#ff7800`, secondary `#02706c`, background `#ffffff`, light section `#f5f5f5`, body text `#7c7c7c`, strong text `#2b2b2b`, nav hover `#474747`
    - Typography: body `'Roboto', 'Open Sans', sans-serif` at 14px; h1 to h6 `'Georgia', sans-serif` bold
    - Component overrides: link color orange with teal hover; primary button orange, white text, `8px 12px` padding
    - Add the 1024px header-collapse breakpoint without changing the MUI default breakpoints
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.10, 6.8_

  - [x] 2.2 Update `src/theme/theme.test.ts`
    - Assert the new palette, typography, link, button and breakpoint values
    - Re-verify the 4.5:1 contrast pairs and list the documented exceptions from the design (orange on white, white on orange, `#9d9c9c` on white, `#777777` on `#292929`, `#7c7c7c` on white and `#f5f5f5`)
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.9, 1.10, 8.2_

- [x] 3. Add shared logic, data shape and `SectionTitle`
  - [x] 3.1 Create `src/utils/scrollThreshold.ts`
    - Export `isPastStickyThreshold(scrollY: number, thresholdPx: number): boolean` returning `scrollY > thresholdPx`
    - _Requirements: 2.9, 2.10, 2.11_

  - [ ]* 3.2 Write property test for the sticky threshold
    - Create `src/utils/scrollThreshold.property.test.ts`
    - **Property 5: Sticky header and back-to-top visibility are an exact threshold comparison**
    - **Validates: Requirements 2.9, 2.10, 2.11**

  - [x] 3.3 Nest the "Current Research" items in the navigation data
    - Add `subItems?: NavItem[]` to `NavItem` in `src/data/types.ts`
    - In `src/data/navigation.ts`, nest the four Current Research children under the "Current Research" item
    - Keep the same label and route set
    - _Requirements: 2.5, 2.12_

  - [x] 3.4 Create `src/components/SectionTitle.tsx`
    - Props: `children: string`, `centered?: boolean`
    - Open Sans, 16px, bold, uppercase, 1px letter spacing, color `#2b2b2b`, with a 3px high, 65px wide `#ff7800` underline
    - _Requirements: 1.8_

  - [ ]* 3.5 Write property test for `SectionTitle`
    - Create `src/components/SectionTitle.property.test.tsx`
    - **Property 1: Section title styling is content-invariant**
    - **Validates: Requirements 1.8**

- [x] 4. Checkpoint - Foundation
  - Ensure all tests pass, ask the user if questions arise.

- [x] 5. Header, navigation and back-to-top
  - [x] 5.1 Restyle `src/components/SiteHeader.tsx`
    - Logo on white with 25px top padding and 10px bottom margin
    - Desktop (1024px and up): one row, 14px link padding, `#9d9c9c` links, `#474747` on hover, current item `#ff7800` bold with a 3px bottom border
    - Render the `subItems` dropdown (240px wide, white, `0 0 25px rgba(0,0,0,0.1)` shadow, `1px solid #ccc` item borders, shown on hover) and a down-triangle only when `subItems` is non-empty
    - Below 1024px: toggler button right of the logo; drawer is a full-width white list with `1px solid #ddd` separators and inline sub-items (30px left margin, `3px solid #eee` left border)
    - Use `isPastStickyThreshold` for the sticky state (hero height on the home page, header height elsewhere)
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9, 2.10, 2.12_

  - [x] 5.2 Create `src/components/BackToTop.tsx`
    - Props: `visible: boolean`, `onActivate: () => void`
    - Render nothing when not visible
    - _Requirements: 2.11_

  - [x] 5.3 Wire `src/components/PageLayout.tsx`
    - Track scroll position, compute `visible` with `isPastStickyThreshold`, render `BackToTop`, and make `onActivate` call `window.scrollTo({ top: 0, behavior: 'smooth' })`
    - Apply the 1440px maximum width and 15px side padding page container; keep `PageErrorBoundary` unchanged
    - _Requirements: 2.9, 2.10, 2.11, 4.10, 5.7_

  - [x] 5.4 Update existing `SiteHeader.test.tsx` and `SiteHeader.property.test.tsx`
    - Adapt assertions to the nested navigation data, the 1024px collapse and the new link styles
    - Add example tests for dropdown hover style, toggler alignment and drawer inline sub-items
    - _Requirements: 2.2, 2.3, 2.4, 2.6, 2.7, 2.8, 8.2_

  - [ ]* 5.5 Write property tests for `SiteHeader`
    - Create `src/components/SiteHeader.subMenu.property.test.tsx`
    - **Property 2: Nav link and current-item styling are content-invariant and route-exact**
    - **Property 3: Sub-menu indicator presence matches sub-item presence**
    - **Property 4: Mobile drawer lists exactly the given items and sub-items**
    - **Validates: Requirements 2.3, 2.4, 2.5, 2.8**

  - [ ]* 5.6 Write unit tests for `BackToTop`
    - Create `src/components/BackToTop.test.tsx`
    - Hidden when `visible` is false; shown when true; click calls `onActivate`
    - _Requirements: 2.11_

- [x] 6. Hero carousel on Embla
  - [x] 6.1 Rewrite `src/components/HeroCarousel.tsx` with Embla
    - Use `useEmblaCarousel({ loop: true, watchDrag: slides.length > 1 }, plugins)` where plugins is `[Autoplay({ delay: 5000, stopOnMouseEnter: true, stopOnFocusIn: true })]` only when there is more than one slide and `prefers-reduced-motion: reduce` is not set (guard a missing `matchMedia` by enabling autoplay)
    - Keep `HeroCarouselProps`, and keep `stepIndex`, `nextIndex` and `prevIndex` exported with unchanged behavior
    - Keep `role="region"`, `aria-roledescription="carousel"`, and the "Previous slide" and "Next slide" accessible names; call `emblaApi?.scrollPrev()`, `scrollNext()` and `scrollTo(i)`
    - Bullets track `selectedScrollSnap()` with `aria-current` on the active bullet; hide controls and bullets for 0 or 1 slide; render no image for 0 slides
    - Caption: 320px white card, 25px padding, `0 0 12px rgba(0,0,0,0.2)` shadow, bottom 25px and right 12px from 768px up; full width below the image with no shadow under 768px; title bold 16px `#474747` with 15px bottom margin
    - Controls and bullets at the bottom right in `#474747`
    - Call `emblaApi?.destroy()` in the effect cleanup
    - Remove the old hand-written slide and timer code
    - _Requirements: 4.2, 4.3, 4.4, 4.5, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 7.9, 7.10, 7.11, 7.12, 7.13, 7.14, 7.15, 7.16, 7.17, 7.18_

  - [x] 6.2 Update existing `src/components/HeroCarousel.test.tsx` for Embla
    - Keep control lookups by accessible name; mock `embla-carousel-react` (and `embla-carousel-autoplay` where needed) so `scrollPrev`, `scrollNext`, `scrollTo`, `selectedScrollSnap` and `destroy` are observable under jsdom
    - Keep the assertions for wrap-around, bullets, alt text, single-slide and empty-slide cases, expressed against the Embla-backed markup
    - _Requirements: 7.5, 7.6, 7.7, 7.8, 7.10, 7.11, 7.15, 7.16, 8.2, 8.3_

  - [x] 6.3 Update existing `src/components/HeroCarousel.property.test.tsx` for Embla
    - Keep the `stepIndex`, `nextIndex` and `prevIndex` properties unchanged
    - Adapt any property that rendered the old slider DOM to the Embla-backed component
    - **Property 23: Carousel index stepping is circular for any slide count**
    - **Validates: Requirements 7.4, 7.7, 7.8, 7.17, 8.2**

  - [ ]* 6.4 Write Embla behavior unit tests
    - Create `src/components/HeroCarousel.embla.test.tsx`
    - Assert the Autoplay option `delay` is 5000
    - With fake timers, advancing 5000ms advances exactly one slide
    - Hover and focus pause, and leaving resumes
    - `prefers-reduced-motion: reduce` omits the Autoplay plugin
    - Unmount calls `emblaApi.destroy()`
    - Drag and swipe (Requirement 7.9) is not tested under jsdom; it is verified manually in a browser
    - _Requirements: 7.9, 7.12, 7.13, 7.14, 7.18_

  - [ ]* 6.5 Write property tests for caption and controls
    - Create `src/components/HeroCarousel.breakpoint.property.test.tsx`
    - **Property 8: Hero caption layout matches breakpoint, independent of slide content**
    - **Property 9: Hero caption headline styling is content-invariant**
    - **Property 10: Hero controls and bullets scale with slide count, independent of position**
    - **Validates: Requirements 4.2, 4.3, 4.4, 4.5**

  - [ ]* 6.6 Write property tests for carousel accessibility and gating
    - Create `src/components/HeroCarousel.embla.property.test.tsx`
    - **Property 24: Hero carousel accessibility attributes are content-invariant**
    - **Property 25: Hero slide alt text round-trips to the rendered image**
    - **Property 26: Bullet activation selects the matching slide and marks it current**
    - **Property 27: Controls and autoplay are gated on slide count**
    - **Validates: Requirements 7.5, 7.6, 7.10, 7.11, 7.15, 7.16**

- [x] 7. Footer
  - [x] 7.1 Restyle `src/components/SiteFooter.tsx`
    - `#292929` background, white text, 35px top padding; paragraph and link text `#777777` with orange hover
    - Headings in Open Sans 18px, not bold-italic
    - Bottom strip with 15px vertical padding, 13px text, 50% opacity
    - Related links in two 48% wide columns from 768px up, one full-width column below
    - Keep existing props and content
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7_

  - [ ]* 7.2 Write property tests for `SiteFooter`
    - Create `src/components/SiteFooter.style.property.test.tsx`
    - **Property 6: Footer link and paragraph color is content-invariant**
    - **Property 7: Footer related-links column layout matches viewport width**
    - **Validates: Requirements 3.2, 3.6**

- [x] 8. Page title and content components
  - [x] 8.1 Restyle `src/components/PageTitle.tsx`
    - Orange background, white text, 18px top and 15px bottom padding; title 34px with no margin; breadcrumbs white, 80% opacity, 12px, last one not linked
    - _Requirements: 5.1, 5.2, 5.3, 5.8_

  - [x] 8.2 Restyle `src/components/ContentSection.tsx`
    - Heading `#686464`, 1.7rem, 4% bottom margin; paragraphs and list items `#7c7c7c`, paragraphs justified; 1140px maximum content width; 35px vertical margin around featured images
    - Keep existing props and null guards
    - _Requirements: 5.4, 5.5, 5.7, 5.9_

  - [x] 8.3 Restyle `src/components/Quotation.tsx`
    - Figcaption `#7c7c7c` at 13px
    - _Requirements: 5.6_

  - [ ]* 8.4 Write property tests for `PageTitle`
    - Create `src/components/PageTitle.style.property.test.tsx`
    - **Property 14: Page title styling is content-invariant**
    - **Property 15: Breadcrumb rendering matches input exactly, with fixed styling**
    - **Validates: Requirements 5.2, 5.3**

  - [ ]* 8.5 Write property tests for `ContentSection`
    - Create `src/components/ContentSection.style.property.test.tsx`
    - **Property 16: Entry title styling is content-invariant**
    - **Property 17: Paragraph and list styling is content-invariant**
    - **Validates: Requirements 5.4, 5.5**

  - [ ]* 8.6 Write property test for `Quotation` captions
    - Create `src/components/Quotation.style.property.test.tsx`
    - **Property 18: Figure caption styling is content-invariant**
    - **Validates: Requirements 5.6**

- [x] 9. Data table and image gallery
  - [x] 9.1 Restyle `src/components/DataTable.tsx`
    - Header cells `#f5f5f5` background, bold `#2b2b2b`, `1px solid #ddd` borders; body cells `#7c7c7c` at 14px
    - `TableContainer` with `overflowX: 'auto'` so narrow viewports scroll the table, not the page
    - Keep the `rows ?? []` and `columns ?? []` guards
    - _Requirements: 6.1, 6.2, 6.3_

  - [ ]* 9.2 Write property tests for `DataTable`
    - Create `src/components/DataTable.style.property.test.tsx`
    - **Property 19: Data table header styling is content-invariant**
    - **Property 20: Data table body styling is content-invariant**
    - **Validates: Requirements 6.1, 6.2**

  - [x] 9.3 Restyle `src/components/ImageGallery.tsx`
    - Centered flex-wrap layout with `0 10px 15px` tile margins, cover-fit images, 150px high and 30% wide above 650px; single column, full width, 200px high at 650px and below
    - Captions `#7c7c7c` at 13px; keep `onItemSelect` and alt behavior
    - _Requirements: 5.6, 6.4, 6.5, 6.6, 6.7_

  - [ ]* 9.4 Write property tests for `ImageGallery`
    - Create `src/components/ImageGallery.style.property.test.tsx`
    - **Property 18: Figure caption styling is content-invariant (gallery tile captions)**
    - **Property 21: Gallery tile sizing matches breakpoint and item count**
    - **Property 22: Gallery images always carry their alt text**
    - **Validates: Requirements 5.6, 6.4, 6.5, 6.6, 6.7**

- [x] 10. Contact page and feedback form
  - [x] 10.1 Restyle `src/components/FeedbackForm.tsx`
    - Inputs with a `#ddd` bottom border only, square corners, no shadow; focused field gets an orange bottom border
    - Submit button uses the themed orange primary style
    - Keep validation and submission behavior unchanged
    - _Requirements: 6.8, 6.9, 6.10, 6.11_

  - [ ]* 10.2 Write unit tests for form styling
    - Create `src/components/FeedbackForm.style.test.tsx`
    - Check the bottom-border-only style on each of the four fields and the focus border color
    - _Requirements: 6.9, 6.10_

- [x] 11. Home page
  - [x] 11.1 Restyle `src/components/NewsCard.tsx`
    - 130px wide left-floated image, bold `#2b2b2b` title turning orange on hover, `#7c7c7c` description, 11px meta text
    - _Requirements: 4.6_

  - [x] 11.2 Update `src/pages/HomePage.tsx`
    - Order: header, hero, intro and news sections, research links, footer
    - Use `SectionTitle` for "News and Events" and "Photo Gallery" headings
    - News list: `4px double #ddd` separator between items and none after the last
    - Research links section: `#f5f5f5` background, 55px vertical padding, `inset 0 5px 15px rgba(0,0,0,0.1)`; link titles bold 16px `#2b2b2b`, orange on hover
    - 1440px maximum container, 1140px maximum inner content
    - _Requirements: 4.1, 4.7, 4.8, 4.9, 4.10_

  - [ ]* 11.3 Write property test for `NewsCard`
    - Create `src/components/NewsCard.style.property.test.tsx`
    - **Property 11: News item styling is content-invariant**
    - **Validates: Requirements 4.6**

  - [ ]* 11.4 Write property tests for the home page lists
    - Create `src/pages/HomePage.style.property.test.tsx`
    - **Property 12: News list separators appear on all but the last item**
    - **Property 13: Research link title styling is content-invariant**
    - **Validates: Requirements 4.7, 4.9**

- [x] 12. Checkpoint - Components
  - Ensure all tests pass, ask the user if questions arise.

- [x] 13. Non-regression and verification
  - [ ]* 13.1 Write dependency and navigation non-regression tests
    - Create `src/dependencies.test.ts`
    - Assert `package.json` lists `embla-carousel-react` and `embla-carousel-autoplay` under `dependencies`
    - Assert `navigationData` keeps the same label and path set (flattened) as before the nesting
    - _Requirements: 2.12, 7.19, 8.6_

  - [ ]* 13.2 Extend `src/pages/pageHeadings.test.tsx`
    - Assert the 11 pages (About, Members, Research Projects, Research Team, Publications, Current Research, Biophoton Lab Setup, Plant Electrophysiology, Polyhouse, Gallery, Contact) each render the shared Page_Title_Bar
    - _Requirements: 5.8_

  - [x] 13.3 Reconcile remaining existing tests
    - Run `npm test -- --run` and update any existing test that fails only because of an intended Embla or style change (for example `SiteFooter.property.test.tsx`, `ImageGallery.*.test.tsx`, `PageTitle.test.tsx`, `ContentSection.test.tsx`, `DataTable.test.tsx`, `NewsCard.test.tsx`, `LayoutComponents.test.tsx`, `GalleryPage.property.test.tsx`)
    - Do not weaken assertions about behavior; do not touch `.kiro/specs/ssasr-react-website`
    - _Requirements: 8.1, 8.2, 8.6, 8.8_

  - [x] 13.4 Fix type and build errors
    - Run `npx tsc --noEmit` and `npm run build`; fix any TypeScript or Vite errors
    - Re-run `npm test -- --run` to confirm everything still passes
    - _Requirements: 8.1, 8.4, 8.5_

- [x] 14. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP. Updates to existing tests (2.2, 5.4, 6.2, 6.3, 13.3) are required.
- Drag and swipe (Requirement 7.9) is verified manually in a real browser, not under jsdom.
- Contrast exceptions (Requirement 1.9) are documented in `design.md`.
- Each task references requirements for traceability; property tests validate universal properties and unit tests cover examples and edge cases.
- Tasks that run in the same wave write to different files.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["1.3", "2.1", "3.1", "3.3", "3.4"] },
    { "id": 2, "tasks": ["2.2", "3.2", "3.5"] },
    { "id": 3, "tasks": ["4"] },
    { "id": 4, "tasks": ["5.1", "5.2", "6.1", "7.1", "8.1", "8.2", "8.3", "9.1", "9.3", "10.1", "11.1"] },
    { "id": 5, "tasks": ["5.3", "5.4", "5.5", "5.6", "6.2", "6.3", "6.4", "6.5", "6.6", "7.2", "8.4", "8.5", "8.6", "9.2", "9.4", "10.2", "11.2", "11.3"] },
    { "id": 6, "tasks": ["11.4"] },
    { "id": 7, "tasks": ["12"] },
    { "id": 8, "tasks": ["13.1", "13.2"] },
    { "id": 9, "tasks": ["13.3"] },
    { "id": 10, "tasks": ["13.4"] },
    { "id": 11, "tasks": ["14"] }
  ]
}
```
