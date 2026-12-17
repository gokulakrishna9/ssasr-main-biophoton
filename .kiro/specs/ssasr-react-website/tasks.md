# Implementation Plan: SSASR React Website

## Overview

The implementation language is TypeScript (from the design), using Vite, React 18, Material UI v5, React Router v6, Vitest, React Testing Library and fast-check. Work proceeds bottom-up: project scaffolding, shared types and utilities, theme, the component library, data modules, pages, then routing and final wiring. Components never import from `src/data/`. Test files for different properties use separate files so they can run in parallel.

## Tasks

- [x] 1. Scaffold the Vite + React + TypeScript project
  - Create `package.json` with `start`, `build`, and `test` npm scripts (`test` runs `vitest --run`)
  - Install react, react-dom, @mui/material, @mui/icons-material, @emotion/react, @emotion/styled, react-router-dom, and dev dependencies vitest, jsdom, @testing-library/react, @testing-library/user-event, @testing-library/jest-dom, fast-check
  - Create `tsconfig.json`, `vite.config.ts` (read `base` from a single `VITE_BASE_PATH` env value, jsdom test environment, setup file), `index.html`
  - Create empty top-level directories `src/data`, `src/components`, `src/pages`, `src/theme`, `src/router`, `src/utils`, and `assets/images`
  - _Requirements: 1.1, 1.2, 9.1, 9.2, 9.4_

- [x] 2. Implement shared types and utilities
  - [x] 2.1 Create `src/data/types.ts`
    - Define NavItem, HeroSlide, Quote, PersonRecord, GalleryItem, VideoEntry, PublicationEntry, NewsEntry, ContactPerson, RelatedSite, ContactInfo, and FeedbackValues
    - Export plain types only, with no React imports
    - _Requirements: 1.3, 2.13_

  - [x] 2.2 Create `src/utils/validation.ts` with `isValidEmail`
    - Return true only for a non-empty local part, `@`, and a domain with at least one `.` that has non-empty text on both sides
    - _Requirements: 7.4, 9.9_

  - [x]* 2.3 Write property test for `isValidEmail`
    - Create `src/utils/validation.property.test.ts`
    - **Property 13: Email validation matches the local-part@domain-with-dot shape**
    - **Validates: Requirements 9.9**

  - [x] 2.4 Create `src/utils/dataGuard.ts` runtime field check
    - Export a helper that logs `console.error` naming the component and missing field when a required field is empty, and never throws
    - _Requirements: 2.13_

  - [x]* 2.5 Write unit test for the data guard
    - Create `src/utils/dataGuard.test.ts`
    - Assert that a missing field produces a console error and no exception
    - _Requirements: 2.13_

- [x] 3. Create the Material UI theme
  - [x] 3.1 Create `src/theme/theme.ts`
    - Export a single `createTheme` result with palette, typography, and default MUI breakpoints
    - Choose text and background colors with at least 4.5:1 contrast
    - _Requirements: 1.8, 8.6_

  - [x]* 3.2 Write theme contrast test
    - Create `src/theme/theme.test.ts`
    - Compute the contrast ratio for each text/background pair and assert at least 4.5:1
    - _Requirements: 8.6_

- [x] 4. Implement simple presentational components
  - [x] 4.1 Create ContentSection, PageTitle, Quotation, DataTable, NewsCard, ContactDetails, and VideoPlayer in `src/components/`
    - Each component takes all content through typed props and contains no SSASR text
    - Build each from MUI components
    - PageTitle renders an h1 and a Breadcrumbs trail (Home, then current page)
    - ContentSection, DataTable render without error when given empty lists
    - _Requirements: 1.4, 1.5, 3.2, 3.4, 3.5, 3.6, 3.7, 3.9, 3.10, 3.12, 3.13_

  - [x]* 4.2 Write render tests for the components in 4.1
    - Create one test file per component with sample props, including empty-list cases
    - _Requirements: 3.13, 9.5_

- [x] 5. Implement header, footer, and page layout
  - [x] 5.1 Create `src/components/SiteHeader.tsx`
    - Props: `navItems`, `currentPath`
    - Desktop: horizontal menu of router links, current item has `aria-current="page"` and selected styling
    - Mobile (below 600px): menu IconButton opening a Drawer that lists all items and closes on selection
    - _Requirements: 4.2, 4.3, 4.4, 8.1, 8.2, 8.5_

  - [x]* 5.2 Write property test for current-route marking
    - Create `src/components/SiteHeader.property.test.tsx`
    - **Property 1: Current route is marked selected in the header**
    - **Validates: Requirements 4.4**

  - [x] 5.4 Create `src/components/SiteFooter.tsx`
    - Props: `contact`, `relatedSites`
    - Render address, phone, email, and related-site links with `target="_blank"` and `rel="noopener noreferrer"`
    - _Requirements: 3.1, 4.9_

  - [x]* 5.5 Write property test for related-site links
    - Create `src/components/SiteFooter.property.test.tsx`
    - **Property 3: Related-site links are safe external links**
    - **Validates: Requirements 4.9**

  - [x] 5.6 Create `PageLayout` and `ScrollToTop`
    - `src/components/PageLayout.tsx` renders SiteHeader, an error boundary around `<Outlet />`, and SiteFooter, reading `currentPath` from `useLocation`
    - `src/components/ScrollToTop.tsx` calls `window.scrollTo(0, 0)` on pathname change
    - _Requirements: 3.1, 4.6_

  - [x]* 5.3 Write unit tests for SiteHeader responsive and keyboard behavior
    - Create `src/components/SiteHeader.test.tsx`
    - Check the mobile drawer button, drawer close and navigation on selection, the desktop horizontal menu, and tab-and-Enter keyboard operation
    - _Requirements: 8.1, 8.2, 8.5_

  - [x]* 5.7 Write unit tests for SiteFooter, PageLayout, and ScrollToTop
    - Create `src/components/SiteFooter.test.tsx`, `PageLayout.test.tsx`, `ScrollToTop.test.tsx`
    - _Requirements: 3.1, 4.6, 9.5_

- [x] 6. Implement carousel and gallery components
  - [x] 6.1 Create `src/components/HeroCarousel.tsx`
    - Props: `slides`; keep the active index in state with previous and next IconButtons that wrap around
    - Put the index math in a pure exported function
    - Render without error for an empty `slides` array
    - _Requirements: 3.3, 3.13, 5.2, 5.3_

  - [x]* 6.2 Write property test for carousel navigation
    - Create `src/components/HeroCarousel.property.test.tsx`
    - **Property 4: Carousel navigation is a circular round trip**
    - **Validates: Requirements 5.2, 5.3**

  - [x] 6.3 Create `src/components/ImageGallery.tsx`
    - Props: `items`, optional `onItemSelect`
    - Use MUI ImageList with 1 column below 600px and at least 3 columns at 900px and above
    - Render each image with its `alt` from the item
    - _Requirements: 3.8, 3.13, 8.3, 8.4_

  - [x]* 6.4 Write property test for gallery image count
    - Create `src/components/ImageGallery.count.property.test.tsx`
    - **Property 14: Gallery renders exactly as many images as items given**
    - **Validates: Requirements 9.10, 3.13**

  - [x]* 6.5 Write property test for alt text
    - Create `src/components/imageAlt.property.test.tsx`
    - **Property 11: Every rendered image carries its data-module alt text**
    - **Validates: Requirements 8.4**

  - [x]* 6.6 Write unit tests for HeroCarousel and ImageGallery
    - Create `src/components/HeroCarousel.test.tsx` and `ImageGallery.test.tsx`
    - Cover empty arrays, select callback, and column counts at mobile and desktop widths
    - _Requirements: 3.13, 8.3, 9.5_

- [x] 7. Implement the feedback form
  - [x] 7.1 Create `src/components/FeedbackForm.tsx`
    - Props: `onSubmit(values) => Promise<void>`
    - Fields: name, email, subject, message; name, email, and message are required
    - Show per-field errors for blank required fields and invalid email using `isValidEmail`; do not call `onSubmit` when invalid
    - On resolve, show a confirmation Alert and clear fields; on reject, show an error Alert and keep values
    - _Requirements: 3.11, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7_

  - [x]* 7.2 Write property test for blank required fields
    - Create `src/components/FeedbackForm.blank.property.test.tsx`
    - **Property 6: Blank required fields are rejected**
    - **Validates: Requirements 7.3**

  - [x]* 7.3 Write property test for invalid email
    - Create `src/components/FeedbackForm.email.property.test.tsx`
    - **Property 7: Invalid email values are rejected**
    - **Validates: Requirements 7.4**

  - [x]* 7.4 Write property test for valid submission
    - Create `src/components/FeedbackForm.submit.property.test.tsx`
    - **Property 8: Valid submissions call the handler with the entered values**
    - **Validates: Requirements 7.5**

  - [x]* 7.5 Write property test for successful submission
    - Create `src/components/FeedbackForm.success.property.test.tsx`
    - **Property 9: Successful submission clears the form**
    - **Validates: Requirements 7.6**

  - [x]* 7.6 Write property test for failed submission
    - Create `src/components/FeedbackForm.failure.property.test.tsx`
    - **Property 10: Failed submission preserves entered values**
    - **Validates: Requirements 7.7**

  - [x]* 7.7 Write unit tests for FeedbackForm structure
    - Create `src/components/FeedbackForm.test.tsx`
    - Check the four fields exist and that name, email, and message are marked required
    - _Requirements: 7.1, 7.2_

- [x] 8. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. Create data modules and static assets
  - [x] 9.1 Create `navigation.ts`, `society.ts`, `home.ts`, `relatedSites.ts`, `contact.ts`, and `news.ts` in `src/data/`
    - `navigation.ts`: one entry per menu item, with paths matching the 12 routes; the menu item whose target was not found uses `/current-research`
    - `society.ts`: society name, registration number CBL-S165-2014-15, date 25 September 2014, About text, motivation
    - `home.ts`: welcome text, hero slides, quotations with attributions
    - `relatedSites.ts`: ssslst.org, saiprakashana.org, sssche.org, annapoorna.org.in, sanathanavani.org
    - `contact.ts`: address, +91 8762 261 769, info@ssasr.org, chairman and secretary entries
    - `news.ts`: news and events entries from the Home page
    - Copy the text from http://ssasr.org/; type every export with `types.ts`
    - _Requirements: 2.1, 2.2, 2.3, 2.10, 2.11, 2.12, 2.13, 4.10_

  - [x] 9.2 Create `people.ts`, `research.ts`, and `publications.ts` in `src/data/`
    - `people.ts`: societyMembers, patrons, researchTeam, advisors as PersonRecord arrays
    - `research.ts`: the two approved projects, research areas, studied species, facility descriptions
    - `publications.ts`: patent US 10,902,840 B2 and the 2020 Biology paper, plus the other recent papers, each with link where one exists
    - _Requirements: 2.4, 2.5, 2.6, 2.13_

  - [x] 9.3 Create `labPages.ts`, `gallery.ts`, and `videos.ts` in `src/data/`
    - `labPages.ts`: Meluna Research (The Netherlands) and Tohoku Institute of Technology (Sendai, Japan) visits with dates, purposes, photos; plant electrophysiology and polyhouse text and photos
    - `gallery.ts`: GalleryItems with relative `src`, caption, non-empty alt
    - `videos.ts`: video entries including `https://ssasr.org/wp-content/uploads/videos/Final-Lab%20Tour%20with%20Audio.mp4`
    - _Requirements: 2.7, 2.8, 2.9, 2.13, 8.4, 9.3_

  - [x] 9.4 Download site images into `assets/images/`
    - Fetch the images referenced by the data modules from the existing website and save them locally
    - Confirm every `src` in the data modules resolves to a file in `assets/images/`
    - _Requirements: 9.3_

- [x] 10. Implement pages
  - [x] 10.1 Create `src/pages/HomePage.tsx`
    - Compose HeroCarousel, welcome ContentSection with a link to `/about`, Quotations, NewsCards, a gallery teaser and a video teaser with links to `/gallery`
    - Import all content from data modules
    - _Requirements: 1.6, 1.7, 5.1, 5.4_

  - [x] 10.2 Create `AboutPage.tsx`, `MembersPage.tsx`, and `ResearchTeamPage.tsx`
    - About: registration details, motivation, remaining About text
    - Members: society members table and patrons table
    - Research Team: research team table and advisors table
    - Each uses PageTitle with a heading and breadcrumbs
    - _Requirements: 1.6, 1.7, 6.1, 6.2, 6.3_

  - [x] 10.3 Create `ResearchProjectsPage.tsx`, `CurrentResearchPage.tsx`, and `PublicationsPage.tsx`
    - Research Projects: plant behaviour study using UPE, and the Thought-to-Speech system
    - Current Research: research areas, studied species, facility descriptions
    - Publications: patent and recent papers, each with its link where one exists
    - _Requirements: 1.6, 1.7, 6.4, 6.5, 6.6_

  - [x] 10.4 Create `BiophotonLabSetupPage.tsx`, `PlantElectrophysiologyPage.tsx`, and `PolyhousePage.tsx`
    - Biophoton: lab visits with dates, purposes, photos
    - Plant electrophysiology and polyhouse: descriptive text and the photograph
    - _Requirements: 1.6, 1.7, 6.7, 6.8, 6.9_

  - [x] 10.5 Create `src/pages/GalleryPage.tsx`
    - Render all Gallery_Items with ImageGallery and all videos with VideoPlayer
    - Own the lightbox state: selecting an item opens an MUI Dialog with the full-size image and caption; closing returns to the grid
    - _Requirements: 1.6, 1.7, 6.10, 6.11, 6.12_

  - [x]* 10.6 Write property test for the gallery lightbox
    - Create `src/pages/GalleryPage.property.test.tsx`
    - **Property 5: Gallery lightbox open/close is a round trip**
    - **Validates: Requirements 6.11, 6.12**

  - [x] 10.7 Create `src/pages/ContactPage.tsx`
    - Compose ContactDetails, chairman and secretary entries, and FeedbackForm
    - Pass a submission handler prop that posts the values (a stubbed async function that can be replaced with a real endpoint)
    - _Requirements: 1.6, 1.7, 6.13_

  - [x] 10.8 Create `src/pages/NotFoundPage.tsx`
    - Show a heading and a link to the Home page
    - _Requirements: 4.5_

- [x] 11. Implement routing and application wiring
  - [x] 11.1 Create `src/router/legacyRedirects.ts` and `src/router/routes.tsx`
    - Define the 12 routes under a `PageLayout` parent, a `*` route for NotFoundPage, and `<Navigate replace>` routes for every legacy WordPress path, including the unresolved menu item mapped to `/current-research`
    - Handle legacy paths with and without a trailing slash
    - Mount ScrollToTop once at the router root
    - _Requirements: 4.1, 4.2, 4.5, 4.6, 4.7, 4.8, 4.10_

  - [x] 11.2 Create `src/App.tsx` and `src/main.tsx`
    - Wrap the router in the single ThemeProvider and CssBaseline
    - Pass the base path from the single config value to the router `basename`
    - _Requirements: 1.8, 9.4_

  - [x]* 11.3 Write property test for unmatched paths
    - Create `src/router/notFound.property.test.tsx`
    - **Property 2: Unmatched paths render the Not Found page**
    - **Validates: Requirements 4.5**

  - [x]* 11.4 Write property test for navigation round trip
    - Create `src/router/navigation.property.test.tsx`
    - **Property 12: Navigation round trip**
    - **Validates: Requirements 9.8**

  - [x]* 11.5 Write routing unit tests
    - Create `src/router/routes.test.tsx`
    - Check each Navigation_Data path matches a defined route, each of the 12 routes renders via direct URL and in-app navigation, and each legacy path redirects to its mapped route
    - _Requirements: 4.1, 4.7, 4.8, 4.10, 9.7_

  - [x]* 11.6 Write page heading tests
    - Create `src/pages/pages.test.tsx`
    - Render each page through the router and assert its heading is present
    - _Requirements: 9.6_

- [x] 12. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate the universal correctness properties from the design (minimum 100 iterations, tagged `Feature: ssasr-react-website, Property N`)
- Unit tests validate specific examples and edge cases
- Component tests pass sample props only and must not import from `src/data/`

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1"] },
    { "id": 1, "tasks": ["2.1", "3.1"] },
    { "id": 2, "tasks": ["2.2", "2.4", "3.2"] },
    { "id": 3, "tasks": ["2.3", "2.5", "4.1"] },
    { "id": 4, "tasks": ["4.2", "5.1", "5.4", "6.1", "6.3", "7.1"] },
    { "id": 5, "tasks": ["5.2", "5.5", "5.6", "6.2", "6.4", "6.5", "7.2", "7.3", "7.4", "7.5", "7.6"] },
    { "id": 6, "tasks": ["5.3", "5.7", "6.6", "7.7"] },
    { "id": 7, "tasks": ["8"] },
    { "id": 8, "tasks": ["9.1", "9.2", "9.3", "9.4"] },
    { "id": 9, "tasks": ["10.1", "10.2", "10.3", "10.4", "10.5", "10.7", "10.8"] },
    { "id": 10, "tasks": ["10.6", "11.1"] },
    { "id": 11, "tasks": ["11.2"] },
    { "id": 12, "tasks": ["11.3", "11.4", "11.5", "11.6"] },
    { "id": 13, "tasks": ["12"] }
  ]
}
```
