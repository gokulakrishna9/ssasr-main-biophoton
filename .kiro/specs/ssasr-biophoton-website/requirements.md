# Requirements Document

## Introduction

This document specifies requirements for the SSASR BioPhoton website — the official public-facing site for the Sai Society for Advanced Scientific Research (SSASR), a biophotonics and biophysics research organisation based in Muddenahalli, Karnataka, India. The site serves as a research credibility, collaboration-sourcing, and fundraising platform for audiences including scientists, universities, industry partners, CSR organisations, philanthropists, and research students.

The existing codebase is a React 19 + Vite + MUI v9 scaffold with 51 stub page components, an installed but unwired React Router DOM v7, a navigation data file with known syntax errors, and a set of UI components in various states of completeness. This feature delivers the full working website by: fixing existing code defects, completing the routing architecture, establishing a clean three-layer data/component/page separation, applying a branded MUI theme, and filling every page with real content drawn from the SSASR source documents and image assets.

## Glossary

- **App**: The React application entry point and root shell component.
- **BPE_Lab**: The Biophoton Electrophysiology Laboratory at SSASR Muddenahalli — the flagship research facility housing Dark Chambers, PMTs, and CCD cameras.
- **Content_Layer**: The set of pure JavaScript data files under `src/data/` that hold all text content, image references, researcher profiles, publication metadata, and navigation definitions; these files contain no JSX.
- **Component_Layer**: The set of reusable, stateless or lightly-stateful MUI-based presentational components under `src/ui_component/` that accept data as props and render it; these components contain no hardcoded site content.
- **Page_Layer**: The set of route-bound page components under `src/app_pages/` that import data from the Content_Layer, assemble it using Component_Layer components, and are mounted by the router.
- **Router**: The React Router DOM v7 `BrowserRouter` + `Routes` + `Route` tree that maps URL paths to Page_Layer components.
- **MenuBar**: The `MenuBarWithRouter` component — the horizontal dropdown navigation bar built on Base UI Menubar primitives with MUI styling.
- **AppHeader**: The `ApplicationTitle` component — the top AppBar displaying the SSASR name, logo, and navigation controls.
- **Theme**: The MUI `ThemeProvider`-supplied custom theme defining the SSASR brand palette, typography scale, and component overrides.
- **UPE**: Ultra-Weak Photon Emission — the spontaneous emission of extremely weak light from living organisms; SSASR's primary research focus.
- **Outlet**: The React Router `<Outlet />` element that renders the matched child route inside the App shell.
- **EmblaCarousel**: The existing fully-implemented carousel component at `src/ui_component/EmblaCarousel.jsx`.
- **PageShell**: A reusable layout wrapper component (evolving from the existing `PageBody.jsx` stub) that provides consistent max-width, padding, and section spacing for page content.
- **HeroSection**: The full-width banner at the top of the Home page containing the primary headline, supporting copy, and call-to-action buttons.
- **ResearchCard**: A reusable card component that displays a research pillar, project, or publication with an image, title, and description.
- **ResearcherCard**: A reusable card component that displays a researcher's name, role, affiliation, and optional photo.
- **EvidenceMaturityLabel**: A small badge or chip applied to Technology page content indicating the maturity level of a technology claim on a scale of 1–8.
- **PMT**: Photomultiplier Tube — the light-detection instrument used in the BPE Lab.
- **CCD**: Charge-Coupled Device — the cryogenic imaging sensor used in the BPE Lab.

---

## Requirements

### Requirement 1: Fix Existing Code Defects

**User Story:** As a developer, I want all existing JavaScript syntax errors and invalid prop values corrected, so that the application builds and runs without warnings or errors.

#### Acceptance Criteria

1. THE App SHALL declare `headerLabels` with the `const` keyword before `export default` in `src/data/header.js`, eliminating the implicit global assignment.
2. THE App SHALL declare each of the 51 page stub components with the `const` keyword before `export default`, eliminating implicit global assignments in `src/app_pages/`.
3. WHEN MUI renders the `AppHeader` component, THE AppHeader SHALL use `variant="h6"` (not `variant="h7"`, which does not exist in the MUI Typography scale) so that the organisation name renders at the correct heading size.
4. THE App SHALL correct the organisation name string in `AppHeader` from "BioProton" to "BioPhoton" so that the displayed name matches SSASR's actual research focus.
5. THE Content_Layer SHALL restructure `src/data/header.js` so that each navigation section is represented as a unique object with no duplicate keys, preserving all 13 top-level sections and all ~45 sub-items.

---

### Requirement 2: Navigation Data Architecture

**User Story:** As a developer, I want the navigation data defined in a clean, unambiguous structure, so that any component can consume it without data loss from duplicate keys.

#### Acceptance Criteria

1. THE Content_Layer SHALL export the navigation structure as an array of section objects, each with a unique `id`, a `label` (the top-level menu heading), a `path` (the URL path for the section root), and an `items` array of sub-page objects.
2. THE Content_Layer SHALL define each sub-page object with a unique `id`, a `label`, a `path`, and a `component` string naming the corresponding Page_Layer component.
3. THE Content_Layer SHALL include route and component references for all 13 top-level sections: Home, About, Research, Technology, Facilities, Researchers, Publications, Translation, Collaborate, Fund Research, News & Events, Impact, and Contact.
4. THE Content_Layer SHALL include route and component references for all sub-pages: About SSASR, Vision & Mission, History, Governance, Scientific Advisory, Institutional Partners; Research Areas, Research Projects, Translational Research, Featured Research; UPE, Biophotonics, Imaging, Spectroscopy, AI/Computational (Technology); UPE Facility, Imaging, Spectroscopy, Molecular Biology, Computational (Facilities); Scientists, Principal Investigators, Research Scholars; Journal Articles, Reviews, Books, Patents, Reports; Technology Pipeline, Prototypes, Validation, Industry Opportunities; Academic, Industry, Clinical, Agricultural, Technology (Collaborate); Funding Opportunities, Equipment, Sponsor a Researcher, CSR, Philanthropy; News, Events, Workshops, Announcements; Research Impact, Annual Reports, Funding Reports; General Contact, Research Collaboration, Funding Inquiry.
5. WHEN the navigation data is consumed, THE MenuBar SHALL receive a `menus` prop derived from this structure without any additional data transformation logic inside the component itself.

---

### Requirement 3: React Router Integration

**User Story:** As a user, I want to navigate between pages using the browser URL and the site menu, so that each page has a stable, shareable address and the browser back/forward buttons work correctly.

#### Acceptance Criteria

1. THE Router SHALL be provided at the application root by wrapping `<App>` with `<BrowserRouter>` in `src/main.jsx`.
2. THE App SHALL define a `<Routes>` tree that maps each of the 51 sub-page paths plus the Home path to their corresponding Page_Layer components.
3. THE App SHALL render `<Outlet />` in the main content area in place of the current `<CustomBottomNavigation>` placeholder, so that navigating to a path renders the matching Page_Layer component inside the app shell.
4. WHEN the user visits the root path `/`, THE Router SHALL render the Home page component.
5. WHEN the user navigates to a path that matches no defined route, THE Router SHALL render a 404 Not Found page component with a link back to the Home page.
6. THE App SHALL define the route for each sub-page as a nested path under its section — for example `/about/vision-and-mission`, `/research/featured-research`, `/facilities/upe-facility`.
7. WHEN a MenuBar item is clicked, THE MenuBar SHALL call `useNavigate` with the corresponding route path so that the Router updates the displayed page without a full page reload.

---

### Requirement 4: MUI Theme and Design System

**User Story:** As a user, I want the site to have a consistent visual identity aligned with SSASR's scientific positioning, so that the site conveys credibility and professionalism.

#### Acceptance Criteria

1. THE App SHALL provide a custom MUI `ThemeProvider` wrapping the entire application with an SSASR brand theme.
2. THE Theme SHALL define a primary palette colour of deep teal (hex `#006D77` or equivalent deep blue-teal scientific tone) and a secondary palette colour of amber/gold (`#E8A838` or equivalent) to replace the current orange.
3. THE Theme SHALL define a typography scale using a modern sans-serif font family (e.g., Inter, Roboto, or system-ui) for body text and headings.
4. THE Theme SHALL set `shape.borderRadius` to `8` for consistent rounded corners across cards, buttons, and panels.
5. WHEN rendered on screens narrower than the MUI `sm` breakpoint (600 px), THE App SHALL display the MenuBar items as a collapsible mobile drawer triggered by the existing hamburger `IconButton` in AppHeader.
6. THE AppHeader SHALL display the SSASR logo image (or a text-based brand mark if the image asset is unavailable) alongside the organisation name.
7. THE Theme SHALL pass WCAG 2.2 AA contrast ratios for all primary text-on-background and interactive element colour combinations defined in the theme.

---

### Requirement 5: Content Data Layer

**User Story:** As a developer, I want all site content stored in pure JavaScript data files separate from components, so that content can be updated without touching component code.

#### Acceptance Criteria

1. THE Content_Layer SHALL define a `src/data/researchers.js` file exporting an array of researcher profile objects, each with fields: `id`, `name`, `role`, `affiliation`, `category` (one of: `"ssasr-leadership"`, `"ssasr-scientific-team"`, `"academic-collaborator"`, `"research-scholar"`, `"international-collaborator"`), `bio`, `orcid` (optional), `email` (optional), and `photo` (optional image path string).
2. THE Content_Layer SHALL define a `src/data/publications.js` file exporting an array of publication objects, each with fields: `id`, `type` (one of: `"journal-article"`, `"review"`, `"book"`, `"patent"`, `"report"`), `title`, `authors`, `year`, `journal` (optional), `doi` (optional), and `abstract` (optional).
3. THE Content_Layer SHALL define a `src/data/facilities.js` file exporting an array of facility objects, each with fields: `id`, `name`, `description`, `equipment` (array of strings), `operationalSince` (optional year string), and `images` (array of image path strings).
4. THE Content_Layer SHALL define a `src/data/news.js` file exporting an array of news and event objects, each with fields: `id`, `type` (one of: `"news"`, `"event"`, `"workshop"`, `"announcement"`), `title`, `date`, `summary`, and `image` (optional image path string).
5. THE Content_Layer SHALL define a `src/data/researchAreas.js` file exporting an array of research pillar objects, each with fields: `id`, `title`, `description`, `icon` (optional), and `image` (optional image path string).
6. THE Content_Layer SHALL define a `src/data/homeContent.js` file exporting the Home page content object, including: `heroHeadline`, `heroSubheadline`, `heroSupportingCopy`, `primaryCta`, `secondaryCtaList` (array), `researchPillars` (array of pillar IDs or inline objects), `technologyPipelineSteps` (array of strings), and `fundingPanelCopy`.
7. WHEN any data file is updated, THE Component_Layer and Page_Layer SHALL reflect the updated content without requiring any changes to component code, only to data files.

---

### Requirement 6: Reusable UI Component Library

**User Story:** As a developer, I want a set of reusable MUI-based components that accept data as props, so that page content can be composed without duplicating layout code.

#### Acceptance Criteria

1. THE Component_Layer SHALL provide a `PageShell` component that accepts `title` (string), `subtitle` (optional string), and `children` props, renders a consistent page header area, wraps content in an MUI `Container` with `maxWidth="lg"`, and applies consistent vertical padding.
2. THE Component_Layer SHALL provide a `ResearchCard` component that accepts `title`, `description`, `image` (optional), and `onClick` (optional) props and renders a styled MUI `Card` with the image, title, and a truncated description.
3. THE Component_Layer SHALL provide a `ResearcherCard` component that accepts `name`, `role`, `affiliation`, `photo` (optional), `bio` (optional), `orcid` (optional), and `email` (optional) props and renders a styled profile card.
4. THE Component_Layer SHALL provide a `SectionHeading` component that accepts `title`, `subtitle` (optional), and `align` (optional, default `"left"`) props and renders a consistent section heading using MUI `Typography`.
5. THE Component_Layer SHALL provide a `CtaButton` component that accepts `label`, `to` (router path), and `variant` (optional, one of `"contained"` or `"outlined"`, default `"contained"`) props and renders a styled MUI `Button` that navigates to the given path.
6. THE Component_Layer SHALL provide a `EvidenceMaturityLabel` component that accepts `level` (integer 1–8) and `label` (optional descriptive string) props and renders a small MUI `Chip` with a colour corresponding to the maturity tier.
7. THE Component_Layer SHALL provide a `PublicationCard` component that accepts `title`, `authors`, `year`, `journal` (optional), `doi` (optional), and `type` props, and renders a compact citation-style card with a DOI link when `doi` is provided.
8. THE Component_Layer SHALL provide a `NewsCard` component that accepts `title`, `date`, `summary`, `type`, and `image` (optional) props and renders a dated news or event card.
9. THE EmblaCarousel component SHALL remain unchanged in its implementation; THE Component_Layer SHALL reuse it wherever a carousel display is needed.
10. WHEN any Component_Layer component is rendered without an optional prop, THE component SHALL render gracefully without displaying empty placeholder elements or console errors.

---

### Requirement 7: Home Page

**User Story:** As a visitor, I want to land on a compelling home page that communicates SSASR's mission and directs me to the most important content areas, so that I immediately understand what SSASR does and how I can engage.

#### Acceptance Criteria

1. WHEN the user visits `/`, THE Home page SHALL render a full-width `HeroSection` displaying the headline "Science. Measurement. Innovation. Translation.", the subheadline "Sai Society for Advanced Scientific Research (SSASR)", and the supporting copy "An interdisciplinary research organization developing advanced scientific technologies at the intersection of biophysics, photonics, life sciences and computational science."
2. THE HeroSection SHALL render a primary CTA button labelled "EXPLORE OUR RESEARCH" that navigates to `/research/research-areas`.
3. THE HeroSection SHALL render secondary CTA buttons labelled "FUND RESEARCH" (navigating to `/fund-research/funding-opportunities`) and "COLLABORATE WITH SSASR" (navigating to `/collaborate/academic`).
4. THE Home page SHALL render a Research Pillars section displaying six visual cards for: Biophotonics, Ultra-Weak Photon Emission (UPE), Plant Science, Biomedical Research, Computational Science, and Technology Development — each sourced from `researchAreas.js`.
5. THE Home page SHALL render a Technology Pipeline section showing the eight-stage pipeline: Discovery → Technology Development → Biological Validation → Algorithm Development → Prototype → Independent Validation → Pilot Application → Translation.
6. THE Home page SHALL render a Featured Research section highlighting the 2025 Chandra et al. publication with its title, authors, journal, DOI, and the graphical abstract image.
7. THE Home page SHALL render a Facilities section with at least one facility photo (the BPE Lab dark chamber image) and a brief description of the BPE Lab operational status.
8. THE Home page SHALL render a Funding panel with the heading "Support the Next Generation of Scientific Research" and CTA links to the funding sub-pages.
9. THE Home page SHALL render an `EmblaCarousel` in the hero or facilities section displaying SSASR's available photography assets.
10. WHEN the Home page renders on a screen narrower than the MUI `sm` breakpoint, THE Home page SHALL stack all sections vertically as single-column layouts with no horizontal overflow.

---

### Requirement 8: About Section Pages

**User Story:** As a visitor, I want to learn about SSASR's identity, history, leadership, and partnerships, so that I can assess the organisation's credibility and track record.

#### Acceptance Criteria

1. THE About SSASR page at `/about/about-ssasr` SHALL display the organisation's full name, founding date (20 September 2014), registered date (25 September 2014), founder (Bhagawan Sri Sathya Sai Baba), registered address (C2 Sai Dham, Sathya Sai Grama, Muddenahalli 562101), phone (+91 8762 261 769), and email (info@ssasr.org).
2. THE Vision & Mission page at `/about/vision-and-mission` SHALL display SSASR's vision statement: "To create a forum that supports innovation, discovery, and development through scientific research that is beneficial to society", and the taglines "Invent, Design and Make in India" and "Advancing knowledge. Enabling innovation. Creating impact."
3. THE History page at `/about/history` SHALL describe the BPE Lab establishment in January 2018, the January 2024 UPE webinar (40 participants, Dr. Ankush Prasad speaker), the 2025 Arabidopsis publication, and the March 2026 Palacký University MOU and seminar events.
4. THE Governance page at `/about/governance` SHALL list the SSASR leadership team (Chairman and Secretary) with their names and roles sourced from `researchers.js`.
5. THE Scientific Advisory page at `/about/scientific-advisory` SHALL list international collaborators (Prof. Ankush Prasad, Prof. Pavel Pospíšil, Roeland van Wijk) in `ResearcherCard` components sourced from `researchers.js`.
6. THE Institutional Partners page at `/about/institutional-partners` SHALL name and briefly describe each ecosystem partner: Sri Sathya Sai University for Human Excellence (SSSUHE), Sri Madhusudan Sai Institute of Medical Sciences & Research (SMSIMSR), and Palacký University Olomouc.
7. WHEN the About SSASR page is rendered, THE AppHeader SHALL display the organisation name without the typo "BioProton" (it must read "BioPhoton" or the full corrected name).

---

### Requirement 9: Research Section Pages

**User Story:** As a scientist or potential collaborator, I want to review SSASR's active research areas, projects, and published outputs in detail, so that I can evaluate the scientific quality and relevance of SSASR's work.

#### Acceptance Criteria

1. THE Research Areas page at `/research/research-areas` SHALL render a grid of `ResearchCard` components covering at minimum: UPE detection, biophotonics, plant science (Arabidopsis stress), biomedical research, computational science, and technology development — sourced from `researchAreas.js`.
2. THE Research Projects page at `/research/research-projects` SHALL describe at minimum two active projects: the UPE/plant stress programme and the Thought-to-Speech UPE communication system (PI: Prof. D. Hanumanth Rao Naidu, resulted in a US patent).
3. THE Featured Research page at `/research/featured-research` SHALL prominently display the 2025 publication: title "Ultra-weak photon emission as a physiological indicator of stress: A study of mechanical injury response in Arabidopsis using bandpass filters", authors Chandra A., Raghavan R., Gouripeddi P., Prasad A., journal *Theoretical and Experimental Plant Physiology*, year 2025, volume 37, issue 1, page 45, DOI `10.1007/s40626-025-00391-2`.
4. THE Featured Research page SHALL display the graphical abstract image (`graphical abstract.png`) alongside the publication entry.
5. THE Translational Research page at `/research/translational-research` SHALL present the eight-stage Discovery-to-Translation pipeline and describe SSASR's current position within it.
6. WHEN any research page is rendered, THE page SHALL source all publication and project data from the Content_Layer data files, not from inline strings within the component.

---

### Requirement 10: Technology Section Pages

**User Story:** As a scientist or technologist, I want to understand the specific technologies SSASR has developed or is developing, with appropriate qualification of their maturity, so that I can assess collaboration or application opportunities.

#### Acceptance Criteria

1. THE UPE Technology page at `/technology/upe` SHALL define UPE, describe its biological origin (oxidative metabolism, ROS), list its potential applications (cellular metabolism indicator, oxidative stress detection, plant stress monitoring, Thought-to-Speech), and display the AI-generated UPE explainer infographic (`ChatGPT Image Mar 26, 2026, 09_08_37 AM.png`).
2. WHEN a technology claim is displayed on any Technology page, THE page SHALL render an `EvidenceMaturityLabel` component alongside each claim, with the level value sourced from the Content_Layer data.
3. THE Technology pages SHALL avoid the terms "diagnostic", "clinical application", "breakthrough", or "revolutionary" unless the claim is directly supported by a cited, published source; any such term in the Content_Layer data files SHALL trigger a build-time ESLint warning via a custom rule or a code comment flagging manual review.
4. THE Biophotonics page at `/technology/biophotonics` SHALL describe SSASR's use of PMT-based photon detection and bandpass optical filters, referencing the BPE Lab specifications: 52mm PMTs, dark boxes reaching -23.5°C, cryogenic full-frame CCD cameras.
5. THE AI/Computational page at `/technology/ai-computational` SHALL describe the AI and machine learning direction for spectral UPE classification and temporal analysis, noting it is a future research direction rather than a deployed system.

---

### Requirement 11: Facilities Section Pages

**User Story:** As a potential collaborator or funder, I want to see what physical infrastructure SSASR has in place, so that I can assess the organisation's capability to execute its research.

#### Acceptance Criteria

1. THE UPE Facility page at `/facilities/upe-facility` SHALL describe the BPE Lab, including: operational since January 2018, custom-built dark boxes reaching -23.5°C, 52mm Photomultiplier Tubes (PMTs), cryogenic full-frame CCD cameras for 2D in-vivo imaging, polyhouse facility for plant cultivation, and the cost context (external quote 100,000 Euros; built for ₹30,000).
2. THE UPE Facility page SHALL display at least one facility photograph — the dark chamber image (`Dr Pavel_GVP sir 30.3.26.jpeg`) with an appropriate caption identifying the Dark Chamber and the SSASR BPE Lab.
3. THE Facilities pages SHALL source all equipment lists and descriptions from `facilities.js` in the Content_Layer.
4. THE Imaging Facility page at `/facilities/imaging` SHALL reference the Oxford Instruments Andor BC43 sCMOS camera system documented in the June–August 2026 Palacký collaboration images.
5. WHEN facility data includes an `operationalSince` value, THE UPE Facility page SHALL display it as a human-readable string (e.g., "Operational since January 2018").

---

### Requirement 12: Researchers Section Pages

**User Story:** As a visitor, I want to see who works at and with SSASR, with their roles and affiliations clearly distinguished, so that I can identify the right person to contact and understand the team's depth.

#### Acceptance Criteria

1. THE Scientists page at `/researchers/scientists` SHALL render `ResearcherCard` components for all SSASR Scientific Team members sourced from `researchers.js` with `category === "ssasr-scientific-team"`, including: Dr. Prabhakar Gouripeddi and Anil Chandra G. V.
2. THE Principal Investigators page at `/researchers/principal-investigators` SHALL render `ResearcherCard` components for SSASR Leadership members (`category === "ssasr-leadership"`), including: Prof. G. V. Prabhakara Rao (Chairman) and Prof. D. Hanumanth Rao Naidu (Secretary & Research Scientist).
3. THE Research Scholars page at `/researchers/research-scholars` SHALL render `ResearcherCard` components for all research scholars (`category === "research-scholar"`), including: Sai Yashas N. V., Nagashri Nanjundeshwara, and Archana Lakshmaiah.
4. THE Researchers pages SHALL also display academic collaborators (`category === "academic-collaborator"`) including Dr. Ramya Raghavan, and international collaborators (`category === "international-collaborator"`) including Prof. Ankush Prasad, Prof. Pavel Pospíšil, and Roeland van Wijk, in clearly labelled separate sections or on the Scientific Advisory page.
5. WHEN a `ResearcherCard` is rendered with `orcid` defined, THE card SHALL display the ORCID value with a link to `https://orcid.org/{orcid}`.
6. WHEN a `ResearcherCard` is rendered with `email` defined, THE card SHALL display the email as a `mailto:` link.
7. THE researchers.js data file SHALL include a `verificationNote` field for Dr. Ramya Raghavan (ORCID: 0000-0002-9953-543X), Nagashri Nanjundeshwara (ORCID: 0009-0005-3761-8335), and Archana Lakshmaiah (ORCID: 0009-0005-3761-8335) flagging that the two identical ORCID values must be verified with SSASR before publication.
8. THE Researchers pages SHALL NOT label any person as an "SSASR Member" unless the `category` field in `researchers.js` explicitly confirms SSASR legal membership.

---

### Requirement 13: Publications Section Pages

**User Story:** As a scientist or potential collaborator, I want to browse SSASR's publication record by type, so that I can assess the depth and quality of the organisation's research output.

#### Acceptance Criteria

1. THE Journal Articles page at `/publications/journal-articles` SHALL render a list of `PublicationCard` components sourced from `publications.js` where `type === "journal-article"`.
2. THE Patents page at `/publications/patents` SHALL list the Thought-to-Speech US patent attributed to Prof. D. Hanumanth Rao Naidu.
3. WHEN a `PublicationCard` is rendered with a `doi` value, THE card SHALL display a "View Publication" link that opens `https://doi.org/{doi}` in a new browser tab.
4. THE Publications pages SHALL source all data from `publications.js` in the Content_Layer.
5. WHEN no publications exist for a given type (reviews, books, reports), THE corresponding page SHALL display a message stating that no publications of that type are listed yet, rather than rendering an empty page.

---

### Requirement 14: News and Events Pages

**User Story:** As a visitor, I want to see recent activity from SSASR — seminars, publications, collaborations — so that I can gauge how active the organisation is.

#### Acceptance Criteria

1. THE News page at `/news-and-events/news` SHALL render `NewsCard` components sourced from `news.js` where `type === "news"`.
2. THE Events page at `/news-and-events/events` SHALL render `NewsCard` components sourced from `news.js` where `type === "event"`.
3. THE Announcements page at `/news-and-events/announcements` SHALL render `NewsCard` components sourced from `news.js` where `type === "announcement"`, including the January 2024 UPE webinar (40 participants, Dr. Ankush Prasad) and the March 2026 Palacký University seminar (Prof. Pospíšil and Prof. Prasad, 30 March 2026, SMSIMSR Muddenahalli).
4. WHEN a `NewsCard` is rendered with an `image` property, THE card SHALL display the image with an appropriate `alt` text derived from the card's `title`.
5. THE news.js Content_Layer file SHALL include an entry for the SSASR–Palacký University MOU (March 2026) and the 2025 UPE publication announcement.

---

### Requirement 15: Contact Pages

**User Story:** As a potential collaborator, funder, or researcher, I want to find the correct contact details and channel for my enquiry, so that I can reach SSASR without confusion.

#### Acceptance Criteria

1. THE General Contact page at `/contact/general-contact` SHALL display: address (C2 Sai Dham, Sathya Sai Grama, Muddenahalli 562101), phone (+91 8762 261 769), and email (info@ssasr.org) as semantic HTML (`address` element or equivalent MUI layout).
2. THE General Contact page SHALL display a contact form with fields for name, email, subject, and message; WHEN the form is submitted with all fields populated, THE page SHALL display a submission confirmation message to the user.
3. IF the form is submitted with any required field empty, THEN THE General Contact page SHALL display an inline validation error message adjacent to each empty required field without navigating away from the page; WHEN a field that previously triggered a validation error is subsequently edited, THE error message for that field SHALL remain visible until the user submits the form again.
4. THE Research Collaboration page at `/contact/research-collaboration` SHALL present the collaboration enquiry context and direct researchers to email info@ssasr.org with the subject line "Research Collaboration Enquiry".
5. THE Funding Inquiry page at `/contact/funding-inquiry` SHALL present the funding context and direct funders to email info@ssasr.org with the subject line "Funding Inquiry".

---

### Requirement 16: Fund Research Section Pages

**User Story:** As a potential funder, I want to understand SSASR's funding needs in concrete terms with specific programme areas, so that I can decide whether and how to contribute.

#### Acceptance Criteria

1. THE Funding Opportunities page at `/fund-research/funding-opportunities` SHALL list the six priority funding programmes: Advanced Instrumentation, UPE Imaging, AI for Biological Photonics, Plant Stress Diagnostics, Human Biophotonics, and Integrated Omics Validation — each with a name and description sourced from the Content_Layer.
2. THE Funding Opportunities page SHALL display illustrative funding tiers: ₹1–5 lakh (student research, consumables), ₹5–10 lakh (equipment, researcher development), ₹10–25 lakh (advanced instrumentation, defined research programmes), ₹25–50 lakh (technology development), ₹50 lakh+ (major research infrastructure, translational programmes).
3. THE Funding pages SHALL include the note that tier amounts are illustrative and that SSASR should be contacted to confirm actual funding requirements before commitment.
4. THE Sponsor a Researcher page at `/fund-research/sponsor-a-researcher` SHALL describe the researcher sponsorship model and link to the Contact/Funding Inquiry page.

---

### Requirement 17: Collaboration Section Pages

**User Story:** As a university, company, or clinical partner, I want to understand the collaboration pathways SSASR offers, so that I can determine how to engage in joint work.

#### Acceptance Criteria

1. THE Academic Collaboration page at `/collaborate/academic` SHALL describe academic partnership opportunities, reference the Palacký University Olomouc MOU (March 2026) as an example, and include the SSASR–Palacký University MOU signing photograph (`Z6R_5547 7_R.jpg`) with an appropriate caption.
2. THE Industry Collaboration page at `/collaborate/industry` SHALL describe technology licensing and joint development opportunities and reference the technology pipeline.
3. THE Clinical Collaboration page at `/collaborate/clinical` SHALL note that clinical applications are under investigation and SHALL include the EvidenceMaturityLabel indicating pre-clinical research stage.
4. THE Agricultural Collaboration page at `/collaborate/agricultural` SHALL describe opportunities related to plant stress diagnostics (UPE-based optical phenotyping for precision agriculture).

---

### Requirement 18: Image Asset Accessibility and Copyright Compliance

**User Story:** As a site maintainer, I want all displayed images to have appropriate alt text and to be sourced only from assets SSASR controls or has rights to use, so that the site is accessible and legally compliant.

#### Acceptance Criteria

1. THE App SHALL provide non-empty, descriptive `alt` text for every `<img>` element and MUI component that accepts an `alt` prop.
2. THE Content_Layer image references SHALL distinguish between owned assets (SSASR-originated photographs), AI-generated assets (ChatGPT-generated concept images), and third-party scientific figures (journal publication figures requiring copyright clearance before publication).
3. WHEN an image asset is sourced from a published journal figure (files `1-s2.0-S1011134405002332-gr1.jpg`, `4 face.png`, `23443-gabs-2102x1354.webp`), THE Component_Layer SHALL NOT render that image in production page components until a `copyrightCleared: true` flag is set in the corresponding Content_Layer data entry.
4. THE Content_Layer image data entries for the two identical ORCID images and all Z6R-series photographs SHALL include an `identificationNote` field to indicate which individuals require identification confirmation before the image is published.
5. WHEN the `photo` field in a `ResearcherCard` data entry is absent or empty, THE ResearcherCard component SHALL render a placeholder avatar using MUI `Avatar` with the researcher's initials.

---

### Requirement 19: Accessibility

**User Story:** As a user with assistive technology, I want to use the site fully with a keyboard and screen reader, so that I am not excluded from accessing SSASR's content.

#### Acceptance Criteria

1. THE MenuBar SHALL support full keyboard navigation: `Tab` to focus the menu bar, arrow keys to navigate between top-level items, `Enter` or `Space` to open a dropdown, arrow keys to navigate dropdown items, and `Escape` to close an open dropdown — leveraging the existing Base UI Menubar keyboard behaviour.
2. THE App SHALL set a `lang="en"` attribute on the root HTML element.
3. WHEN focus moves into an opened dropdown menu, THE MenuBar SHALL trap focus within the dropdown until the dropdown is closed.
4. THE Home page HeroSection SHALL use a semantic `<main>` landmark element wrapping the primary content area.
5. WHEN an image is decorative (conveys no information), THE Component_Layer SHALL set `alt=""` on that image so that screen readers skip it.
6. THE contact form on the General Contact page SHALL associate each input with a visible `<label>` element and an `aria-describedby` reference to its error message element.

---

### Requirement 20: Performance and Build

**User Story:** As a user on a mobile connection, I want pages to load quickly, so that I am not waiting for oversized assets.

#### Acceptance Criteria

1. THE App SHALL produce a Vite production build (`npm run build`) without errors.
2. THE App SHALL produce a Vite production build without ESLint errors (warnings from the existing `eslint.config.js` are acceptable provided they do not block the build).
3. WHEN images from `SSASR webpage updates/` are referenced by the application, THE Content_Layer SHALL reference copies of those images placed under `src/assets/` (or `public/`) so that Vite can process or serve them, not the source documents folder.
4. THE EmblaCarousel component SHALL remain unchanged; no performance modifications to EmblaCarousel are in scope.
5. WHEN unused files (`src/App.css`, `src/css/base.css`, `src/css/embla.css`, `src/css/sandbox.css`, `src/ui_component/MenuBar.jsx`) are removed, THE App build SHALL still succeed without import errors.
