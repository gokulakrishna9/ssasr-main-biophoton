> **Note:** This spec was copied from the standalone ssasr-biophoton project. Paths such as `src/app_pages` and `src/ui_component` refer to that former project. In the unified app they map to `src/pages/biophoton` and `src/components/biophoton`. See `.kiro/specs/ssasr-unified-site/requirements.md`.

# Implementation Plan: SSASR BioPhoton Website

## Overview

Convert the React 19 + Vite + MUI v9 scaffold into the full SSASR BioPhoton public website. The work proceeds in seven sequential phases: fix defects, set up infrastructure, build the data layer, build the component layer, wire routing, build all 53 pages (Home + 51 stubs filled + NotFoundPage), then clean up unused files. Each phase depends on the previous, but tasks within a phase that touch different files can run in parallel.

## Tasks

- [x] 1. Fix existing code defects
  - [x] 1.1 Fix `src/data/header.js` syntax error — replace `export default headerLabels = [...]` with `const headerLabels = [...]; export default headerLabels;`
    - _Requirements: 1.1_
  - [x] 1.2 Fix all 51 page stubs in `src/app_pages/` — replace `export default ComponentName = () =>` with `const ComponentName = () =>` followed by `export default ComponentName;` for every stub file
    - Affects all files in `src/app_pages/` that currently use the implicit global assignment pattern
    - _Requirements: 1.2_
  - [x] 1.3 Fix `src/ui_component/ApplicationTitle.jsx` — change `variant="h7"` to `variant="h6"`, correct org name string from "BioProton" to "BioPhoton", and add an `onMenuClick` prop wired to the hamburger `IconButton`; remove the `Login` button
    - _Requirements: 1.3, 1.4, 4.6_

- [x] 2. Set up project infrastructure
  - [x] 2.1 Copy image assets — create `public/ssasr-images/IMAGES/` and `public/ssasr-images/2603/` directories and copy all files from `SSASR webpage updates/IMAGES/` and `SSASR webpage updates/2603/` into those paths respectively; also copy `SSASR webpage updates/graphical abstract.png` to `public/ssasr-images/graphical abstract.png`
    - This is a file system operation task; write a small Node script or PowerShell command to perform the copy, then delete the script
    - _Requirements: 20.3_
  - [x] 2.2 Create `src/theme.js` — define and export `ssasrTheme` using MUI `createTheme` with: `palette.primary.main = '#006D77'`, `palette.secondary.main = '#E8A838'`, `shape.borderRadius = 8`, Inter/system-ui font family, and MUI Button/Card/Chip component overrides as specified in the design
    - _Requirements: 4.1, 4.2, 4.3, 4.4_
  - [x] 2.3 Update `src/main.jsx` — wrap `<App />` with `<BrowserRouter>` from `react-router-dom` and wrap the whole tree with `<ThemeProvider theme={ssasrTheme}>` imported from `src/theme.js`; add `lang="en"` to the root HTML element in `index.html`
    - _Requirements: 3.1, 4.1, 19.2_

- [x] 3. Build the data layer
  - [x] 3.1 Restructure `src/data/header.js` — replace the existing broken array with the clean `navigationSections` array defined in the design: 13 section objects each with `id`, `label`, `path`, and `items` array; every sub-page item has `id`, `label`, `path`, `component`; export as `export default navigationSections`
    - All 13 top-level sections and all ~45 sub-pages must be present with correct paths matching the routing table in the design
    - _Requirements: 1.5, 2.1, 2.2, 2.3, 2.4_
  - [x] 3.2 Create `src/data/researchers.js` — export the `researchers` array with all 11 researcher objects as defined in the design data model: `id`, `name`, `role`, `affiliation`, `category`, `bio`, and optional `photo`, `orcid`, `email`, `verificationNote` fields; include the duplicate-ORCID `verificationNote` for Nagashri and Archana
    - _Requirements: 5.1, 12.1–12.8_
  - [x] 3.3 Create `src/data/publications.js` — export the `publications` array with the 2025 Chandra et al. journal article and the Thought-to-Speech US patent, each with all schema fields (`id`, `type`, `title`, `authors`, `year`, `journal`, `doi`, `abstract`, etc.)
    - _Requirements: 5.2, 9.3, 13.1–13.5_
  - [x] 3.4 Create `src/data/facilities.js` — export the `facilities` array with 5 facility objects (BPE Lab, Imaging, Spectroscopy, Molecular Biology, Computational); each entry has `id`, `name`, `description`, `equipment`, `operationalSince`, and `images` array with `src`, `alt`, `copyrightCleared`, and optional `identificationNote`
    - _Requirements: 5.3, 11.1–11.5_
  - [x] 3.5 Create `src/data/news.js` — export the `news` array with 4 entries: Palacký MOU announcement (2026-03-30), Palacký seminar event (2026-03-30), 2025 Arabidopsis publication announcement, and 2024 UPE webinar event; include `image` objects with `src`, `alt`, `copyrightCleared`
    - _Requirements: 5.4, 14.1–14.5_
  - [x] 3.6 Create `src/data/researchAreas.js` — export the `researchAreas` array with 6 research pillar objects (Biophotonics, UPE, Plant Science, Biomedical Research, Computational Science, Technology Development); include `id`, `title`, `description`, and `image` objects where available
    - _Requirements: 5.5, 7.4, 9.1_
  - [x] 3.7 Create `src/data/homeContent.js` — export the `homeContent` object with: `heroHeadline`, `heroSubheadline`, `heroSupportingCopy`, `primaryCta`, `secondaryCtaList`, `technologyPipelineSteps` (8 stages), `fundingPanelHeading`, `fundingPanelCopy`, `fundingTiers` (5 tiers with ranges and descriptions), `fundingTiersNote`, and `heroCarouselImages` array
    - _Requirements: 5.6, 7.1–7.9, 16.2, 16.3_

- [x] 4. Build the component layer
  - [x] 4.1 Create `src/ui_component/PageShell.jsx` — component accepting `title`, `subtitle?`, `breadcrumbs?`, `children`, `maxWidth?` props; renders MUI `Container` with consistent padding, optional MUI `Breadcrumbs` with router `Link` elements, and a `SectionHeading` at the top
    - Import `SectionHeading` from the same directory
    - _Requirements: 6.1_
  - [x] 4.2 Create `src/ui_component/SectionHeading.jsx` — component accepting `title`, `subtitle?`, `align?` (default `"left"`), `divider?` props; renders MUI `Typography` h4 with optional subtitle and optional `Divider`
    - _Requirements: 6.4_
  - [x] 4.3 Create `src/ui_component/ResearchCard.jsx` — component accepting `title`, `description`, `image?`, `imageAlt?`, `onClick?`, `elevation?` props; renders MUI `Card` with optional `CardMedia`, `CardContent` with 3-line CSS clamp on description, and optional `CardActions` "Learn more →" button
    - _Requirements: 6.2_
  - [x] 4.4 Create `src/ui_component/ResearcherCard.jsx` — component accepting `name`, `role`, `affiliation`, `photo?`, `bio?`, `orcid?`, `email?`, `verificationNote?` props; renders MUI `Card` with `Avatar` (photo or initials fallback with teal background), ORCID `Chip` linking to `https://orcid.org/{orcid}`, email `Chip` as `mailto:` link, and an MUI `Alert severity="warning"` when `verificationNote` is present
    - When `photo` is absent, derive initials from the first letters of the first and last words in `name`
    - _Requirements: 6.3, 12.5, 12.6, 18.5_
  - [x] 4.5 Create `src/ui_component/CtaButton.jsx` — component accepting `label`, `to`, `variant?` (default `"contained"`), `size?`, `color?` props; uses `useNavigate` from `react-router-dom` to navigate on click; renders a styled MUI `Button`
    - _Requirements: 6.5_
  - [x] 4.6 Create `src/ui_component/EvidenceMaturityLabel.jsx` — component accepting `level` (1–8) and `label?` props; renders MUI `Chip` with colour-coded background: levels 1–2 grey, 3–4 blue, 5–6 amber, 7–8 green; label format `"Maturity: {level}/8 — {defaultLabel}"`
    - _Requirements: 6.6, 10.2_
  - [x] 4.7 Create `src/ui_component/PublicationCard.jsx` — component accepting `title`, `authors`, `year`, `journal?`, `doi?`, `type`, `abstract?` props; renders MUI `Paper variant="outlined"` with type `Chip`, title, authors/year, optional italic journal, optional expandable abstract, and DOI link opening `https://doi.org/{doi}` in a new tab
    - _Requirements: 6.7, 13.3_
  - [x] 4.8 Create `src/ui_component/NewsCard.jsx` — component accepting `title`, `date`, `summary`, `type`, `image?` props; renders MUI `Card` with optional `CardMedia` using `title` as alt text, type `Chip`, formatted date, title, and summary
    - _Requirements: 6.8, 14.4_
  - [x]* 4.9 Write property tests for component layer (Property 5: optional prop graceful rendering)
    - **Property 5: Optional prop graceful rendering**
    - Use fast-check to generate random combinations of optional/required props for `ResearchCard`, `ResearcherCard`, `PublicationCard`, `NewsCard`, and `PageShell`; assert each renders without throwing and without console errors
    - Install `fast-check`, `@testing-library/react`, and `vitest` as dev dependencies if not already present
    - **Validates: Requirements 6.10**
  - [x]* 4.10 Write unit tests for component layer
    - `ResearcherCard` with `orcid` prop: assert rendered `<a>` href equals `"https://orcid.org/" + orcid`
    - `ResearcherCard` without `photo`: assert `Avatar` renders with correct initials
    - `ResearcherCard` with `verificationNote`: assert MUI `Alert` renders with warning severity
    - `PublicationCard` with `doi`: assert rendered link href equals `"https://doi.org/" + doi`
    - `EvidenceMaturityLabel` at each level: assert correct colour tier is applied
    - **Validates: Requirements 12.5, 13.3, 6.3, 6.6**

- [x] 5. Wire routing and navigation
  - [x] 5.1 Update `src/App.jsx` — add `ThemeProvider` (import from `src/theme.js`), import all 51 existing page stubs plus `HomePage` and `NotFoundPage`, build `menus` prop from `navigationSections` using `useNavigate` (each sub-item's `onClick` calls `navigate(item.path)`), replace `<CustomBottomNavigation>` with the full `<Routes>` tree including all section routes with `<Navigate>` index redirects and the `<Route path="*" element={<NotFoundPage/>}>` catch-all; add `drawerOpen` state wired to `ApplicationTitle`'s `onMenuClick` prop
    - Home section (no sub-items) is handled by giving `MenuBarWithRouter` only sections that have items; a Home logo/button in `ApplicationTitle` navigates to `/`
    - _Requirements: 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 4.5_
  - [x]* 5.2 Write property tests for routing (Properties 1 and 2: navigation data completeness and route coverage)
    - **Property 1: Navigation data structural completeness**
    - For every entry in `navigationSections` and every item in its `items` array, assert `id`, `label`, and `path` are non-empty strings
    - **Property 2: Route coverage completeness**
    - Build a `routeMap` from the route tree and assert every `item.path` in `navigationSections` has a corresponding entry
    - **Validates: Requirements 2.1, 2.2, 3.2**
  - [x] 5.3 Checkpoint — run `npm run build` and verify zero build errors; run the dev server and confirm the app loads at `/`, menu dropdowns open and navigate to pages, and the 404 page appears for unknown paths
    - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Build the Home page
  - [x] 6.1 Create `src/app_pages/HomePage.jsx` — import `homeContent` and `researchAreas` from the data layer and `PageShell`, `SectionHeading`, `ResearchCard`, `CtaButton`, `EmblaCarousel` from the component layer; render: HeroSection (teal gradient `Box`) with h1 headline, h4 subheadline, body copy, primary CTA button, and two secondary CTA buttons; `EmblaCarousel` with `heroCarouselImages`; Research Pillars grid (6× `ResearchCard`); Technology Pipeline stepper; Featured Research card (2025 paper with graphical abstract image); Facilities section with BPE Lab photo; Funding panel; wrap the page in `<main>` semantic landmark
    - _Requirements: 7.1–7.10_

- [x] 7. Build the About section pages
  - [x] 7.1 Implement `AboutSSASRAbout.jsx` — use `PageShell` title="About SSASR"; render org details (full name, founding date 20 Sep 2014, registered date 25 Sep 2014, founder, address, phone, email) in a semantic `<address>` block; source all strings from inline page constants (org identity data)
    - _Requirements: 8.1, 8.7_
  - [x] 7.2 Implement `AboutSSASRVisionAndMission.jsx` — `PageShell` with vision statement, two taglines ("Invent, Design and Make in India"; "Advancing knowledge. Enabling innovation. Creating impact."), and ecosystem description
    - _Requirements: 8.2_
  - [x] 7.3 Implement `AboutSSASRHistory.jsx` — `PageShell` with a timeline (MUI Timeline or simple ordered list) covering: BPE Lab Jan 2018, UPE webinar Jan 2024, 2025 Arabidopsis publication, Mar 2026 Palacký MOU and seminar; source event data from `news.js` where possible
    - _Requirements: 8.3_
  - [x] 7.4 Implement `AboutSSASRGovernance.jsx` — `PageShell`; import `researchers` from `researchers.js`; render `ResearcherCard` for each entry where `category === "ssasr-leadership"`
    - _Requirements: 8.4_
  - [x] 7.5 Implement `AboutSSASRScientificAdvisory.jsx` — `PageShell`; import `researchers`; render `ResearcherCard` for each entry where `category === "international-collaborator"` in a grid
    - _Requirements: 8.5_
  - [x] 7.6 Implement `AboutSSASRInstitutionalPartners.jsx` — `PageShell`; render three partner sections (SSSUHE, SMSIMSR, Palacký University Olomouc) each with name, country, and brief description
    - _Requirements: 8.6_

- [x] 8. Build the Research section pages
  - [x] 8.1 Implement `ResearchAreas.jsx` — `PageShell`; import `researchAreas`; render a responsive MUI `Grid` of `ResearchCard` components, one per research area, with `onClick` navigating to the relevant technology or sub-page
    - _Requirements: 9.1_
  - [x] 8.2 Implement `ResearchProjects.jsx` — `PageShell`; describe at minimum two active projects: UPE/plant stress programme and Thought-to-Speech UPE communication system (PI: Prof. D. Hanumanth Rao Naidu, resulted in a US patent); source patent data from `publications.js`
    - _Requirements: 9.2_
  - [x] 8.3 Implement `FeaturedResearch.jsx` — `PageShell`; import `publications`; find the entry with `id === "chandra-2025-arabidopsis"`; render it with `PublicationCard` and display `graphical abstract.png` (`/ssasr-images/graphical abstract.png`) alongside the card; include the leaf UPE image if copyright cleared
    - _Requirements: 9.3, 9.4_
  - [x] 8.4 Implement `ResearchTranslationalResearch.jsx` — `PageShell`; import `homeContent.technologyPipelineSteps`; render the 8-stage Discovery-to-Translation pipeline as a horizontal stepper or numbered list; include a brief paragraph about SSASR's current pipeline position
    - _Requirements: 9.5_

- [x] 9. Build the Technology section pages
  - [x] 9.1 Implement `TechnologyUPE.jsx` — `PageShell`; define UPE, biological origin (oxidative metabolism, ROS), list potential applications; render `EvidenceMaturityLabel level={3}`; display the UPE explainer infographic (`/ssasr-images/2603/ChatGPT Image Mar 26, 2026, 09_08_22 AM.png`) with appropriate alt text
    - _Requirements: 10.1, 10.2_
  - [x] 9.2 Implement `TechnologyBiophotonics.jsx` — `PageShell`; describe PMT-based photon detection and bandpass filters; list BPE Lab specs (52mm PMTs, dark boxes to -23.5°C, cryogenic CCD cameras); render `EvidenceMaturityLabel level={3}`
    - _Requirements: 10.4_
  - [x] 9.3 Implement `TechnologyImaging.jsx` — `PageShell`; describe CCD-based 2D in-vivo biophoton imaging and the Andor BC43 sCMOS collaboration; render `EvidenceMaturityLabel level={3}`
    - _Requirements: 10.2_
  - [x] 9.4 Implement `TechnologySpectroscopy.jsx` — `PageShell`; describe spectral UPE characterisation using bandpass filter methodology; render `EvidenceMaturityLabel level={3}`
    - _Requirements: 10.2_
  - [x] 9.5 Implement `TechnologyAIComputational.jsx` — `PageShell`; describe ML for spectral classification and temporal analysis; explicitly state this is a planned future research direction, not a deployed system; render `EvidenceMaturityLabel level={1}`
    - _Requirements: 10.5_

- [x] 10. Build the Facilities section pages
  - [x] 10.1 Implement `FacilityUPE.jsx` — `PageShell`; import `facilities` and find entry `id === "bpe-lab"`; render: "Operational since January 2018", full equipment list as MUI `List`, cost context (quoted 100,000 Euros; built for ₹30,000), dark chamber photograph with caption; use `operationalSince` field for the human-readable date string
    - _Requirements: 11.1, 11.2, 11.3, 11.5_
  - [x] 10.2 Implement `FacilitiesImaging.jsx`, `FacilitiesSpectroscopy.jsx`, `FacilitiesMolecularBiology.jsx`, `FacilitiesComputational.jsx` — each uses `PageShell` and renders its matching `facilities.js` entry with equipment list; `FacilitiesImaging` references the Andor BC43 sCMOS system
    - _Requirements: 11.3, 11.4_

- [x] 11. Build the Researchers section pages
  - [x] 11.1 Implement `ResearchersScientists.jsx` — `PageShell`; import `researchers`; render `ResearcherCard` for each entry where `category === "ssasr-scientific-team"` in a responsive grid
    - _Requirements: 12.1, 12.8_
  - [x] 11.2 Implement `ResearchersPrincipalInvestigators.jsx` — `PageShell`; render `ResearcherCard` for `category === "ssasr-leadership"` entries
    - _Requirements: 12.2_
  - [x] 11.3 Implement `ResearchersResearchScholars.jsx` — `PageShell`; render `ResearcherCard` for `category === "research-scholar"` entries in one section; render `ResearcherCard` for `category === "academic-collaborator"` entries (Dr. Ramya Raghavan) in a clearly labelled "Academic Collaborators" subsection
    - _Requirements: 12.3, 12.4_
  - [x]* 11.4 Write property tests for researcher card ORCID URLs (Property 3)
    - **Property 3: ORCID URL construction**
    - Use fast-check to generate arbitrary non-empty ORCID strings; assert that the rendered `ResearcherCard` anchor href equals `"https://orcid.org/" + orcid` exactly
    - **Validates: Requirements 12.5**

- [x] 12. Build the Publications section pages
  - [x] 12.1 Implement `PublicationsJournalArticles.jsx` — `PageShell`; import `publications`; filter `type === "journal-article"`; render `PublicationCard` for each; if list is empty render MUI `Alert severity="info"` message
    - _Requirements: 13.1, 13.5_
  - [x] 12.2 Implement `PublicationsPatents.jsx` — `PageShell`; filter `publications` for `type === "patent"`; render `PublicationCard` for the Thought-to-Speech US patent
    - _Requirements: 13.2_
  - [x] 12.3 Implement `PublicationsReviews.jsx`, `PublicationsBooks.jsx`, `PublicationsReports.jsx` — each `PageShell` filters `publications.js` by its type and renders `PublicationCard` components or the empty-state `Alert` when no matching entries exist
    - _Requirements: 13.4, 13.5_
  - [x]* 12.4 Write property tests for publication card DOI links (Property 4 — subset)
    - **Property 4 (DOI): DOI URL construction**
    - Use fast-check to generate arbitrary non-empty DOI strings; assert rendered `PublicationCard` link href equals `"https://doi.org/" + doi` exactly
    - **Validates: Requirements 13.3**

- [x] 13. Build the News & Events section pages
  - [x] 13.1 Implement `NewsAndEventsNews.jsx`, `NewsAndEventsEvents.jsx`, `NewsAndEventsWorkshops.jsx`, `NewsAndEventsAnnouncements.jsx` — each uses `PageShell` and renders a grid of `NewsCard` components filtered from `news.js` by `type`; `Workshops` and any other empty type renders the empty-state `Alert`
    - `NewsAndEventsAnnouncements` must include the Jan 2024 UPE webinar, the Mar 2026 MOU announcement, and the 2025 publication announcement
    - _Requirements: 14.1, 14.2, 14.3, 14.5_

- [x] 14. Build the Contact section pages
  - [x] 14.1 Implement `ContactGeneralContact.jsx` — `PageShell`; render address/phone/email in `<address>` semantic element; build a controlled React form (name, email, subject, message `TextField` components) with client-side validation on submit (empty field → inline `FormHelperText` error adjacent to the field, no navigation); on successful validation show MUI `Snackbar`/`Alert` confirmation; associate each `TextField` with a visible `label` and `aria-describedby` pointing to the error helper text `id`
    - _Requirements: 15.1, 15.2, 15.3, 19.6_
  - [x] 14.2 Implement `ContactResearchCollaboration.jsx` and `ContactFundingInquiry.jsx` — each uses `PageShell`; renders context copy and a styled `mailto:` link with the specified subject line
    - _Requirements: 15.4, 15.5_

- [x] 15. Build the Fund Research section pages
  - [x] 15.1 Implement `FundResearchFundingOpportunities.jsx` — `PageShell`; list the six priority funding programmes as cards (Advanced Instrumentation, UPE Imaging, AI for Biological Photonics, Plant Stress Diagnostics, Human Biophotonics, Integrated Omics Validation); render the five funding tiers from `homeContent.fundingTiers`; include the `fundingTiersNote` disclaimer
    - _Requirements: 16.1, 16.2, 16.3_
  - [x] 15.2 Implement `FundResearchSponsorAResearcher.jsx` — `PageShell`; describe the researcher sponsorship model; include a `CtaButton to="/contact/funding-inquiry"`
    - _Requirements: 16.4_
  - [x] 15.3 Implement `FundResearchEquipment.jsx`, `FundResearchCSR.jsx`, `FundResearchPhilanthropy.jsx` — each `PageShell` with relevant content copy describing the funding channel
    - _Requirements: 16.1_

- [x] 16. Build the Collaborate section pages
  - [x] 16.1 Implement `CollaborateAcademic.jsx` — `PageShell`; describe academic partnership opportunities; reference the Palacký University Olomouc MOU (March 2026) as a live example; display the MOU signing photograph (`/ssasr-images/IMAGES/Z6R_5547 7_R.jpg`) with the caption from `news.js`
    - _Requirements: 17.1_
  - [x] 16.2 Implement `CollaborateIndustry.jsx` — `PageShell`; describe technology licensing and joint development; reference the 8-stage technology pipeline
    - _Requirements: 17.2_
  - [x] 16.3 Implement `CollaborateClinical.jsx` — `PageShell`; note clinical applications are under investigation; render `EvidenceMaturityLabel level={2}` to signal pre-clinical stage
    - _Requirements: 17.3_
  - [x] 16.4 Implement `CollaborateAgricultural.jsx` — `PageShell`; describe plant stress diagnostics (UPE-based optical phenotyping for precision agriculture) collaboration opportunities
    - _Requirements: 17.4_
  - [x] 16.5 Implement `CollaborateTechnology.jsx` — `PageShell`; describe technology collaboration pathways for instrument development and spin-out opportunities
    - _Requirements: 17.2_

- [x] 17. Build the Translation, Impact, and remaining pages
  - [x] 17.1 Implement `TranslationTechnologyPipeline.jsx` — `PageShell`; import `homeContent.technologyPipelineSteps`; render the 8-stage pipeline as a detailed horizontal stepper with stage descriptions
    - _Requirements: 7.5, 9.5_
  - [x] 17.2 Implement `TranslationPrototypes.jsx`, `TranslationValidation.jsx`, `TranslationIndustryOpportunities.jsx` — each `PageShell` with stage-appropriate content
    - _Requirements: 7.5_
  - [x] 17.3 Implement `ImpactResearchImpact.jsx`, `ImpactAnnualReports.jsx`, `ImpactFundingReports.jsx` — each `PageShell` with relevant headings, content copy, and empty-state messaging for reports not yet available
    - _Requirements: 5.6_
  - [x] 17.4 Create `src/app_pages/NotFoundPage.jsx` — `PageShell title="Page Not Found"`; render an informative message; include `CtaButton to="/" label="Return to Home"`; declare with `const` and `export default`
    - _Requirements: 3.5_

- [ ] 18. Checkpoint — full site smoke test
  - Ensure all tests pass, ask the user if questions arise.
  - Run `npm run build` and confirm it completes without errors
  - Spot-check five routes in the browser: `/`, `/about/governance`, `/research/featured-research`, `/facilities/upe-facility`, `/contact/general-contact`
  - Confirm images load, nav dropdowns navigate correctly, and the contact form validates inline

- [x] 19. Clean up unused files
  - [x] 19.1 Delete `src/ui_component/MenuBar.jsx` (empty placeholder file superseded by `MenuBarWithRouter.jsx`)
    - _Requirements: 20.5_
  - [x] 19.2 Delete `src/App.css`, `src/css/base.css`, `src/css/embla.css`, `src/css/sandbox.css` — verify no remaining imports reference these files before deleting
    - _Requirements: 20.5_
  - [x]* 19.3 Write property tests for layer isolation (copyright-gating and import discipline)
    - **Property 4: Copyright-gated image rendering**
    - For image data objects where `copyrightCleared` is `false` or absent, assert no rendered `<img>` has that `src` in the output of any component
    - **Property 6: No page-to-page imports**
    - Assert no file under `src/app_pages/` contains an import statement whose resolved path points to another file under `src/app_pages/`
    - **Property 7: No component-to-data imports**
    - Assert no file under `src/ui_component/` contains an import statement whose resolved path points to `src/data/`
    - **Validates: Requirements 18.3, design layer rules**

- [ ] 20. Final checkpoint — production build and accessibility
  - Ensure all tests pass, ask the user if questions arise.
  - Run `npm run build` and confirm zero errors and zero blocking ESLint errors
  - Verify `lang="en"` is set on the root `<html>` element
  - Verify every rendered `<img>` has a non-empty `alt` attribute
  - Confirm the MenuBar supports keyboard navigation (Tab, arrow keys, Enter/Space, Escape)

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP delivery
- Each task references specific requirements for traceability
- Checkpoints (tasks 5.3, 18, 20) ensure incremental validation before proceeding
- Property tests use **fast-check** as the PBT library; install it and a test runner (Vitest + @testing-library/react) only if not already present
- The EmblaCarousel component (`src/ui_component/EmblaCarousel.jsx`) must remain unmodified throughout
- Image paths in the data layer all use the `/ssasr-images/` prefix under `public/`; task 2.1 must complete before any page referencing images can be visually verified
- The three-layer architecture rule is strict: data files contain no JSX; component files contain no `src/data/` imports; page files are the only layer that imports from both

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["2.1", "2.2"] },
    { "id": 2, "tasks": ["2.3"] },
    { "id": 3, "tasks": ["3.1", "3.2", "3.3", "3.4", "3.5", "3.6", "3.7"] },
    { "id": 4, "tasks": ["4.2"] },
    { "id": 5, "tasks": ["4.1", "4.3", "4.4", "4.5", "4.6", "4.7", "4.8"] },
    { "id": 6, "tasks": ["4.9", "4.10"] },
    { "id": 7, "tasks": ["5.1"] },
    { "id": 8, "tasks": ["5.2"] },
    { "id": 9, "tasks": ["5.3"] },
    { "id": 10, "tasks": ["6.1"] },
    { "id": 11, "tasks": ["7.1", "7.2", "7.3", "7.4", "7.5", "7.6", "8.1", "8.2", "8.3", "8.4"] },
    { "id": 12, "tasks": ["9.1", "9.2", "9.3", "9.4", "9.5", "10.1", "10.2", "11.1", "11.2", "11.3"] },
    { "id": 13, "tasks": ["11.4", "12.1", "12.2", "12.3"] },
    { "id": 14, "tasks": ["12.4", "13.1", "14.1", "14.2", "15.1", "15.2", "15.3"] },
    { "id": 15, "tasks": ["16.1", "16.2", "16.3", "16.4", "16.5", "17.1", "17.2", "17.3", "17.4"] },
    { "id": 16, "tasks": ["18"] },
    { "id": 17, "tasks": ["19.1", "19.2"] },
    { "id": 18, "tasks": ["19.3"] },
    { "id": 19, "tasks": ["20"] }
  ]
}
```
