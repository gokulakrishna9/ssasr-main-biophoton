# Design Document

## Overview

This document describes the technical design for the SSASR BioPhoton website — the official public-facing platform for the Sai Society for Advanced Scientific Research (SSASR). The site is a React 19 single-page application built on Vite 8, MUI v9, and React Router DOM v7. It serves as a research credibility, collaboration-sourcing, and fundraising platform.

The design delivers the full working website by:
- Fixing all existing JavaScript syntax defects in the scaffold
- Completing the React Router v7 architecture with 52 routes (Home + 51 pages)
- Establishing a strict three-layer data/component/page separation
- Applying a branded MUI theme (deep teal + amber)
- Populating every page with real SSASR content drawn from the source documents and image assets

The design does **not** introduce any new dependencies beyond those already installed (`react-router-dom`, `@mui/material`, `@base-ui/react`, `embla-carousel-react`).

---

## Architecture

### Three-Layer Architecture

The application is strictly organized into three layers with one-directional dependency rules:

```
┌─────────────────────────────────────────────────────────┐
│  Page Layer  (src/app_pages/)                           │
│  Route-bound page components                            │
│  → imports from: data layer + component layer           │
│  → never imports from: other pages                      │
├─────────────────────────────────────────────────────────┤
│  Component Layer  (src/ui_component/)                   │
│  Reusable MUI-based presentational components           │
│  → imports from: MUI, React, React Router hooks         │
│  → never imports from: data layer or page layer         │
├─────────────────────────────────────────────────────────┤
│  Data Layer  (src/data/)                                │
│  Pure JS/ES module files — no JSX, no React             │
│  → imports from: nothing (static data only)             │
└─────────────────────────────────────────────────────────┘
```

**Dependency rules (enforced by convention):**
- Pages may import any data file and any component.
- Components accept data as props; they never `import` from `src/data/`.
- Data files are plain `.js` files exporting arrays or objects — no JSX, no component imports.

### Directory Structure

```
src/
├── main.jsx                  ← Add BrowserRouter here
├── App.jsx                   ← Add Routes + Outlet; wire drawer state
├── theme.js                  ← NEW: MUI ThemeProvider config
├── index.css                 ← Keep unchanged
├── App.css                   ← DELETE (Vite template leftover)
│
├── data/                     ← DATA LAYER
│   ├── header.js             ← MODIFY: fix syntax, restructure to clean array
│   ├── researchers.js        ← NEW
│   ├── publications.js       ← NEW
│   ├── facilities.js         ← NEW
│   ├── news.js               ← NEW
│   ├── researchAreas.js      ← NEW
│   └── homeContent.js        ← NEW
│
├── ui_component/             ← COMPONENT LAYER
│   ├── ApplicationTitle.jsx  ← MODIFY: fix variant, fix name typo, add logo area
│   ├── MenuBarWithRouter.jsx ← MODIFY: consume header.js, add useNavigate
│   ├── EmblaCarousel.jsx     ← UNCHANGED
│   ├── PageShell.jsx         ← NEW (replaces PageBody.jsx stub)
│   ├── ResearchCard.jsx      ← NEW
│   ├── ResearcherCard.jsx    ← NEW
│   ├── SectionHeading.jsx    ← NEW
│   ├── CtaButton.jsx         ← NEW
│   ├── EvidenceMaturityLabel.jsx ← NEW
│   ├── PublicationCard.jsx   ← NEW
│   ├── NewsCard.jsx          ← NEW
│   ├── PageBody.jsx          ← SUPERSEDED by PageShell.jsx (keep or delete)
│   ├── TabNavigation.jsx     ← KEEP (not rendered, prototype only)
│   ├── BottomNavigation.jsx  ← KEEP (not rendered after Outlet wired)
│   └── MenuBar.jsx           ← DELETE (empty file)
│
├── app_pages/                ← PAGE LAYER (52 pages total)
│   ├── HomePage.jsx          ← NEW
│   ├── NotFoundPage.jsx      ← NEW
│   └── [51 existing stubs — all fixed and filled with content]
│
├── assets/
│   ├── hero.png
│   ├── images/               ← existing 5 local placeholder images
│   └── [no new assets added here — SSASR images referenced via public/ path]
│
└── css/
    ├── base.css              ← DELETE (not imported anywhere)
    ├── embla.css             ← DELETE (not imported anywhere)
    └── sandbox.css           ← DELETE (not imported anywhere)
```

**Image assets:** Images from `SSASR webpage updates/` are referenced by their existing paths relative to the workspace root. Per Requirement 20.3, before build these must be copied to `public/` so Vite serves them. The design uses `public/ssasr-images/` as the target prefix. Data layer paths use this prefix (e.g., `'/ssasr-images/IMAGES/Dr Pavel_GVP sir 30.3.26.jpeg'`).

### Application Shell Flow

```
main.jsx
  └── <BrowserRouter>
        └── <ThemeProvider theme={ssasrTheme}>
              └── <App>
                    ├── <AppHeader>  (ApplicationTitle.jsx)
                    ├── <MenuBarWithRouter menus={...}>
                    └── <Box overflowY="auto">
                          └── <Routes>
                                ├── <Route path="/" element={<HomePage/>}>
                                ├── <Route path="/about">
                                │     ├── index → <AboutSSASRAbout/>
                                │     ├── about-ssasr → <AboutSSASRAbout/>
                                │     ├── vision-and-mission → <AboutSSASRVisionAndMission/>
                                │     └── ...
                                ├── <Route path="/research"> ...
                                └── <Route path="*" element={<NotFoundPage/>}>
```

---

## Components and Interfaces

### Modified Existing Components

#### `ApplicationTitle.jsx`

**Changes from current state:**
- Fix `variant="h7"` → `variant="h6"` (h7 does not exist in MUI's default scale)
- Fix org name typo: "BioProton" → "BioPhoton"
- Add SSASR logo image on the left of the org name (falls back to a teal `<Box>` with initials "SSASR" if the logo file is absent)
- Add `onMenuClick` prop — calls the handler when the hamburger `IconButton` is clicked (used by App.jsx to open the mobile drawer)
- Remove `Login` button for now (out of scope per requirements)

**Props:**
```js
ApplicationTitle({ onMenuClick: () => void })
```

**Rendering:**
```
AppBar position="static" bgcolor="white"
  Toolbar
    IconButton (hamburger) → calls onMenuClick
    [Logo image or initials Box]
    Typography variant="h6" color="primary.main"
      "Sai Society for Advanced Scientific Research (SSASR) – BioPhoton"
```

---

#### `MenuBarWithRouter.jsx`

**Changes from current state:**
- Remove the `defaultMenus` hardcoded dummy data
- Accept a `menus` prop in the same format as today: `Array<{ label, items: Array<{ label, onClick }> }>`
- Each `onClick` in `App.jsx` will be `() => navigate(path)` using `useNavigate`
- The component itself does **not** call `useNavigate` — that logic stays in `App.jsx` where the menus prop is constructed, keeping the component pure
- No other structural changes; existing Base UI + MUI implementation is preserved

**Props (unchanged format):**
```js
MenuBarWithRouter({
  menus: Array<{
    label: string,
    icon?: ReactNode,
    items: Array<{
      label: string,
      icon?: ReactNode,
      onClick: () => void,
      dividerBefore?: boolean
    }>
  }>,
  menuBarBackgroundColor?: string,
  menuListBackgroundColor?: string
})
```

---

### New Components

#### `PageShell.jsx`

Consistent page wrapper for all 51 sub-pages. Evolves `PageBody.jsx`.

**Props:**
```js
PageShell({
  title: string,
  subtitle?: string,
  breadcrumbs?: Array<{ label: string, to?: string }>,
  children: ReactNode,
  maxWidth?: "xs" | "sm" | "md" | "lg" | "xl"   // default "lg"
})
```

**Rendering:**
```
Container maxWidth={maxWidth}
  Box pt={6} pb={8}
    [Breadcrumbs if provided — MUI Breadcrumbs with router Links]
    SectionHeading title={title} subtitle={subtitle}
    Box mt={4}
      {children}
```

---

#### `SectionHeading.jsx`

Consistent section and page title treatment.

**Props:**
```js
SectionHeading({
  title: string,
  subtitle?: string,
  align?: "left" | "center" | "right",   // default "left"
  divider?: boolean                        // default false; adds <Divider> below
})
```

**Rendering:**
```
Box mb={3}
  Typography variant="h4" fontWeight={600} color="text.primary" textAlign={align}
    {title}
  [if subtitle]
    Typography variant="subtitle1" color="text.secondary" textAlign={align} mt={1}
      {subtitle}
  [if divider]
    Divider mt={2}
```

---

#### `ResearchCard.jsx`

Displays one research pillar, project, or area.

**Props:**
```js
ResearchCard({
  title: string,
  description: string,
  image?: string,          // src URL
  imageAlt?: string,
  onClick?: () => void,
  elevation?: number       // default 2
})
```

**Rendering:**
```
Card elevation={elevation} sx={{ cursor: onClick ? "pointer" : "default" }}
  [if image]
    CardMedia component="img" height="180" image={image} alt={imageAlt || title}
  CardContent
    Typography variant="h6" fontWeight={600} gutterBottom
      {title}
    Typography variant="body2" color="text.secondary"
      [description — clamped to 3 lines via CSS line-clamp]
  [if onClick]
    CardActions
      Button size="small" onClick={onClick} → "Learn more →"
```

---

#### `ResearcherCard.jsx`

Profile card for researchers, collaborators, and scholars.

**Props:**
```js
ResearcherCard({
  name: string,
  role: string,
  affiliation: string,
  photo?: string,
  bio?: string,
  orcid?: string,
  email?: string,
  category?: string        // used for display label (not filtering)
})
```

**Rendering:**
```
Card elevation={2}
  CardContent
    Box display="flex" gap={2} alignItems="flex-start"
      [if photo]
        Avatar src={photo} alt={name} sx={{ width: 72, height: 72 }}
      [else]
        Avatar sx={{ width: 72, height: 72, bgcolor: "primary.main" }}
          [initials from name]
      Box flex={1}
        Typography variant="h6" fontWeight={600}  → {name}
        Typography variant="body2" color="text.secondary"  → {role}
        Typography variant="body2" color="text.secondary"  → {affiliation}
    [if bio]
      Typography variant="body2" mt={2} → {bio}
    Box mt={1} display="flex" gap={1} flexWrap="wrap"
      [if orcid]
        Link href={`https://orcid.org/${orcid}`} target="_blank" rel="noopener"
          Chip label={`ORCID: ${orcid}`} size="small" icon={<OpenInNewIcon/>}
      [if email]
        Link href={`mailto:${email}`}
          Chip label={email} size="small" icon={<EmailIcon/>}
```

When `photo` is absent, the `Avatar` renders the researcher's initials (first letter of first and last name) on a teal background.

---

#### `CtaButton.jsx`

Styled MUI `Button` that navigates to a router path.

**Props:**
```js
CtaButton({
  label: string,
  to: string,              // router path
  variant?: "contained" | "outlined",   // default "contained"
  size?: "small" | "medium" | "large",  // default "medium"
  color?: string           // default "primary"
})
```

**Implementation:** Uses `useNavigate` from `react-router-dom`; on click calls `navigate(to)`.

---

#### `EvidenceMaturityLabel.jsx`

Small badge showing evidence maturity for technology claims. Scale 1–8: 1 (concept) → 8 (deployed).

**Props:**
```js
EvidenceMaturityLabel({
  level: number,            // 1–8
  label?: string            // optional descriptive override
})
```

**Colour map:**
- 1–2: grey (concept/early research)
- 3–4: blue (pre-clinical research)
- 5–6: amber (prototype/validation)
- 7–8: green (clinical/deployed)

**Rendering:** MUI `Chip` with `size="small"`, appropriate `color` or `sx` background, label `"Maturity: {level}/8 — {defaultLabel}"`.

---

#### `PublicationCard.jsx`

Compact citation-style card.

**Props:**
```js
PublicationCard({
  title: string,
  authors: string,          // formatted citation string, e.g. "Chandra A., Raghavan R., ..."
  year: number,
  journal?: string,
  doi?: string,
  type: "journal-article" | "review" | "book" | "patent" | "report",
  abstract?: string
})
```

**Rendering:**
```
Paper variant="outlined" sx={{ p: 2, mb: 2 }}
  Chip label={type} size="small" color="primary" sx={{ mb: 1 }}
  Typography variant="subtitle1" fontWeight={600} → {title}
  Typography variant="body2" color="text.secondary" → {authors} · {year}
  [if journal]
    Typography variant="body2" color="text.secondary" fontStyle="italic" → {journal}
  [if abstract]
    Typography variant="body2" mt={1} → [collapsed/expandable abstract]
  [if doi]
    Link href={`https://doi.org/${doi}`} target="_blank" rel="noopener" sx={{ mt: 1 }}
      "View Publication →"
```

---

#### `NewsCard.jsx`

Dated card for news items and events.

**Props:**
```js
NewsCard({
  title: string,
  date: string,             // ISO date string "YYYY-MM-DD"
  summary: string,
  type: "news" | "event" | "workshop" | "announcement",
  image?: string
})
```

**Rendering:**
```
Card elevation={2}
  [if image]
    CardMedia component="img" height="160" image={image} alt={title}
  CardContent
    Box display="flex" justifyContent="space-between" alignItems="center" mb={1}
      Chip label={type} size="small"
      Typography variant="caption" color="text.secondary" → {formatted date}
    Typography variant="h6" fontWeight={600} → {title}
    Typography variant="body2" color="text.secondary" → {summary}
```

---

## Data Models

### `src/data/header.js`

Restructured to remove the `export default name = ...` syntax error and all duplicate-key bugs. Each section is an independent object.

```js
const navigationSections = [
  {
    id: "home",
    label: "Home",
    path: "/",
    items: []
  },
  {
    id: "about",
    label: "About",
    path: "/about",
    items: [
      { id: "about-ssasr",              label: "About SSASR",              path: "/about/about-ssasr",              component: "AboutSSASRAbout" },
      { id: "vision-and-mission",        label: "Vision & Mission",         path: "/about/vision-and-mission",        component: "AboutSSASRVisionAndMission" },
      { id: "history",                   label: "History",                  path: "/about/history",                   component: "AboutSSASRHistory" },
      { id: "governance",                label: "Governance",               path: "/about/governance",                component: "AboutSSASRGovernance" },
      { id: "scientific-advisory",       label: "Scientific Advisory",      path: "/about/scientific-advisory",       component: "AboutSSASRScientificAdvisory" },
      { id: "institutional-partners",    label: "Institutional Partners",   path: "/about/institutional-partners",    component: "AboutSSASRInstitutionalPartners" }
    ]
  },
  {
    id: "research",
    label: "Research",
    path: "/research",
    items: [
      { id: "research-areas",            label: "Research Areas",           path: "/research/research-areas",         component: "ResearchAreas" },
      { id: "research-projects",         label: "Research Projects",        path: "/research/research-projects",      component: "ResearchProjects" },
      { id: "translational-research",    label: "Translational Research",   path: "/research/translational-research", component: "ResearchTranslationalResearch" },
      { id: "featured-research",         label: "Featured Research",        path: "/research/featured-research",      component: "FeaturedResearch" }
    ]
  },
  {
    id: "technology",
    label: "Technology",
    path: "/technology",
    items: [
      { id: "upe",               label: "UPE",              path: "/technology/upe",              component: "TechnologyUPE" },
      { id: "biophotonics",      label: "Biophotonics",     path: "/technology/biophotonics",     component: "TechnologyBiophotonics" },
      { id: "imaging",           label: "Imaging",          path: "/technology/imaging",          component: "TechnologyImaging" },
      { id: "spectroscopy",      label: "Spectroscopy",     path: "/technology/spectroscopy",     component: "TechnologySpectroscopy" },
      { id: "ai-computational",  label: "AI/Computational", path: "/technology/ai-computational", component: "TechnologyAIComputational" }
    ]
  },
  {
    id: "facilities",
    label: "Facilities",
    path: "/facilities",
    items: [
      { id: "upe-facility",       label: "UPE Facility",       path: "/facilities/upe-facility",       component: "FacilityUPE" },
      { id: "imaging-facility",   label: "Imaging",            path: "/facilities/imaging",             component: "FacilitiesImaging" },
      { id: "spectroscopy-facility", label: "Spectroscopy",   path: "/facilities/spectroscopy",        component: "FacilitiesSpectroscopy" },
      { id: "molecular-biology",  label: "Molecular Biology",  path: "/facilities/molecular-biology",   component: "FacilitiesMolecularBiology" },
      { id: "computational",      label: "Computational",      path: "/facilities/computational",       component: "FacilitiesComputational" }
    ]
  },
  {
    id: "researchers",
    label: "Researchers",
    path: "/researchers",
    items: [
      { id: "scientists",                label: "Scientists",               path: "/researchers/scientists",               component: "ResearchersScientists" },
      { id: "principal-investigators",   label: "Principal Investigators",  path: "/researchers/principal-investigators",  component: "ResearchersPrincipalInvestigators" },
      { id: "research-scholars",         label: "Research Scholars",        path: "/researchers/research-scholars",        component: "ResearchersResearchScholars" }
    ]
  },
  {
    id: "publications",
    label: "Publications",
    path: "/publications",
    items: [
      { id: "journal-articles", label: "Journal Articles", path: "/publications/journal-articles", component: "PublicationsJournalArticles" },
      { id: "reviews",          label: "Reviews",          path: "/publications/reviews",          component: "PublicationsReviews" },
      { id: "books",            label: "Books",            path: "/publications/books",            component: "PublicationsBooks" },
      { id: "patents",          label: "Patents",          path: "/publications/patents",          component: "PublicationsPatents" },
      { id: "reports",          label: "Reports",          path: "/publications/reports",          component: "PublicationsReports" }
    ]
  },
  {
    id: "translation",
    label: "Translation",
    path: "/translation",
    items: [
      { id: "technology-pipeline",    label: "Technology Pipeline",    path: "/translation/technology-pipeline",    component: "TranslationTechnologyPipeline" },
      { id: "prototypes",             label: "Prototypes",             path: "/translation/prototypes",             component: "TranslationPrototypes" },
      { id: "validation",             label: "Validation",             path: "/translation/validation",             component: "TranslationValidation" },
      { id: "industry-opportunities", label: "Industry Opportunities", path: "/translation/industry-opportunities", component: "TranslationIndustryOpportunities" }
    ]
  },
  {
    id: "collaborate",
    label: "Collaborate",
    path: "/collaborate",
    items: [
      { id: "academic",    label: "Academic",    path: "/collaborate/academic",    component: "CollaborateAcademic" },
      { id: "industry",    label: "Industry",    path: "/collaborate/industry",    component: "CollaborateIndustry" },
      { id: "clinical",    label: "Clinical",    path: "/collaborate/clinical",    component: "CollaborateClinical" },
      { id: "agricultural",label: "Agricultural",path: "/collaborate/agricultural",component: "CollaborateAgricultural" },
      { id: "technology-collab", label: "Technology", path: "/collaborate/technology", component: "CollaborateTechnology" }
    ]
  },
  {
    id: "fund-research",
    label: "Fund Research",
    path: "/fund-research",
    items: [
      { id: "funding-opportunities",  label: "Funding Opportunities",  path: "/fund-research/funding-opportunities",  component: "FundResearchFundingOpportunities" },
      { id: "equipment",              label: "Equipment",              path: "/fund-research/equipment",              component: "FundResearchEquipment" },
      { id: "sponsor-a-researcher",   label: "Sponsor a Researcher",   path: "/fund-research/sponsor-a-researcher",   component: "FundResearchSponsorAResearcher" },
      { id: "csr",                    label: "CSR",                    path: "/fund-research/csr",                    component: "FundResearchCSR" },
      { id: "philanthropy",           label: "Philanthropy",           path: "/fund-research/philanthropy",           component: "FundResearchPhilanthropy" }
    ]
  },
  {
    id: "news-and-events",
    label: "News & Events",
    path: "/news-and-events",
    items: [
      { id: "news",          label: "News",          path: "/news-and-events/news",          component: "NewsAndEventsNews" },
      { id: "events",        label: "Events",        path: "/news-and-events/events",        component: "NewsAndEventsEvents" },
      { id: "workshops",     label: "Workshops",     path: "/news-and-events/workshops",     component: "NewsAndEventsWorkshops" },
      { id: "announcements", label: "Announcements", path: "/news-and-events/announcements", component: "NewsAndEventsAnnouncements" }
    ]
  },
  {
    id: "impact",
    label: "Impact",
    path: "/impact",
    items: [
      { id: "research-impact", label: "Research Impact", path: "/impact/research-impact", component: "ImpactResearchImpact" },
      { id: "annual-reports",  label: "Annual Reports",  path: "/impact/annual-reports",  component: "ImpactAnnualReports" },
      { id: "funding-reports", label: "Funding Reports", path: "/impact/funding-reports", component: "ImpactFundingReports" }
    ]
  },
  {
    id: "contact",
    label: "Contact",
    path: "/contact",
    items: [
      { id: "general-contact",         label: "General Contact",         path: "/contact/general-contact",         component: "ContactGeneralContact" },
      { id: "research-collaboration",  label: "Research Collaboration",  path: "/contact/research-collaboration",  component: "ContactResearchCollaboration" },
      { id: "funding-inquiry",         label: "Funding Inquiry",         path: "/contact/funding-inquiry",         component: "ContactFundingInquiry" }
    ]
  }
];

export default navigationSections;
```

---

### `src/data/researchers.js`

```js
// Schema for each researcher object:
// {
//   id: string,
//   name: string,
//   role: string,
//   affiliation: string,
//   category: "ssasr-leadership" | "ssasr-scientific-team" | "academic-collaborator"
//           | "research-scholar" | "international-collaborator",
//   bio: string,
//   photo?: string,          // path under public/ssasr-images/
//   orcid?: string,          // ORCID identifier only, no URL prefix
//   email?: string,
//   verificationNote?: string  // used where data needs SSASR confirmation before publish
// }

const researchers = [
  {
    id: "gvp-rao",
    name: "Prof. G. V. Prabhakara Rao",
    role: "Chairman",
    affiliation: "Sai Society for Advanced Scientific Research (SSASR)",
    category: "ssasr-leadership",
    bio: "Background in computer science, distributed computing (Hadoop scheduling), and speech/signal processing (IIT Madras PhD). Led the 2026 Palacký University Olomouc collaboration.",
    photo: "/ssasr-images/IMAGES/WhatsApp Image 2026-08-27 at 7.59.28 PM.jpeg"
  },
  {
    id: "hr-naidu",
    name: "Prof. D. Hanumanth Rao Naidu",
    role: "Secretary & Research Scientist",
    affiliation: "SSASR; Registrar (Admin) and Professor, SSSUHE",
    category: "ssasr-leadership",
    bio: "PhD in Computer Science (speech enhancement). Principal Investigator for the Thought-to-Speech biophotonics communication system project. Doctoral research guide in biophotonics.",
  },
  {
    id: "prabhakar-gouripeddi",
    name: "Dr. Prabhakar Gouripeddi",
    role: "Research Scientist",
    affiliation: "Sai Society for Advanced Scientific Research (SSASR)",
    category: "ssasr-scientific-team",
    bio: "Background: IIT Madras. Specialisation in biophotonics, UPE, plant stress physiology, and experimental biophysics. Co-author of the 2025 UPE/Arabidopsis publication.",
  },
  {
    id: "anil-chandra",
    name: "Anil Chandra G. V.",
    role: "Doctoral Research Scholar",
    affiliation: "Sai Society for Advanced Scientific Research (SSASR)",
    category: "ssasr-scientific-team",
    bio: "Research focus: UPE, biophotonics, plant stress, photon detection, spectral analysis, and optical imaging. Lead/co-author on the 2025 UPE publication. Conducted research visit to Palacký University Olomouc (June–August 2026).",
    photo: "/ssasr-images/IMAGES/Image 2026-06-29 at 11.54.54 PM.jpeg"
  },
  {
    id: "ramya-raghavan",
    name: "Dr. Ramya Raghavan",
    role: "Assistant Professor, Life Sciences",
    affiliation: "Sri Sathya Sai University for Human Excellence (SSSUHE)",
    category: "academic-collaborator",
    bio: "Research interests: epigenetics, DOHaD, transcriptomics, neural marker expression, cancer exposomics, and nanoparticle-based therapies. Co-author on the 2025 UPE publication.",
    orcid: "0000-0002-9953-543X",
    email: "ramya.r@sssuhe.ac.in"
  },
  {
    id: "sai-yashas",
    name: "Sai Yashas N. V.",
    role: "PhD Scholar (PHDLSE2503)",
    affiliation: "Sri Sathya Sai University for Human Excellence (SSSUHE)",
    category: "research-scholar",
    bio: "Research focus: biophotonics, UPE, and biomedical research under the supervision of Prof. D. Hanumanth Rao Naidu.",
  },
  {
    id: "nagashri",
    name: "Nagashri Nanjundeshwara",
    role: "Research Scholar, Life Sciences",
    affiliation: "Sri Sathya Sai University for Human Excellence (SSSUHE), Kalaburagi",
    category: "research-scholar",
    bio: "Research interests: biophotonics, plant stress physiology, regenerative medicine, and congenital heart disease.",
    orcid: "0009-0005-3761-8335",
    verificationNote: "ORCID 0009-0005-3761-8335 is also listed for Archana Lakshmaiah. Confirm the correct ORCID for each researcher with SSASR before publication."
  },
  {
    id: "archana-lakshmaiah",
    name: "Archana Lakshmaiah",
    role: "Researcher",
    affiliation: "Sri Sathya Sai University for Human Excellence (SSSUHE)",
    category: "research-scholar",
    bio: "Research interests: plant physiology, biotechnology, molecular biology, UPE, and AI applications in oncology.",
    orcid: "0009-0005-3761-8335",
    verificationNote: "ORCID 0009-0005-3761-8335 is also listed for Nagashri Nanjundeshwara. Confirm the correct ORCID for each researcher with SSASR before publication."
  },
  {
    id: "ankush-prasad",
    name: "Prof. Ankush Prasad",
    role: "Associate Professor, Department of Biophysics",
    affiliation: "Palacký University Olomouc, Czech Republic",
    category: "international-collaborator",
    bio: "14+ years of biophotonics research; 52+ publications. PhD advisor for SSSUHE scholars. Helped establish the SSASR Biophoton Research Facility in 2014. Research focus: oxidative signalling, biosensing, skin biology, inflammation, diagnostic imaging.",
    photo: "/ssasr-images/IMAGES/3.png",
    verificationNote: "Identification based on printed profile card IMAGES/3.png. Confirm before publication."
  },
  {
    id: "pavel-pospisil",
    name: "Prof. Pavel Pospíšil",
    role: "Professor, Department of Biophysics",
    affiliation: "Palacký University Olomouc, Czech Republic",
    category: "international-collaborator",
    bio: "Research on ROS, oxidative stress, and free radical biology in photosystem II and cellular systems. Publications in biophysics, photobiology, and molecular biology.",
    photo: "/ssasr-images/IMAGES/2.png",
    verificationNote: "Identification based on printed profile card IMAGES/2.png and facial match from Dr Pavel_GVP sir 30.3.26.jpeg. Confirm before publication."
  },
  {
    id: "roeland-van-wijk",
    name: "Roeland van Wijk",
    role: "Researcher",
    affiliation: "Meluna Research, Netherlands",
    category: "international-collaborator",
    bio: "Long-standing UPE and biophoton research expert. The SSASR team visited his laboratory to learn facility setup. Acknowledged in the 2025 Arabidopsis publication.",
  }
];

export default researchers;
```

---

### `src/data/publications.js`

```js
// Schema for each publication:
// {
//   id: string,
//   type: "journal-article" | "review" | "book" | "patent" | "report",
//   title: string,
//   authors: string,       // formatted author string
//   year: number,
//   journal?: string,
//   volume?: string,
//   issue?: string,
//   pages?: string,
//   doi?: string,
//   abstract?: string
// }

const publications = [
  {
    id: "chandra-2025-arabidopsis",
    type: "journal-article",
    title: "Ultra-weak photon emission as a physiological indicator of stress: A study of mechanical injury response in Arabidopsis using bandpass filters",
    authors: "Chandra, A., Raghavan, R., Gouripeddi, P., & Prasad, A.",
    year: 2025,
    journal: "Theoretical and Experimental Plant Physiology",
    volume: "37",
    issue: "1",
    pages: "45",
    doi: "10.1007/s40626-025-00391-2",
    abstract: "This study investigated the spectral ultra-weak photon emission (UPE) response following mechanical injury in Arabidopsis thaliana using PMT-based photon detection and bandpass optical filters at the SSASR Biophoton Research Lab."
  },
  {
    id: "hr-naidu-tts-patent",
    type: "patent",
    title: "Thought-to-Speech Communication System Using Ultra-Weak Photon Emission",
    authors: "Naidu, D. H. R.",
    year: 2023,
    abstract: "A system for enabling communication for locked-in patients by detecting and interpreting ultra-weak photon emission from the human brain. Filed and granted as a US patent. PI: Prof. D. Hanumanth Rao Naidu.",
    verificationNote: "Patent number and exact filing year require confirmation from SSASR before publication."
  }
];

export default publications;
```

---

### `src/data/facilities.js`

```js
// Schema:
// {
//   id: string,
//   name: string,
//   description: string,
//   equipment: string[],
//   operationalSince?: string,   // human-readable, e.g. "January 2018"
//   images: Array<{ src: string, alt: string, identificationNote?: string, copyrightCleared?: boolean }>
// }

const facilities = [
  {
    id: "bpe-lab",
    name: "BPE (Biophoton Electrophysiology) Lab — UPE Facility",
    description: "SSASR's flagship research facility for Ultra-Weak Photon Emission detection and measurement. Custom-built on a fraction of commercial cost — originally quoted at 100,000 Euros, built for ₹30,000.",
    equipment: [
      "52mm Photomultiplier Tubes (PMTs) for single-photon detection",
      "Custom-built dark boxes (temperature control to -23.5°C for thermal-noise elimination)",
      "Cryogenic full-frame CCD cameras for 2D in-vivo biophoton imaging",
      "Polyhouse facility for standardised cultivation of experimental plant models (Arabidopsis thaliana)"
    ],
    operationalSince: "January 2018",
    images: [
      {
        src: "/ssasr-images/IMAGES/Dr Pavel_GVP sir 30.3.26.jpeg",
        alt: "Prof. G. V. Prabhakara Rao and Prof. Pavel Pospíšil beside the SSASR Dark Chamber in the BPE Lab, Muddenahalli. 30 March 2026.",
        copyrightCleared: true
      },
      {
        src: "/ssasr-images/IMAGES/WhatsApp Image 2025-02-15 at 17.14.44_fed860de.jpg",
        alt: "SSASR BPE Lab dark room interior showing the Dark Chamber instrument with researchers, February 2025.",
        identificationNote: "Three individuals visible. Confirm identities with SSASR before adding name captions.",
        copyrightCleared: true
      }
    ]
  },
  {
    id: "imaging-facility",
    name: "Imaging Facility",
    description: "Advanced optical and scientific imaging capabilities, including access to the Oxford Instruments Andor BC43 sCMOS camera system used in collaboration with Palacký University Olomouc.",
    equipment: [
      "Oxford Instruments Andor BC43 sCMOS camera system (documented during 2026 Palacký collaboration)",
      "Cryogenic full-frame CCD cameras (BPE Lab)"
    ],
    images: [
      {
        src: "/ssasr-images/IMAGES/Image 2026-08-27 at 9.46.25 PM.jpeg",
        alt: "Researcher operating the Oxford Instruments Andor BC43 sCMOS camera system at Palacký University, August 2026.",
        identificationNote: "Researcher identified as likely Anil Chandra G. V. Confirm with SSASR before publication.",
        copyrightCleared: true
      }
    ]
  },
  {
    id: "spectroscopy-facility",
    name: "Spectroscopy Facility",
    description: "Spectral analysis capabilities for characterising wavelength-dependent ultra-weak photon emission using optical bandpass filters.",
    equipment: [
      "Optical bandpass filters for spectral UPE characterisation",
      "PMT-based detection system (shared with BPE Lab)"
    ],
    images: []
  },
  {
    id: "molecular-biology-facility",
    name: "Molecular Biology Facility",
    description: "Wet laboratory facilities supporting the molecular and biological validation of UPE findings.",
    equipment: [
      "Merci Class II biosafety cabinet",
      "Olympus CKX53 inverted microscope",
      "Standard cell culture and molecular biology equipment"
    ],
    images: []
  },
  {
    id: "computational-facility",
    name: "Computational Facility",
    description: "Computational resources supporting AI-assisted analysis of spectral UPE data, signal processing, and bioinformatics.",
    equipment: [
      "Computing workstations for signal processing and ML model development"
    ],
    images: []
  }
];

export default facilities;
```

---

### `src/data/news.js`

```js
// Schema:
// {
//   id: string,
//   type: "news" | "event" | "workshop" | "announcement",
//   title: string,
//   date: string,       // ISO "YYYY-MM-DD"
//   summary: string,
//   image?: { src: string, alt: string, copyrightCleared?: boolean }
// }

const news = [
  {
    id: "palacky-mou-2026",
    type: "announcement",
    title: "SSASR and SSSUHE Sign MOU with Palacký University Olomouc",
    date: "2026-03-30",
    summary: "SSASR and Sri Sathya Sai University for Human Excellence (SSSUHE) formalised a strategic research collaboration with Palacký University Olomouc, Czech Republic through a Memorandum of Understanding and Letters of Intent signed in March 2026. The partnership enables joint PhD supervision, research visits, and collaborative publications.",
    image: {
      src: "/ssasr-images/IMAGES/Z6R_5547 7_R.jpg",
      alt: "MOU signing ceremony between SSSUHE/SSASR and Palacký University Olomouc, March 2026. Three individuals holding MOU documents.",
      identificationNote: "Centre figure identified as likely Sri Madhusudan Sai; right as Prof. Pavel Pospíšil. Confirm before publication.",
      copyrightCleared: true
    }
  },
  {
    id: "palacky-seminar-2026",
    type: "event",
    title: "International Seminar: Ultraweak Photon Emission Biomedical Applications",
    date: "2026-03-30",
    summary: "SSASR and SSSUHE hosted Prof. Pavel Pospíšil and Prof. Ankush Prasad (Palacký University Olomouc, Czech Republic) for a seminar on Ultraweak Photon Emission Biomedical Applications at SMSIMSR, Muddenahalli. A hybrid session was also held for the SSSUHE community.",
    image: {
      src: "/ssasr-images/IMAGES/SSASR Seminar.png",
      alt: "Seminar poster for Ultraweak Photon Emission Biomedical Applications, 30 March 2026, SMSIMSR Muddenahalli.",
      copyrightCleared: true
    }
  },
  {
    id: "arabidopsis-publication-2025",
    type: "announcement",
    title: "SSASR Research Published in Theoretical and Experimental Plant Physiology",
    date: "2025-01-01",
    summary: "SSASR researchers published peer-reviewed findings on ultra-weak photon emission as a physiological indicator of mechanical stress in Arabidopsis thaliana, using PMT-based detection and bandpass optical filters. Published in Theoretical and Experimental Plant Physiology (2025), Vol. 37(1):45. DOI: 10.1007/s40626-025-00391-2.",
    image: {
      src: "/ssasr-images/graphical abstract.png",
      alt: "Graphical abstract from the 2025 SSASR Arabidopsis UPE study published in Theoretical and Experimental Plant Physiology.",
      copyrightCleared: true
    }
  },
  {
    id: "upe-webinar-2024",
    type: "event",
    title: "International Webinar: Biophoton Emissions Research & its Applications",
    date: "2024-01-08",
    summary: "SSASR hosted an international webinar on biophoton emissions research featuring Dr. Ankush Prasad of Palacký University Olomouc as the principal speaker. 40 participants attended.",
  }
];

export default news;
```

---

### `src/data/researchAreas.js`

```js
// Schema:
// {
//   id: string,
//   title: string,
//   description: string,
//   image?: { src: string, alt: string, copyrightCleared?: boolean }
// }

const researchAreas = [
  {
    id: "biophotonics",
    title: "Biophotonics",
    description: "Investigation of light–biology interactions using PMT-based photon detection, cryogenic CCD cameras, and bandpass optical filters to characterise spontaneous photon emission from living organisms.",
    image: {
      src: "/ssasr-images/IMAGES/Dr Pavel_GVP sir 30.3.26.jpeg",
      alt: "SSASR BPE Lab dark chamber used for biophotonics research.",
      copyrightCleared: true
    }
  },
  {
    id: "upe",
    title: "Ultra-Weak Photon Emission (UPE)",
    description: "Ultra-weak photon emission — spontaneous light emission from living systems driven by oxidative metabolism and reactive oxygen species (ROS) — as a non-invasive optical indicator of cellular metabolism, oxidative stress, and physiological state.",
    image: {
      src: "/ssasr-images/2603/5 leaf.jpg",
      alt: "False-colour UPE imaging of a leaf before and after mechanical injury, showing dramatically elevated photon emission at wound sites.",
      copyrightCleared: true
    }
  },
  {
    id: "plant-science",
    title: "Plant Science",
    description: "UPE-based investigation of mechanical stress responses in Arabidopsis thaliana. The 2025 publication in Theoretical and Experimental Plant Physiology demonstrates spectral UPE characterisation following leaf wounding.",
  },
  {
    id: "biomedical-research",
    title: "Biomedical Research",
    description: "Exploration of human biophotonics and the Thought-to-Speech UPE communication system for locked-in patients — a research track that produced a US patent under PI Prof. D. Hanumanth Rao Naidu.",
  },
  {
    id: "computational-science",
    title: "Computational Science",
    description: "AI and machine learning approaches for spectral UPE classification, temporal signal analysis, and digital plant phenotyping. Builds on the signal processing expertise of the SSASR leadership.",
  },
  {
    id: "technology-development",
    title: "Technology Development",
    description: "Prototype development for UPE detection instruments, spectral analysis platforms, and non-invasive optical diagnostic tools for agricultural and biomedical applications.",
  }
];

export default researchAreas;
```

---

### `src/data/homeContent.js`

```js
const homeContent = {
  heroHeadline: "Science. Measurement. Innovation. Translation.",
  heroSubheadline: "Sai Society for Advanced Scientific Research (SSASR)",
  heroSupportingCopy: "An interdisciplinary research organization developing advanced scientific technologies at the intersection of biophysics, photonics, life sciences and computational science.",
  primaryCta: {
    label: "EXPLORE OUR RESEARCH",
    to: "/research/research-areas"
  },
  secondaryCtaList: [
    { label: "FUND RESEARCH",           to: "/fund-research/funding-opportunities" },
    { label: "COLLABORATE WITH SSASR",  to: "/collaborate/academic" }
  ],
  technologyPipelineSteps: [
    "Discovery",
    "Technology Development",
    "Biological Validation",
    "Algorithm Development",
    "Prototype",
    "Independent Validation",
    "Pilot Application",
    "Translation"
  ],
  fundingPanelHeading: "Support the Next Generation of Scientific Research",
  fundingPanelCopy: "SSASR's research advances biophotonics from fundamental discovery to real-world application. Your contribution directly enables instrument development, research scholarships, and translational programmes.",
  fundingTiers: [
    { range: "₹1–5 lakh",    description: "Student research, consumables" },
    { range: "₹5–10 lakh",   description: "Equipment, researcher development" },
    { range: "₹10–25 lakh",  description: "Advanced instrumentation, defined research programmes" },
    { range: "₹25–50 lakh",  description: "Technology development programmes" },
    { range: "₹50 lakh+",    description: "Major research infrastructure, translational programmes" }
  ],
  fundingTiersNote: "Amounts above are illustrative. Contact SSASR to discuss actual funding requirements before making a commitment.",
  heroCarouselImages: [
    {
      src: "/ssasr-images/IMAGES/Dr Pavel_GVP sir 30.3.26.jpeg",
      alt: "SSASR BPE Lab dark chamber — Prof. G. V. Prabhakara Rao and Prof. Pavel Pospíšil, March 2026",
      copyrightCleared: true
    },
    {
      src: "/ssasr-images/IMAGES/WhatsApp Image 2026-08-27.jpeg",
      alt: "SSASR research team at the Muddenahalli office, August 2026",
      copyrightCleared: true
    },
    {
      src: "/ssasr-images/IMAGES/Image 2026-06-29 at 9.55.28 PM.jpeg",
      alt: "SSASR researcher conducting UPE plant stress experiments in the green-lit laboratory at Palacký University, June 2026",
      copyrightCleared: true
    },
    {
      src: "/ssasr-images/2603/ChatGPT Image Mar 26, 2026, 09_04_03 AM.png",
      alt: "Composite illustration of SSASR research themes: CCD imaging, AI signal analysis, human biophotonics, plant stress UPE, and quantum biology",
      copyrightCleared: true
    }
  ]
};

export default homeContent;
```

---

## Routing Table

The complete route tree as implemented in `App.jsx`. All routes are nested under the `BrowserRouter` in `main.jsx`.

| URL Path | Page Component File | Notes |
|---|---|---|
| `/` | `HomePage.jsx` | NEW — landing page |
| `/about` | redirects to `/about/about-ssasr` | index route |
| `/about/about-ssasr` | `AboutSSASRAbout.jsx` | |
| `/about/vision-and-mission` | `AboutSSASRVisionAndMission.jsx` | |
| `/about/history` | `AboutSSASRHistory.jsx` | |
| `/about/governance` | `AboutSSASRGovernance.jsx` | |
| `/about/scientific-advisory` | `AboutSSASRScientificAdvisory.jsx` | |
| `/about/institutional-partners` | `AboutSSASRInstitutionalPartners.jsx` | |
| `/research` | redirects to `/research/research-areas` | index route |
| `/research/research-areas` | `ResearchAreas.jsx` | |
| `/research/research-projects` | `ResearchProjects.jsx` | |
| `/research/translational-research` | `ResearchTranslationalResearch.jsx` | |
| `/research/featured-research` | `FeaturedResearch.jsx` | |
| `/technology` | redirects to `/technology/upe` | index route |
| `/technology/upe` | `TechnologyUPE.jsx` | |
| `/technology/biophotonics` | `TechnologyBiophotonics.jsx` | |
| `/technology/imaging` | `TechnologyImaging.jsx` | |
| `/technology/spectroscopy` | `TechnologySpectroscopy.jsx` | |
| `/technology/ai-computational` | `TechnologyAIComputational.jsx` | |
| `/facilities` | redirects to `/facilities/upe-facility` | index route |
| `/facilities/upe-facility` | `FacilityUPE.jsx` | |
| `/facilities/imaging` | `FacilitiesImaging.jsx` | |
| `/facilities/spectroscopy` | `FacilitiesSpectroscopy.jsx` | |
| `/facilities/molecular-biology` | `FacilitiesMolecularBiology.jsx` | |
| `/facilities/computational` | `FacilitiesComputational.jsx` | |
| `/researchers` | redirects to `/researchers/scientists` | index route |
| `/researchers/scientists` | `ResearchersScientists.jsx` | |
| `/researchers/principal-investigators` | `ResearchersPrincipalInvestigators.jsx` | |
| `/researchers/research-scholars` | `ResearchersResearchScholars.jsx` | |
| `/publications` | redirects to `/publications/journal-articles` | index route |
| `/publications/journal-articles` | `PublicationsJournalArticles.jsx` | |
| `/publications/reviews` | `PublicationsReviews.jsx` | |
| `/publications/books` | `PublicationsBooks.jsx` | |
| `/publications/patents` | `PublicationsPatents.jsx` | |
| `/publications/reports` | `PublicationsReports.jsx` | |
| `/translation` | redirects to `/translation/technology-pipeline` | index route |
| `/translation/technology-pipeline` | `TranslationTechnologyPipeline.jsx` | |
| `/translation/prototypes` | `TranslationPrototypes.jsx` | |
| `/translation/validation` | `TranslationValidation.jsx` | |
| `/translation/industry-opportunities` | `TranslationIndustryOpportunities.jsx` | |
| `/collaborate` | redirects to `/collaborate/academic` | index route |
| `/collaborate/academic` | `CollaborateAcademic.jsx` | |
| `/collaborate/industry` | `CollaborateIndustry.jsx` | |
| `/collaborate/clinical` | `CollaborateClinical.jsx` | |
| `/collaborate/agricultural` | `CollaborateAgricultural.jsx` | |
| `/collaborate/technology` | `CollaborateTechnology.jsx` | |
| `/fund-research` | redirects to `/fund-research/funding-opportunities` | index route |
| `/fund-research/funding-opportunities` | `FundResearchFundingOpportunities.jsx` | |
| `/fund-research/equipment` | `FundResearchEquipment.jsx` | |
| `/fund-research/sponsor-a-researcher` | `FundResearchSponsorAResearcher.jsx` | |
| `/fund-research/csr` | `FundResearchCSR.jsx` | |
| `/fund-research/philanthropy` | `FundResearchPhilanthropy.jsx` | |
| `/news-and-events` | redirects to `/news-and-events/news` | index route |
| `/news-and-events/news` | `NewsAndEventsNews.jsx` | |
| `/news-and-events/events` | `NewsAndEventsEvents.jsx` | |
| `/news-and-events/workshops` | `NewsAndEventsWorkshops.jsx` | |
| `/news-and-events/announcements` | `NewsAndEventsAnnouncements.jsx` | |
| `/impact` | redirects to `/impact/research-impact` | index route |
| `/impact/research-impact` | `ImpactResearchImpact.jsx` | |
| `/impact/annual-reports` | `ImpactAnnualReports.jsx` | |
| `/impact/funding-reports` | `ImpactFundingReports.jsx` | |
| `/contact` | redirects to `/contact/general-contact` | index route |
| `/contact/general-contact` | `ContactGeneralContact.jsx` | |
| `/contact/research-collaboration` | `ContactResearchCollaboration.jsx` | |
| `/contact/funding-inquiry` | `ContactFundingInquiry.jsx` | |
| `*` | `NotFoundPage.jsx` | NEW — catch-all 404 |

**Route tree in `App.jsx`** (abbreviated — each section follows the same pattern):

```jsx
<Routes>
  <Route path="/" element={<HomePage />} />

  <Route path="/about">
    <Route index element={<Navigate to="/about/about-ssasr" replace />} />
    <Route path="about-ssasr"           element={<AboutSSASRAbout />} />
    <Route path="vision-and-mission"    element={<AboutSSASRVisionAndMission />} />
    <Route path="history"               element={<AboutSSASRHistory />} />
    <Route path="governance"            element={<AboutSSASRGovernance />} />
    <Route path="scientific-advisory"   element={<AboutSSASRScientificAdvisory />} />
    <Route path="institutional-partners" element={<AboutSSASRInstitutionalPartners />} />
  </Route>

  {/* ... other sections follow the same pattern ... */}

  <Route path="*" element={<NotFoundPage />} />
</Routes>
```

---

## Page Layer Design

### App Shell Modifications

#### `src/main.jsx`

Add `BrowserRouter` wrapping `App`:

```jsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
)
```

#### `src/App.jsx`

Key changes:
1. Add `ThemeProvider` with `ssasrTheme`
2. Import `Routes`, `Route`, `Navigate`, `useNavigate` from `react-router-dom`
3. Import `Outlet` or use inline `<Routes>` in the content area
4. Build the `menus` prop for `MenuBarWithRouter` from `navigationSections` using `useNavigate`
5. Replace `<CustomBottomNavigation>` with the full `<Routes>` tree
6. Add mobile drawer state (`drawerOpen`, `setDrawerOpen`) wired to `ApplicationTitle`'s `onMenuClick`

**Menus construction pattern:**

```js
const navigate = useNavigate();

const menus = navigationSections
  .filter(section => section.items.length > 0)
  .map(section => ({
    label: section.label,
    items: section.items.map(item => ({
      label: item.label,
      onClick: () => navigate(item.path)
    }))
  }));
```

Sections with no sub-items (Home) are handled by giving the top-level `ApplicationTitle` a "Home" link or handled as a direct `onClick` on a home button.

#### `src/theme.js`

```js
import { createTheme } from '@mui/material/styles';

const ssasrTheme = createTheme({
  palette: {
    primary: {
      main: '#006D77',          // deep teal
      light: '#4A9EA8',
      dark: '#004D56',
      contrastText: '#ffffff'
    },
    secondary: {
      main: '#E8A838',          // amber/gold
      light: '#FFCA6A',
      dark: '#B5801A',
      contrastText: '#1a1a1a'
    },
    background: {
      default: '#fafafa',
      paper: '#ffffff'
    },
    text: {
      primary: '#1a1a2e',
      secondary: '#4a5568'
    }
  },
  typography: {
    fontFamily: "'Inter', system-ui, 'Segoe UI', Roboto, sans-serif",
    h1: { fontWeight: 700, letterSpacing: '-0.02em' },
    h2: { fontWeight: 600, letterSpacing: '-0.01em' },
    h3: { fontWeight: 600 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 500 },
    h6: { fontWeight: 500 },
    button: { textTransform: 'none', fontWeight: 600 }
  },
  shape: {
    borderRadius: 8
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 8, paddingInline: 20 }
      }
    },
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 12 }
      }
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 6 }
      }
    }
  }
});

export default ssasrTheme;
```

---

### Home Page (`src/app_pages/HomePage.jsx`)

**Data imports:** `homeContent`, `researchAreas`
**Component imports:** `PageShell`, `SectionHeading`, `ResearchCard`, `CtaButton`, `EmblaCarousel`

**Layout:**
```
<main>                           ← semantic landmark, satisfies Req 19.4

  HeroSection (full-width Box, teal gradient)
    Typography h1 → heroHeadline
    Typography h4 → heroSubheadline
    Typography body1 → heroSupportingCopy
    Box (CTA row)
      CtaButton variant="contained" → primaryCta
      CtaButton variant="outlined"  → secondaryCtaList[0]
      CtaButton variant="outlined"  → secondaryCtaList[1]

  EmblaCarousel images={heroCarouselImages.map(i => i.src)} alt="SSASR research"

  Container maxWidth="lg"
    SectionHeading "Our Research" subtitle="Six core pillars of SSASR's scientific programme"
    Grid container spacing={3}
      [6× ResearchCard] sourced from researchAreas

    SectionHeading "Research-to-Translation Pipeline"
    Box (horizontal stepper / arrow chain)
      [technologyPipelineSteps mapped to chips with arrows]

    SectionHeading "Featured Research"
    [Featured publication card — 2025 Arabidopsis paper with graphical abstract image]

    SectionHeading "Facilities"
    [BPE Lab photo + description from facilities[0]]

    Box bgcolor="primary.main" (Funding panel)
      Typography h3 color="white" → fundingPanelHeading
      Typography body1 color="white" → fundingPanelCopy
      CtaButton to="/fund-research/funding-opportunities" variant="outlined" (white)

</main>
```

---

### About Section Pages

All About pages use `PageShell` with `title` and `subtitle`. Data comes from inline objects in `researchers.js`, `news.js`, and hardcoded strings in the page (the page is authorised to hold organisation-identity strings directly since they don't belong to any other data model).

| Page | Key content | Components used |
|---|---|---|
| `AboutSSASRAbout.jsx` | Full name, founding date (20 Sep 2014), registered date (25 Sep 2014), founder, address, phone, email | `PageShell`, `SectionHeading`, MUI `address` semantic element |
| `AboutSSASRVisionAndMission.jsx` | Vision statement, taglines, ecosystem table | `PageShell`, `SectionHeading` |
| `AboutSSASRHistory.jsx` | Timeline: BPE Lab (Jan 2018), webinar (Jan 2024), publication (2025), MOU (Mar 2026) | `PageShell`, `SectionHeading`, MUI `Timeline` (or simple `Box` list) |
| `AboutSSASRGovernance.jsx` | Leadership from `researchers.js` where `category === "ssasr-leadership"` | `PageShell`, `ResearcherCard` |
| `AboutSSASRScientificAdvisory.jsx` | International collaborators from `researchers.js` | `PageShell`, `ResearcherCard` |
| `AboutSSASRInstitutionalPartners.jsx` | SSSUHE, SMSIMSR, Palacký University descriptions | `PageShell`, `SectionHeading` |

---

### Research Section Pages

| Page | Key content | Components used |
|---|---|---|
| `ResearchAreas.jsx` | Grid of `ResearchCard` for all 6 research areas | `PageShell`, `SectionHeading`, `ResearchCard` |
| `ResearchProjects.jsx` | UPE/plant stress programme; Thought-to-Speech project | `PageShell`, `SectionHeading` |
| `FeaturedResearch.jsx` | 2025 Chandra et al. publication with `graphical abstract.png`, full citation, DOI link; leaf UPE image | `PageShell`, `PublicationCard`, MUI `Box` for image display |
| `ResearchTranslationalResearch.jsx` | 8-stage pipeline from `homeContent.technologyPipelineSteps`; SSASR's current pipeline position | `PageShell`, `SectionHeading` |

---

### Technology Section Pages

All Technology pages import `EvidenceMaturityLabel` and render it alongside each technology claim.

| Page | Key content | Evidence level |
|---|---|---|
| `TechnologyUPE.jsx` | UPE definition, biological origin (ROS/oxidative metabolism), applications, UPE explainer infographic | 3–4 (pre-clinical research) |
| `TechnologyBiophotonics.jsx` | PMT detection, bandpass filters, BPE Lab specs (-23.5°C, 52mm PMTs, cryogenic CCD) | 3–4 |
| `TechnologyImaging.jsx` | CCD-based 2D in-vivo biophoton imaging; Andor sCMOS collaboration | 3–4 |
| `TechnologySpectroscopy.jsx` | Spectral UPE characterisation; bandpass filter methodology | 3–4 |
| `TechnologyAIComputational.jsx` | ML for spectral classification/temporal analysis — noted as future research direction | 1–2 (concept) |

The AI/Computational page explicitly states the AI direction is a planned research track, not a deployed system.

---

### Facilities Section Pages

Each page imports the matching entry from `facilities.js`. The `FacilityUPE.jsx` page is the most detailed:

**`FacilityUPE.jsx`** (`facilities[0]`, id `bpe-lab`):
- `operationalSince` displayed as "Operational since January 2018"
- Full equipment list rendered as an MUI `List`
- Cost context: "Originally quoted at 100,000 Euros; built for ₹30,000"
- Dark Chamber photograph with caption (names confirmed as: Prof. G. V. Prabhakara Rao and Prof. Pavel Pospíšil)

All other facility pages (`FacilitiesImaging`, `FacilitiesSpectroscopy`, `FacilitiesMolecularBiology`, `FacilitiesComputational`) follow the same `PageShell` + equipment list pattern, sourced from `facilities.js`.

---

### Researchers Section Pages

**`ResearchersScientists.jsx`:** Renders `ResearcherCard` for `category === "ssasr-scientific-team"` entries (Dr. Prabhakar Gouripeddi, Anil Chandra G. V.).

**`ResearchersPrincipalInvestigators.jsx`:** Renders `ResearcherCard` for `category === "ssasr-leadership"` (Prof. G. V. Prabhakara Rao, Prof. D. Hanumanth Rao Naidu).

**`ResearchersResearchScholars.jsx`:** Renders `ResearcherCard` for `category === "research-scholar"` and `category === "academic-collaborator"` (Sai Yashas N. V., Nagashri Nanjundeshwara, Archana Lakshmaiah, Dr. Ramya Raghavan in a clearly labelled "Academic Collaborators" subsection).

International collaborators (Prof. Ankush Prasad, Prof. Pavel Pospíšil, Roeland van Wijk) are displayed on the `AboutSSASRScientificAdvisory.jsx` page.

**ORCID display:** `ResearcherCard` renders `<Link href="https://orcid.org/{orcid}">` as a `Chip` only when `orcid` is defined. It never constructs a URL from an undefined value.

**`verificationNote`:** Cards for Nagashri and Archana display a warning `Alert` noting the duplicate ORCID requires confirmation before publication. The `ResearcherCard` component accepts an optional `verificationNote` prop and renders it as an MUI `Alert severity="warning"` when present.

---

### Publications Section Pages

**`PublicationsJournalArticles.jsx`:** Renders `PublicationCard` for all entries in `publications.js` where `type === "journal-article"`. Currently one entry (2025 Arabidopsis paper).

**`PublicationsPatents.jsx`:** Renders the Thought-to-Speech US patent entry.

**`PublicationsReviews.jsx`, `PublicationsBooks.jsx`, `PublicationsReports.jsx`:** When no entries exist for the type, renders:
```jsx
<Alert severity="info">
  No publications of this type are listed yet.
</Alert>
```

---

### News and Events Section Pages

Each of the four pages (`NewsAndEventsNews`, `NewsAndEventsEvents`, `NewsAndEventsWorkshops`, `NewsAndEventsAnnouncements`) filters `news.js` by `type` and renders a grid of `NewsCard` components. `NewsAndEventsWorkshops` will show an empty-state message if no workshops exist.

`NewsAndEventsAnnouncements.jsx` will show the January 2024 UPE webinar, the March 2026 MOU announcement, and the 2025 publication announcement entries.

---

### Contact Section Pages

**`ContactGeneralContact.jsx`:**
- Contact details in an MUI `Box` with `component="address"` semantics
- Contact form with controlled inputs (name, email, subject, message)
- Client-side validation on submit: empty fields show inline `FormHelperText` errors
- On successful submit (all fields valid): show a `Snackbar` / `Alert` confirmation message
- Each `TextField` has a visible `label` prop and an `aria-describedby` pointing to the error helper text `id`

**`ContactResearchCollaboration.jsx`:** Context copy + `mailto:info@ssasr.org?subject=Research Collaboration Enquiry` link.

**`ContactFundingInquiry.jsx`:** Context copy + `mailto:info@ssasr.org?subject=Funding Inquiry` link.

---

### Fund Research Section Pages

**`FundResearchFundingOpportunities.jsx`:** Six priority programmes (from `homeContent.fundingTiers` area data) rendered as cards. Funding tiers table. Disclaimer note about amounts being illustrative.

**`FundResearchSponsorAResearcher.jsx`:** Description of researcher sponsorship model + `CtaButton` to `/contact/funding-inquiry`.

Other fund research pages (`Equipment`, `CSR`, `Philanthropy`) follow the standard `PageShell` + content pattern.

---

### Collaborate Section Pages

**`CollaborateAcademic.jsx`:** Academic partnership description, Palacký University MOU example, MOU signing photograph (`Z6R_5547 7_R.jpg`) with caption.

**`CollaborateClinical.jsx`:** Notes clinical applications are under investigation; renders `EvidenceMaturityLabel level={2}` to indicate pre-clinical stage.

All other collaborate pages use `PageShell` + text content.

---

### Remaining Pages

Translation, Impact, and remaining Collaborate/Fund pages follow the standard pattern: `PageShell` wrapping `SectionHeading` and content text sourced from their respective data files or inline as page-specific content (the pipeline stages are sourced from `homeContent.technologyPipelineSteps`).

**`NotFoundPage.jsx`** (new): Simple 404 page with `PageShell title="Page Not Found"` and a `CtaButton to="/" label="Return to Home"`.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Navigation data structural completeness

*For any* entry in the `navigationSections` array exported from `header.js`, that entry and each object in its `items` array shall have all required fields (`id`, `label`, `path`) present and non-empty string values.

**Validates: Requirements 2.1, 2.2**

---

### Property 2: Route coverage completeness

*For any* `items` entry across all navigation sections in `header.js`, there exists a corresponding `<Route path={item.path}>` definition in the application's route tree such that navigating to that path renders a non-null React element.

**Validates: Requirements 2.3, 3.2**

---

### Property 3: ORCID URL construction

*For any* `ResearcherCard` rendered with a non-empty `orcid` prop value, the rendered anchor element's `href` attribute shall equal `"https://orcid.org/" + orcid` exactly — no double slashes, no trimmed characters, no missing prefix.

**Validates: Requirements 12.5**

---

### Property 4: Copyright-gated image rendering

*For any* image data object in the Content_Layer where `copyrightCleared` is `false` or absent, no `<img>` element with that image's `src` value shall appear in the rendered output of any Component_Layer component.

**Validates: Requirements 18.3**

---

### Property 5: Optional prop graceful rendering

*For any* Component_Layer component (`ResearchCard`, `ResearcherCard`, `PublicationCard`, `NewsCard`, `PageShell`) and any valid combination of optional props omitted, the component shall render to a React element without throwing an error or producing a console warning about missing prop types.

**Validates: Requirements 6.10**

---

## Error Handling

**Form validation (`ContactGeneralContact.jsx`):** Client-side only. Required fields (name, email, subject, message) are validated on form submit. Email format is validated with a simple regex. Each field shows an inline `FormHelperText` error immediately below it without navigating away. The form has no backend submission — on successful validation it shows an `Alert severity="success"` confirmation.

**Missing images:** All `<img>` elements use an `onError` handler to hide the broken image element gracefully (set `display: none`) rather than showing a broken image icon. `ResearcherCard` always has the initials `Avatar` fallback when `photo` is absent.

**Unknown routes:** The `<Route path="*">` catch-all renders `NotFoundPage.jsx` with a link back to the home page. This prevents blank-page renders for mistyped URLs.

**Empty data lists:** Any page that filters a data array (publications by type, news by type) renders an MUI `Alert severity="info"` message when the filtered result is empty, rather than an empty page.

**Copyright-gated images:** Image data entries with `copyrightCleared !== true` are simply not passed as `src` to any `<img>` element. The component renders the placeholder avatar or skips the image entirely.

---

## Testing Strategy

This feature is primarily UI rendering, routing, and CRUD content display. Property-based testing applies to the pure functions underlying the navigation data structure, URL construction, and image gating logic. Example-based unit tests cover component rendering behaviour.

### Unit Tests

Target the pure, side-effect-free functions and component rendering:

- **`header.js` structure:** Assert every section object has `id`, `label`, `path`; every `items` entry has `id`, `label`, `path`, `component`.
- **`ResearcherCard` ORCID link:** Given `orcid="0000-0002-9953-543X"`, assert rendered `href === "https://orcid.org/0000-0002-9953-543X"`.
- **`PublicationCard` DOI link:** Given `doi="10.1007/s40626-025-00391-2"`, assert rendered `href === "https://doi.org/10.1007/s40626-025-00391-2"`.
- **`ApplicationTitle` name:** Assert rendered text includes "BioPhoton" and not "BioProton".
- **`ApplicationTitle` variant:** Assert MUI Typography rendered with `variant="h6"`.
- **`ResearcherCard` initials fallback:** When `photo` is absent, assert `Avatar` renders with the researcher's initials.
- **Empty data list pages:** `PublicationsReviews` with an empty publications array renders an `Alert`.

### Property-Based Tests

Use **fast-check** (the leading JavaScript property-based testing library) for the universally-quantified properties above. Each test runs a minimum of 100 iterations.

```
// Tag format: Feature: ssasr-website, Property {N}: {property_text}

Property 1 — navigation data completeness
  Arbitraries: fc.subarray(navigationSections) [any subset of sections]
  Assert: every element has non-empty id, label, path strings; every items entry has non-empty id, label, path, component
  Tag: Feature: ssasr-website, Property 1: Navigation data structural completeness

Property 2 — route coverage completeness
  Arbitraries: fc.constantFrom(...allItems) [any sub-page item from header.js]
  Assert: the routeMap built from App.jsx's Routes tree contains item.path as a key
  Tag: Feature: ssasr-website, Property 2: Route coverage completeness

Property 3 — ORCID URL construction
  Arbitraries: fc.string({ minLength: 1 }) [any non-empty string as an ORCID]
  Assert: rendered anchor href === "https://orcid.org/" + orcid (no mutation of the input)
  Tag: Feature: ssasr-website, Property 3: ORCID URL construction

Property 4 — copyright-gated image rendering
  Arbitraries: fc.record({ src: fc.string(), copyrightCleared: fc.boolean() })
  Assert: when copyrightCleared !== true, no img element in rendered output has src equal to that value
  Tag: Feature: ssasr-website, Property 4: Copyright-gated image rendering

Property 5 — optional prop graceful rendering
  Arbitraries: fc.record with all optional props of a component each independently present or absent
  Assert: component renders without throwing; console.error not called
  Tag: Feature: ssasr-website, Property 5: Optional prop graceful rendering
```

### Integration Tests

One or two example-based integration tests per key user flow:

- Navigate to `/` → verify HeroSection headline text
- Click "EXPLORE OUR RESEARCH" → verify URL changes to `/research/research-areas`
- Navigate to unknown path `/does-not-exist` → verify "Page Not Found" text renders
- Submit contact form with empty fields → verify inline error messages appear without navigation
- Submit contact form with all fields valid → verify confirmation message appears
