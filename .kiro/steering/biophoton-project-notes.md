---
inclusion: manual
---

> **Legacy notes from the standalone ssasr-biophoton project (now merged into ssasr-main).**
> Paths such as `src/app_pages` and `src/ui_component` and statements like "early scaffold state" or "no TypeScript" describe the old project, not the unified app. The content, brand and claim-control sections remain valid. See `.kiro/specs/ssasr-unified-site/requirements.md` for the merged structure.

# SSASR BioPhoton — Project Notes

## What This Project Is

This is the official website for **Sai Society for Advanced Scientific Research (SSASR) – BioPhoton**, an Indian biophotonics/biophysics research organisation. The site is an institutional multi-page web application covering research programs, facilities, researchers, publications, collaboration opportunities, funding, news, and contact information.

The project is in an **early scaffold state**: the app shell, navigation chrome, and all 51 page stub components exist, but routing is not yet wired and no page has real content. The immediate next implementation phase is to connect the router, hook the menubar to the navigation data, and progressively fill in page content.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 (`react`, `react-dom`) |
| Build tool | Vite 8 (`@vitejs/plugin-react`) |
| UI framework | **Material UI v9** (`@mui/material`, `@mui/icons-material`) + Emotion (`@emotion/react`, `@emotion/styled`) |
| Accessible primitives | Base UI React v1.9 (`@base-ui/react`) — used for Menubar/Menu |
| Routing | React Router DOM v7 (`react-router-dom`) — installed, **not yet wired** |
| Carousel | Embla Carousel React v8 (`embla-carousel-react`) |
| Language | JavaScript (JSX), no TypeScript |

**MUI is the primary UI framework.** All styling uses MUI's `sx` prop and `styled()` API. Avoid introducing raw CSS classes for new component work — use `sx` / `styled()` to stay consistent.

---

## Project Structure

```
src/
  main.jsx               — Entry point. Renders <App> in StrictMode. No router provider yet.
  App.jsx                — Root shell: AppBar + Menubar + scrollable content area.
  index.css              — Global CSS custom properties and base typography.
  App.css                — Leftover Vite template CSS. Not used by any current component.

  data/
    header.js            — Master site-map / navigation data (13 top-level sections, ~45 sub-items).

  ui_component/
    ApplicationTitle.jsx — Top AppBar with org name and Login button.
    MenuBarWithRouter.jsx — Horizontal dropdown menubar (Base UI Menubar + MUI styling).
    EmblaCarousel.jsx    — Fully implemented image carousel with tween animation.
    TabNavigation.jsx    — Prototype tab layout (not rendered in App.jsx yet).
    BottomNavigation.jsx — MUI BottomNavigation stub (currently the only rendered content area).
    PageBody.jsx         — MUI Container/Box stub, not rendered anywhere yet.
    MenuBar.jsx          — Empty file.

  app_pages/             — 51 page stub components, one per sub-page. All are empty stubs.

  assets/
    images/              — 5 local images (image_01.jpg … image_05.jpeg) used by EmblaCarousel.
    hero.png

  css/
    base.css             — Embla reference CSS (not imported anywhere).
    embla.css            — Embla class-based CSS (not imported; EmblaCarousel uses styled() instead).
    sandbox.css          — Utility header/footer classes (not imported anywhere).
```

---

## Navigation / Site Map

The full site map is defined in `src/data/header.js` as an array of 13 objects. Each object has one `menuhead: 0` entry (the top-level label) and multiple `menuhead: N` entries (the dropdown sub-items for that group). The `route`, `component`, `icon`, and `style` fields are all empty — they need to be filled in as routing is implemented.

| # | Top-level | Sub-pages |
|---|---|---|
| 0 | Home | — |
| 1 | About | About, Vision & Mission, History, Governance, Scientific Advisory, Institutional Partners |
| 2 | Research | Research Areas, Research Projects, Translational Research, Featured Research |
| 3 | Technology | UPE, Biophotonics, Imaging, Spectroscopy, AI/Computational |
| 4 | Facilities | UPE Facility, Imaging, Spectroscopy, Molecular Biology, Computational |
| 5 | Researchers | Scientists, Principal Investigators, Research Scholars |
| 6 | Publications | Journal Articles, Reviews, Books, Patents, Reports |
| 7 | Translation | Technology Pipeline, Prototypes, Validation, Industry Opportunities |
| 8 | Collaborate | Academic, Industry, Clinical, Agricultural, Technology |
| 9 | Fund Research | Funding Opportunities, Equipment, Sponsor a Researcher, CSR, Philanthropy |
| 10 | News & Events | News, Events, Workshops, Announcements |
| 11 | Impact | Research Impact, Annual Reports, Funding Reports |
| 12 | Contact | General Contact, Research Collaboration, Funding Inquiry |

**Known data bugs in `header.js` to fix:**
- The `export` declaration is `export default headerLabels = [...]` — missing `const`; this is a syntax error in strict ES module mode. Change to `const headerLabels = [...]; export default headerLabels;`.
- Several objects have duplicate keys (e.g., `About` appears at both `menuhead:0` and `menuhead:1` inside the same object literal). JavaScript silently drops the first, so the `menuhead:0` "About" entry is lost. The data structure needs redesigning — either split into separate arrays per section or use unique keys.

---

## UI Components — Key Details

### `ApplicationTitle.jsx`
- MUI `AppBar` with `position="static"` and white background.
- Shows org name in orange `Typography`.
- Hamburger `IconButton` and "Login" button are present but have no click handlers.
- Uses `variant="h7"` which does not exist in MUI's default scale (MUI goes h1–h6). Falls back to body style. Should be changed to `variant="h6"` or a custom variant.

### `MenuBarWithRouter.jsx`
- Built on Base UI `Menubar` + `Menu` primitives for keyboard-accessible dropdown navigation.
- Styled entirely with MUI `sx` prop.
- Accepts a `menus` prop: `Array<{ label, icon?, items: Array<{ label, icon?, onClick, dividerBefore? }> }>`.
- Currently loaded with dummy `File`/`Edit` data. **Needs to be connected to `header.js`** with proper `react-router-dom` `useNavigate` calls on item click handlers.

### `EmblaCarousel.jsx`
- The most complete component in the project.
- All styled components built with MUI `styled()`.
- Center-focus tween: each slide scales (0.35→1.0) and fades (0.08→1.0) based on distance from viewport center, calculated on every scroll event.
- Responsive: `slideBasis` defaults to `"90%"` on small screens, `"65%"` on larger.
- Accepts: `images` (array of src strings), `options`, `plugins`, `alt`, `slideBasis`, `fullWidth`.
- Already being used in `TabNavigation.jsx` with the 5 local assets images.

### `TabNavigation.jsx`
- Prototype layout: MUI `Tabs`/`Tab` row + scrollable panel area.
- Imported in `App.jsx` but **not rendered** (unused import).
- Shows the intended pattern for a content area with top-tab switching.

### `PageBody.jsx`
- Minimal stub: `Container maxWidth="sm"` with a light-blue `Box` filling `100vh`.
- Intended as the base layout for page content, not yet used.

### `BottomNavigation.jsx`
- MUI `BottomNavigation` with 3 dummy actions (Recents / Favorites / Nearby).
- Currently the only component rendered in the main content area of `App.jsx`.
- This is a placeholder — it should be replaced by the router `<Outlet>` once routing is wired.

---

## Page Stubs — `src/app_pages/`

All 51 files follow this exact pattern:
```jsx
// [Section] -> [SubSection]
export default ComponentName = () => {
  return <div>[Section] '[SubSection] Page'</div>;
};
```

The export declarations also lack `const` (same bug as `header.js`). Each component name follows `[Section][SubPage]` PascalCase concatenation (e.g., `AboutSSASRGovernance`, `FundResearchSponsorAResearcher`, `NewsAndEventsAnnouncements`).

---

## What Needs to Be Implemented

### 1. Fix the `export default` syntax bug
Both `header.js` and all 51 page stubs use `export default Name = ...` without `const`. This works in loose mode but fails in strict ES modules. All should be `const Name = ...; export default Name;` or inline `export default function Name() { ... }`.

### 2. Wire React Router
- Add `<BrowserRouter>` (or `<HashRouter>`) in `main.jsx`.
- Define a route tree in `App.jsx` or a dedicated `routes.jsx` using `<Routes>` and `<Route>`.
- The main content area in `App.jsx` (currently `<CustomBottomNavigation>`) should become `<Outlet>`.
- Each of the 51 page components maps to a route path derived from its section and sub-page name.

### 3. Connect `MenuBarWithRouter` to `header.js`
- Transform the `header.js` array into the `menus` prop format that `MenuBarWithRouter` expects.
- Replace dummy `onClick: () => console.log(...)` handlers with `useNavigate(route)` calls.
- Fill in the `route` field for every entry in `header.js`.

### 4. Implement a Home page
- No `HomePage.jsx` exists yet. The `Home` entry in `header.js` has no sub-items — it should navigate to `/` and render a landing page.
- The `EmblaCarousel` with the 5 local images is a natural fit for a hero section on the home page.

### 5. Build out page content
- Each of the 51 stubs needs real content. Priority order based on a research organisation website:
  1. Home (hero + mission summary)
  2. About → Vision & Mission, About, History
  3. Research → Research Areas, Featured Research
  4. Facilities
  5. Researchers → Scientists, Principal Investigators
  6. Publications
  7. News & Events
  8. Contact

### 6. Activate `PageBody.jsx`
- Use it as the consistent layout wrapper inside each page component (replace the `Container` stub with the real layout: heading + content sections).

### 7. Clean up unused files
- `src/App.css` — Vite template leftover, not used.
- `src/css/base.css`, `embla.css`, `sandbox.css` — not imported anywhere; either wire them up or remove.
- `src/ui_component/MenuBar.jsx` — empty file.

---

## CSS / Styling Conventions

- **Primary:** MUI `sx` prop for inline, `styled()` for reusable styled components.
- **Global:** `src/index.css` sets CSS custom properties (`--text`, `--bg`, `--accent: #aa3bff`, etc.) and base typography. Light/dark color-scheme is supported via `prefers-color-scheme`.
- `#root` is centered at max-width `1126px` with inline border lines.
- MUI's default theme is used (no custom `ThemeProvider` has been set up yet). A custom theme should be introduced to unify the orange brand color (`#FFA500` approximately, used in `ApplicationTitle`) with MUI's palette.

---

## Content from `SSASR webpage updates/` — Source Documents

This folder contains the actual brief, content, and institutional information that the website must implement. Everything below is extracted from those documents and should guide how page stubs are filled in.

---

### Organisation Identity

- **Full name:** Sai Society for Advanced Scientific Research (SSASR)
- **Type:** Non-profit research society
- **Founded:** 20 September 2014; registered 25 September 2014
- **Founder:** Bhagawan Sri Sathya Sai Baba
- **Location:** Sathya Sai Grama (also written Sathya Sai Grama), Muddenahalli, Chikkaballapura District, Karnataka — C2 Saidham, Muddenahalli 562101
- **Phone:** +91 8762 261 769
- **Email:** info@ssasr.org
- **Tagline / fundraising line:** "Support the science. Build the technology. Enable translation." / "Advancing knowledge. Enabling innovation. Creating impact."
- **Vision:** "To create a forum that supports innovation, discovery, and development through scientific research that is beneficial to society." ("Invent, Design and Make in India")

**Ecosystem relationships (keep these distinct on the website):**
| Entity | Role |
|---|---|
| SSASR | Scientific research and technology development |
| Sri Sathya Sai University for Human Excellence (SSSUHE) | Higher education and academic research |
| Sri Madhusudan Sai Institute of Medical Sciences & Research (SMSIMSR) | Medical education and healthcare |
| Sri Madhusudan Sai | Chancellor of SSSUHE; broader visionary/institutional ecosystem |
| Bhagavan Sri Sathya Sai Baba | Founder of SSASR |

---

### Primary Research Focus — Ultra-Weak Photon Emission (UPE)

UPE (also called biophotons or low-level chemiluminescence) is the spontaneous emission of extremely weak light from living organisms, primarily driven by oxidative metabolism and Reactive Oxygen Species (ROS). SSASR investigates it as a potential optical indicator of:
- Cellular metabolism
- Oxidative stress
- Physiological and pathological states
- Plant stress and mechanical injury responses

The flagship research output is a 2025 peer-reviewed publication:
> Chandra, A., Raghavan, R., Gouripeddi, P., & Prasad, A. (2025). *Ultra-weak photon emission as a physiological indicator of stress: A study of mechanical injury response in Arabidopsis using bandpass filters.* Theoretical and Experimental Plant Physiology, 37(1), 45. https://doi.org/10.1007/s40626-025-00391-2

This paper used PMT-based photon detection and bandpass optical filters to investigate spectral UPE responses following mechanical injury in *Arabidopsis thaliana*. It was carried out at the SSASR Biophoton Research Lab and financially supported by SSASR.

**Thought-to-Speech (TTS) project:** A second major research track. PI: Prof. D. Hanumanth Rao Naidu. Aims to build a communication system for locked-in patients using UPE from the human brain. Resulted in a US patent. Ongoing.

---

### Facilities

**BPE (Biophoton Electrophysiology) Lab:**
- Operational since January 2018
- Custom-built dark boxes reaching -23.5°C to eliminate thermal noise
- 52mm Photomultiplier Tubes (PMTs)
- Cryogenic full-frame CCD cameras for 2D in-vivo imaging
- Polyhouse facility for standardised cultivation of experimental plant models
- Original external cost quote: 100,000 Euros. SSASR built it for ₹30,000.

---

### Research Team

Verify all details (especially ORCIDs) before publishing. Known inconsistencies noted in source documents.

**Leadership:**
- **Prof. G. V. Prabhakara Rao** — Chairman, SSASR. Background in computer science, distributed computing (Hadoop scheduling), and speech/signal processing (IIT Madras PhD). Led the 2026 Palacký University collaboration.
- **Prof. D. Hanumanth Rao Naidu** — Secretary & Research Scientist, SSASR; Registrar (Admin) and Professor at SSSUHE. PhD in Computer Science (speech enhancement, Sri Sathya Sai Institute of Higher Learning). PI for the Thought-to-Speech project. Doctoral research guide in biophotonics.

**SSASR Researchers:**
- **Dr. Prabhakar Gouripeddi** — Research Scientist, SSASR. Background: IIT Madras. Biophotonics, UPE, plant stress, experimental biophysics. Co-author on the 2025 UPE publication.
- **Anil Chandra G. V.** *(registered as G Venkata Sai Anil Chandra)* — Doctoral Research Scholar. UPE, biophotonics, plant stress, photon detection, spectral analysis, optical imaging. Lead/co-author on 2025 UPE publication.

**Academic Collaborators (at SSSUHE):**
- **Dr. Ramya Raghavan** — Assistant Professor, Life Sciences, SSSUHE. Epigenetics, DOHaD, transcriptomics, neural marker expression, cancer exposomics, nanoparticle-based therapies. ORCID: 0000-0002-9953-543X. Email: ramya.r@sssuhe.ac.in. Co-author on 2025 UPE publication.
- **Sai Yashas N. V.** — PhD Scholar (PHDLSE2503), SSSUHE. Biophotonics, UPE, biomedical research under Prof. Hanumanth Rao Naidu.
- **Nagashri Nanjundeshwara** — Research Scholar, Life Sciences, SSSUHE (Kalaburagi). Biophotonics, plant stress physiology, regenerative medicine, congenital heart disease. ORCID: 0009-0005-3761-8335 *(verify — may be shared with Archana)*.
- **Archana Lakshmaiah** — Researcher, SSSUHE. Plant physiology, biotechnology, molecular biology, UPE, AI applications in oncology. ORCID listed in source as 0009-0005-3761-8335 *(verify — same as above, likely a data error)*.

**International Collaborators:**
- **Ankush Prasad** — Department of Biophysics, Palacký University Olomouc, Czech Republic. 14+ years biophotonics, 52+ publications. PhD advisor for SSSUHE scholars. Helped establish the SSASR Biophoton Research Facility in 2014. Co-author on 2025 UPE publication.
- **Pavel Pospíšil** — Department of Biophysics, Palacký University Olomouc. Plant biophysics and UPE research.
- **Roeland van Wijk** — Meluna Research, Netherlands. UPE and biophoton research. The SSASR team visited his lab to learn facility setup. Acknowledged in the 2025 paper.

**Team structure distinction** (important for the website): Not everyone above is a legal member of the SSASR society. Use these categories: *SSASR Leadership*, *SSASR Scientific Team*, *Academic Collaborators*, *Research Scholars*, *International Collaborators*. Only label someone an "SSASR Member" after the official membership register is confirmed.

---

### Website Design Brief (from INSTRUCTIONS TO WEBPAGE developer.docx and WEBPAGE DESIGN.docx)

The documents contain a full 50-section developer specification. Key directives:

**Overall purpose:** Convert the site into a credible research, technology, collaboration, and fundraising platform. Primary conversion goal is research collaboration and research funding.

**Primary audiences:** Scientists, universities, research institutes, industry partners, CSR organisations, foundations, philanthropists, students, prospective collaborators.

**Hero section copy (confirmed):**
- H1: "Science. Measurement. Innovation. Translation."
- H2: "Sai Society for Advanced Scientific Research (SSASR)"
- Supporting copy: "An interdisciplinary research organization developing advanced scientific technologies at the intersection of biophysics, photonics, life sciences and computational science."
- Primary CTA: "EXPLORE OUR RESEARCH"
- Secondary CTAs: "FUND RESEARCH", "COLLABORATE WITH SSASR"

**Homepage section sequence:**
1. Hero (identity + mission)
2. Research pillars (6 visual cards: Biophotonics, UPE, Plant Science, Biomedical Research, Computational Science, Technology Development)
3. Technology platform (UPE → Detection → Spectral Analysis → Biological Validation → AI → Translation)
4. Featured research (2025 Arabidopsis/UPE paper)
5. Facilities (real lab photographs)
6. Research impact (publication/project/researcher counters — only after verification)
7. Funding panel ("Support the Next Generation of Scientific Research")
8. Collaboration
9. Researcher cards
10. Latest publications
11. News/events
12. Final CTA

**Research-to-translation pipeline (use as a visual on the site):**
Discovery → Technology Development → Biological Validation → Algorithm Development → Prototype → Independent Validation → Pilot Application → Translation

**Technology areas for dedicated pages:** UPE detection, Biophotonics, Spectral UPE, UPE Imaging, AI + Biophotonics, Plant Optical Phenotyping

**Funding tiers (illustrative — confirm actual budgets with SSASR):**
- ₹1–5 lakh: Student research, consumables
- ₹5–10 lakh: Equipment, researcher development
- ₹10–25 lakh: Advanced instrumentation, defined research programs
- ₹25–50 lakh: Technology development programs
- ₹50 lakh+: Major research infrastructure, translational programs

**Six priority funding programs:**
1. Advanced Instrumentation (photon detectors, optical filters, imaging, spectroscopy)
2. UPE Imaging (spatially resolved multispectral UPE platform)
3. AI for Biological Photonics (ML for spectral classification and temporal analysis)
4. Plant Stress Diagnostics (non-invasive optical approaches for precision agriculture)
5. Human Biophotonics (fundamental and translational human UPE)
6. Integrated Omics Validation (connecting UPE signatures with transcriptomics, metabolomics, oxidative-stress markers)

**Design system (from the brief):**
- Primary background: white/light neutral
- Typography: modern sans-serif; clean scientific/institutional headings
- Accent: deep blue/teal scientific palette (note: the current app uses orange — the brief says blue/teal for the scientific version)
- Photography: authentic SSASR laboratory/research photography — no generic stock imagery
- Icons: minimal line icons
- Animation: restrained
- Accessibility: WCAG 2.2 AA

**Claim-control policy (from the brief — mandatory):** Avoid "diagnostic", "clinical", "revolutionary", "breakthrough" unless backed by documented evidence. No "guaranteed outcomes". No "investor return" unless legally applicable. Never imply translation readiness before validation is documented. Add "Evidence Maturity Level" labels (scale 1–8) to technology pages.

---

### Future Research Directions (from Future Research Directions.docx)

15 documented research directions:
1. Advanced UPE Detection (improved PMT systems)
2. Multispectral UPE (wavelength-dependent characterisation)
3. UPE Imaging (spatial mapping)
4. UPE + Molecular Biology (integrated validation)
5. UPE + AI (automated classification)
6. Digital Plant Phenotyping (optical + UPE)
7. Stress Signature Library
8. Standardisation
9. EM-CCD (scientific imaging upgrade)
10. Human Biophotonics
11. Exposome research
12. Mitochondrial Biology
13. Food Science applications
14. Environmental Stress monitoring
15. Digital Twin

**5-year roadmap (7 phases):**
Phase 1: Fundamental detection improvement → Phase 2: Spectral platform → Phase 3: Imaging → Phase 4: Molecular validation → Phase 5: AI integration → Phase 6: Prototype → Phase 7: Translation/partnership

---

### International Collaboration

**2026 Palacký University Olomouc MOU:** SSSUHE and SSASR formalised a strategic collaboration with Palacký University Olomouc (Czech Republic) in March 2026 through an MOU and Letters of Intent. Prof. G. V. Prabhakara Rao and Prof. D. Hanumanth Rao Naidu facilitated the collaboration.

**8 January 2024 UPE Webinar:** International webinar on "Biophoton Emissions Research & its Applications" featuring Dr. Ankush Prasad (Palacký University). 40 participants attended.

---

### Content Assets Available in This Folder

**Images (`SSASR webpage updates/IMAGES/`):**
- Professional event photos (Z6R_5527_R.jpg, Z6R_5547 7_R.jpg, Z6R_5561_R.jpg, Z6R_5756_R.jpg, Z6R_5772_R.jpg, Z6R_5869_R.jpg)
- Seminar photos (SSASR Seminar.png)
- Researcher photos (Dr Pavel_GVP sir 30.3.26.jpeg — likely from the Palacký collaboration visit)
- Event images (Image 2026-06-29, Image 2026-08-27)
- WhatsApp images from events
- SSASR.org.png (likely a screenshot of the existing website)

**Images (`SSASR webpage updates/2603/`):**
- Scientific figures (1-s2.0-S1011134405002332-gr1.jpg — from a journal paper)
- Biological images: leaf (2 leaf.jpg, 5 leaf.jpg), human body (3 human.webp), face (4 face.png)
- Research image (Quantum-effects-in-biological-processes...webp)
- ChatGPT-generated AI images (Mar 26, 2026) — likely mockups or concept images
- UPE explainer presentations (.pptx files)

**Documents:**
- Full developer specification (INSTRUCTIONS TO WEBPAGE developer.docx)
- Investor/funding website content brief (WEBPAGE DESIGN.docx)
- Positioning and communication strategy report, V1 and V2
- Chairman profile (Prof Gouripeddi V Prabhkara Rao.docx)
- Full team profiles (SSASR Members.docx)
- Sri Madhusudan Sai relationship page (Sri Madhusudan Sai and SSASR.docx)
- Future research directions (Future Research Directions.docx)
- UPE video voice-over script (2603/SSASR_Voice over content for short video1.0.docx)
- UPE guest lecture report (ssasr ON UPE guest lecture.docx)
- UPE explainer presentations (2603/UPE_Explainer_Presentation.pptx)
- Graphical abstract image (graphical abstract.png)
- Research publication PDF via SMSIMSR Interactive Session.pdf

---

### Image Catalogue — Full Mapping

Every image in the folder has been reviewed and mapped below. Where a person or event is identifiable from the filename or image content cross-referenced with the documents, that identification is noted. All identifications should be confirmed with SSASR before publication.

---

#### `SSASR webpage updates/IMAGES/` — People & Events

| File | Content | Identified individuals / context |
|---|---|---|
| `Dr Pavel_GVP sir 30.3.26.jpeg` | Two men standing beside the SSASR **Dark Chamber** instrument inside the BPE Lab. The black box is clearly labelled "DARK CHAMBER". A photo of Bhagawan Sri Sathya Sai Baba is affixed to the chamber. | **Left (European):** Prof. Pavel Pospíšil (confirmed by facial match to his profile card in `2.png`). **Right (Indian, grey hair, glasses):** "GVP sir" per the filename = **Prof. G. V. Prabhakara Rao**, Chairman, SSASR. Date: 30 March 2026 — matches the SMSIMSR seminar date. **Use:** BPE Lab / facility photography; international collaboration imagery. |
| `SSASR Seminar.png` | Printed seminar poster. Title: **"Ultraweak Photon Emission Biomedical Applications"**. Date: **30 March 2026, 9 AM–11 AM, SMSIMSR, Muddenahalli**. Joint event of SSASR and Sri Sathya Sai University for Human Excellence, Kalaburagi. Speaker photos + names printed: **Prof. Pavel Pospíšil** (left) and **Prof. Ankush Prasad** (right), both from Dept of Biophysics, Palacký University Olomouc, Czech Republic. SSASR logo top-left; SSSUHE logo top-right. | Confirms: Prof. Pospíšil and Prof. Prasad visited SSASR/SMSIMSR on 30 March 2026. **Use:** News & Events; Collaboration page; international partners section. |
| `2.png` | Printed profile card for **Dr. Pavel Pospíšil** — Professor, Dept of Biophysics, Palacký University Olomouc, Czech Republic. Headshot included. Bio text: research on ROS, oxidative stress, free radical biology in photosystem II and cellular systems; peer-reviewed publications in biophysics, photobiology, molecular biology; specific topics: oxidative modification of proteins/lipids in tumour cells, ultra-weak photon emission in animal cells. | **Person: Prof. Pavel Pospíšil**. **Use:** Researchers / International Collaborators page — ready-to-use profile card content. |
| `3.png` | Printed profile card for **Dr. Ankush Prasad** — Associate Professor, Dept of Biophysics, Faculty of Science, Palacký University Olomouc, Czech Republic. Headshot included. Bio text: peer-reviewed publications on oxidative signalling, lipid/protein modification, biosensing; translational focus on skin biology, inflammation, diagnostic imaging; specific topics: molecular mechanisms of oxidative stress-induced skin aging and barrier dysfunction; bioactive compounds as modulators of oxidative stress/inflammatory signalling in human skin cells. | **Person: Prof. Ankush Prasad**. **Use:** Researchers / International Collaborators page — ready-to-use profile card content. |
| `WhatsApp Image 2025-02-15 at 17.14.44_fed860de.jpg` | GPS-stamped photo (15 Feb 2025, 3:38 PM, **Sathya Sai Grama, Karnataka** — Lat 13.40299°, Long 77.696498°). Interior of the **Dark Room / BPE Lab** at SSASR Muddenahalli. Shows the Dark Chamber instrument. Three people (two women in Indian attire, one older man in white shirt) looking at the instrument. | Location confirmed as SSASR Muddenahalli BPE Lab. Individuals unidentified by name but likely SSASR researchers/students showing the facility. **Use:** Facility photography — BPE Lab / Dark Chamber. |
| `Image 2026-06-29 at 11.54.54 PM.jpeg` | A young Indian man (checked shirt, backpack) standing in front of the **Přírodovědecká fakulta / Faculty of Science, Palacký University** building sign (Building F2). Sign also shows Dept of Biophysics, Dept of Biochemistry, Dept of Experimental Biology, CATRIN (Czech Advanced Technology and Research Institute). | **Person: likely Anil Chandra G. V.** — the SSASR doctoral researcher who worked at Palacký University with Prof. Ankush Prasad (consistent with the June 2026 date, the checked shirt worn in the lab photos below, and his documented research collaboration). Location: Palacký University Olomouc, Czech Republic. **Use:** Researchers page (Anil Chandra profile); Collaboration page (India–Czech research exchange). |
| `Image 2026-06-29 at 9.55.28 PM.jpeg` / `WhatsAp Image 2026-06-29 at 9.55.28 PM.jpeg` | Same person (checked shirt) working in a **green-lit laboratory** at Palacký University — handling plant specimens on a bench lined with equipment, bottles, and seedling trays. Green safe-light indicates a light-sensitive photon measurement environment. | **Person: likely Anil Chandra G. V.** conducting UPE/plant stress experiments at Palacký University. Date: 29 June 2026. **Use:** Research in action photography — plant UPE / biophotonics lab work; Collaboration page. |
| `WhasApp Image 2026-06-29 at 9.55.27 PM.jpeg` / `WhatsApp Iage 2026-06-29 at 9.55.27 PM.jpeg` | Duplicate/variant angles of the same green-lit Palacký University lab scene — same researcher, same bench, plant specimens visible. | Same as above. Slight angle/timing variation. Keep best-quality copy for website. |
| `WhatsApp Image 2026-08-27 at 7.59.28 PM.jpeg` | GPS-stamped (27 Aug 2026, 11:04 AM, **Chikkaballapura, Karnataka** — Lat 13.403052, Long 77.696412). Interior of SSASR office/meeting room. "SAI SOCIETY FOR ADVANCED SCIENTIFIC RESEARCH" nameplate visible on table. Research diagrams on whiteboard. Four people: one young man in white shirt, one older man in white (likely **Prof. G. V. Prabhakara Rao** — grey hair, matches earlier photo), one man in striped shirt, one partially visible. | **Location: SSASR office, Muddenahalli.** Likely a meeting with the Palacký University delegation (Prof. Pospíšil visited 30 March 2026; this is a later meeting on 27 Aug 2026). **Use:** About SSASR / News & Events — research meeting/collaboration documentation. |
| `WhatsApp Image 2026-08-27.jpeg` | GPS-stamped (27 Aug 2026, 11:01 AM, **Chikkaballapura, Karnataka**). Same SSASR office/meeting room. Five people around the table: woman in yellow sari (left), two young men in white, older grey-haired man, and another man. "SAI SOCIETY FOR SCIENTIFIC RESEARCH" banner visible on wall behind. | **Location: SSASR office, Muddenahalli.** Same 27 Aug 2026 meeting. The woman in the yellow sari likely **Dr. Ramya Raghavan** (the only identified female researcher in the team). **Use:** Team / About SSASR imagery. |
| `Z6R_5527_R.jpg` | Too large to load (>10 MB). Professional DSLR photo (Z6R prefix = Nikon Z6 camera). Likely from the March 2026 MOU signing event based on file series context. | See Z6R_5547 description below for event context. |
| `Z6R_5547 7_R.jpg` | Professional DSLR photo. Three people standing formally holding open document folders/MOU agreements in front of an ornate temple/hall backdrop with a large **Om (ॐ)** symbol. Centre figure in yellow/gold traditional attire. Left figure: Indian man in white kurta. Right figure: European man in grey blazer (matches Prof. Pospíšil build/appearance). | **Event: SSSUHE–Palacký University MOU signing ceremony, March 2026.** Centre: likely **Sri Madhusudan Sai** (Chancellor of SSSUHE, consistent with the ceremonial attire and position). Left: likely an SSASR/SSSUHE representative. Right: **Prof. Pavel Pospíšil** (Palacký University). **Use:** High-value image for Collaboration page, About SSASR, Sri Madhusudan Sai section. |
| `Z6R_5561_R.jpg` | Too large to load (>10 MB). Part of the same professional DSLR series from the MOU/collaboration event. | Same event as Z6R_5547. |
| `Z6R_5756_R.jpg` | Too large to load (>10 MB — 10.4 MB, just over limit). Professional DSLR. Likely facility tour with international visitors. | Compress for use; likely shows Prof. Pospíšil touring SSASR/SMSIMSR labs. |
| `Z6R_5772_R.jpg` | Too large to load (>10 MB). Same professional series. | Same event context. |
| `Z6R_5869_R.jpg` | Too large to load (>10 MB). Same professional series. | Same event context. |
| `SSASR.org.png` | Screenshot/printout of the existing **ssasr.org website** (3005×4250 px — tall portrait format). | Reference image of current website for redesign comparison. Not for direct use on new site. |
| `ChatGPT Image Mar 26, 2026, 09_08_37 AM.png` | AI-generated infographic: **"What is Ultraweak Photon Emission (UPE)?"** Full explanatory poster covering definition (<1000 photons/sec/cm²), origins (ROS → Oxidative Stress → Cellular Metabolism), biomedical implications (non-invasive oxidative stress indicator, early disease detection), emerging applications (metabolic imaging, crop stress monitoring, quantum biology). Footer note: "Applications are still emerging. Further validation is needed for clinical use." | **Use: Technology/UPE explainer page, homepage UPE section.** Good quality for web use. Note: AI-generated — suitable as a visual aid but should be supplemented with SSASR-specific scientific diagrams. |

---

#### `SSASR webpage updates/IMAGES/` — Additional images from Z6R series (via user-provided views)

Based on the images shared by the user from this series:

| Content observed | Identification | Use |
|---|---|---|
| Three people holding MOU documents in front of ornate hall with Om symbol | **MOU signing ceremony** — Centre: Sri Madhusudan Sai; Left: SSASR/SSSUHE representative; Right: Prof. Pavel Pospíšil (Palacký University) | Collaboration page, About, Sri Madhusudan Sai section |
| Group in a bright medical/research lab (Nikon series) — researcher in white shirt with lanyard speaking to older man in white (likely Prof. G. V. Prabhakara Rao) and Prof. Pospíšil (grey blazer) with 2 students in background wearing SMSIMSR-logo coats | **Facility tour at SMSIMSR/SSASR during March 2026 Palacký visit.** Equipment visible: centrifuge, clinical lab benches. | Facilities page, Collaboration page |

---

#### `SSASR webpage updates/IMAGES/` — Researcher at Palacký University (June 2026 visit)

From the images shared, the researcher in the checked shirt across multiple June 2026 images is documented across four distinct settings at Palacký University:

| File | Setting | Equipment visible |
|---|---|---|
| `Image 2026-06-29 at 11.54.54 PM.jpeg` | Outside Faculty of Science building (Palacký University sign) | — |
| `Image 2026-06-29 at 9.55.28 PM.jpeg` | Green-lit UPE measurement lab — plant preparation | LCB photon counter, laptop, plant trays, bottles, Arabidopsis-type seedlings |
| `WhasApp Image 2026-06-29 at 9.55.27 PM.jpeg` | Same green-lit lab, different angle | Same setup |
| `WhatsAp Image 2026-06-29 at 9.55.28 PM.jpeg` | Same | Same |
| `Image 2026-08-27 at 9.46.25 PM.jpeg` | Bright Palacký lab — operating **Oxford Instruments Andor** imaging system (blue unit, "BC43 CF" label). Screen shows microscopy image of cells. Arabidopsis plants visible on bench. | **Oxford Instruments Andor BC43 sCMOS camera system** — high-end scientific imaging. This documents hands-on training with advanced equipment. |
| `WhatsApp Image 2026-08-27 at 7.59.28 PM.jpeg` (Palacký lab) | Seated in **biosafety cabinet lab** (Merci Class II cabinet, Olympus CKX53 inverted microscope visible) | Merci biosafety cabinet, Olympus CKX53 microscope — cell culture / molecular biology lab |

**Significance for website:** This series documents **Anil Chandra G. V.**'s research visit to Palacký University (June–August 2026), showing hands-on work with plant UPE measurement, the Andor sCMOS imaging system, and cell culture facilities. This is strong evidence of the SSASR–Palacký collaboration in action and can be used on the Collaboration, Researchers, and Research pages.

---

#### `SSASR webpage updates/IMAGES/` — SSASR Team Group Photo

| File | Content | Identification |
|---|---|---|
| `WhatsApp Image 2026-08-27.jpeg` / `WhatsApp Image 2026-08-27 at 7.59.28 PM.jpeg` (SSASR office shots) | Group at SSASR Muddenahalli office, 27 Aug 2026. Visible labels: "SAI SOCIETY FOR SCIENTIFIC RESEARCH", "DARK ROOM" door sign, "INSTRUMENTATION & OFFICE" sign — confirming this is the SSASR BPE Lab office. Whiteboard shows UPE system schematic. 6 people: **seated front row** — woman in yellow sari (Dr. Ramya Raghavan, likely), man in brown striped shirt (Dr. Prabhakar Gouripeddi, possibly), older man in white (Prof. G. V. Prabhakara Rao, likely). **Standing back row** — woman in dark sari, two young men in white shirts (research scholars). | Best available group photo of the SSASR core team at their own facility. **Use:** About SSASR / Team page hero image. |

---

#### `SSASR webpage updates/2603/` — Scientific Reference Images

| File | Content | Use |
|---|---|---|
| `1-s2.0-S1011134405002332-gr1.jpg` | Published scientific figure (journal DOI prefix S1011134405 = *Biosystems*, Elsevier). Shows **UPE imaging of a human body** — panels A/D/G: grayscale photon-emission maps; B/E/H: visible-light reference photos of chest (front), back, and arms; C/F/I: anatomical diagrams with measurement region overlays. Scale in photons/s·cm². | Scientific reference image showing human UPE imaging. **Likely from van Wijk et al. or related human UPE literature.** Check copyright before website use — this is from a published Elsevier journal article and cannot be used without permission. Use only as reference; commission SSASR-specific equivalents. |
| `2 leaf.jpg` | Small (311×162 px) grayscale thumbnail — leaf UPE image, very low resolution. | Too low resolution for web use. Reference only. |
| `3 human.webp` | Small (320×320 px) — stylised human body outline with glowing/emanating light effect. Generic illustrative image. | Possibly stock/generic. Confirm source before use. Low resolution. |
| `4 face.png` | Published false-colour UPE image of a **human face** (685×396 px). Two panels: (a) false-colour heatmap (blue→red scale 0–5.0) of photon emission from a face; (b) same image with 16 numbered measurement regions outlined. This is a peer-reviewed figure showing facial UPE mapping. | **Scientific reference figure — human facial UPE.** Check copyright before use (appears to be from a published paper, possibly Kobayashi group). Use as reference for the Technology/UPE page; do not reproduce without permission. |
| `5 leaf.jpg` / `45.jpg` | Identical images (2006×599 px) — three-panel UPE leaf imaging figure: (A) white-light reference photo of a leaf; (B) false-colour UPE map of same leaf at low emission (8–38 cps scale, blue-dominant); (C) false-colour UPE map after mechanical injury/stress (323–1617 cps scale, green/yellow/red — dramatically elevated emission). | **Directly relevant to SSASR's 2025 Arabidopsis paper** — shows before/after UPE response to leaf wounding. This is likely a figure from the collaborating Palacký group or the 2025 SSASR paper itself. **Use: Featured Research page, Technology/UPE page — excellent visual demonstration of SSASR's core research.** Verify copyright/authorship before use. |
| `23443-gabs-2102x1354.webp` | Multi-panel scientific figure (2102×1354 px): left panel shows mouse/small animal UPE imaging (alive vs dead comparison across 4 specimens, false-colour M1–M4); right panel shows four plant leaves with UPE false-colour overlay (high emission at wound sites shown in white/yellow). | Published scientific UPE imaging figure — likely from a review paper or van Wijk / Kobayashi group. Shows both animal and plant UPE imaging. **Check copyright before use.** Good reference for the Technology/UPE page. |
| `Quantum-effects-in-biological-processes-Exploring-quantum-influences-on-DNA-replication.webp` | Web image (850×620 px) — titled "Quantum Biology" diagram showing a circular arrangement of quantum biology phenomena: Photosynthesis, Cellular Respiration, Mitochondrial Action, Mutation Repair, Population Communication, Magnetic Compasses, Cell Signalling, Quorum Sensing — with connections to Tumors/CFIDS, Polluting Agents, Compromised Microbiome etc. | Reference image for the broader quantum biology / biophotonics context page. **Check source/copyright** — appears to be a web-sourced diagram. |
| `ChatGPT Image Mar 26, 2026, 09_04_03 AM.png` / `ChatGPT Image Mar 26, 2026, 09_04_19 AM.png` | Identical AI-generated composite (1536×1024 px, same file size = same image). Five-panel collage illustrating SSASR research themes: top-left: CCD camera imaging setup; top-centre: AI analysis / signal processing / neural network / image enhancement panels; top-right: human back with UPE-style overlay showing Oxidative Stress / ROS Activity / UV Damage labels; bottom-left: sprouting seeds + plant under photon detector (Plant Stress label); bottom-right: Quantum Biology — coherent biophotons, quantum communication, cellular interaction, biofield energy. | **AI-generated concept art for SSASR's research themes** — CCD imaging, AI signal analysis, human biophotonics, plant stress UPE, quantum biology. **Use: Homepage hero background, Technology page section headers, social media.** Note the "Biofield Energy" label — consistent with the OM SRI SAIRAM.docx framing but should be used carefully on the scientific site per the claim-control policy. |
| `ChatGPT Image Mar 26, 2026, 09_08_22 AM.png` | Identical to `IMAGES/ChatGPT Image Mar 26, 2026, 09_08_37 AM.png` — same UPE explainer infographic ("What is Ultraweak Photon Emission?"). | Duplicate. Keep one copy. |

---

#### `SSASR webpage updates/` (root) — Remaining Images

| File | Content | Use |
|---|---|---|
| `graphical abstract.png` | 1536×1024 px. Likely the graphical abstract from the **2025 Chandra et al. publication** in *Theoretical and Experimental Plant Physiology*. Shows the research concept visually. | **Use: Featured Research page** — the 2025 UPE/Arabidopsis paper. Confirm with SSASR that this is their own published figure (if so, they hold rights to use it). |
| `SMSIMSR.png` | 3005×4250 px — tall portrait, likely a printed document/poster from SMSIMSR (Sri Madhusudan Sai Institute of Medical Sciences & Research). | SMSIMSR reference material. Use on the ecosystem / Sri Madhusudan Sai relationship page. |

---

#### Seminar Poster Images — Additional Detail

The `SSASR Seminar.png` poster also reveals:
- The **SSASR logo** (top-left of poster) — a stylised flame/leaf motif in red/gold/green with text below in Devanagari script.
- The **SSSUHE logo** (top-right) — a mandala-style emblem in orange/red with Sanskrit text.
- These are the two primary institutional logos needed for the website header and footer.

A second seminar poster (`2.png` series context) confirms a **separate seminar** on the same topic:
- Title: "Ultraweak Photon Emission Biomedical Applications"
- Date: **Monday, 30 March 2026, 2:30 PM IST / 10:00 AM CET**
- Venue: Lecture Hall, Krupashraya 4th Floor (a building at SSSUHE/Muddenahalli campus)
- Also via Google Meet: https://meet.google.com/kpx-jfrv-kcq
- More info: sssuhe.ac.in/research-colloquium
- Speaker: **Prof. Pavel Pospíšil** only (this was the online/hybrid session; the morning in-person session at SMSIMSR also included Prof. Ankush Prasad)

---

### Summary: Images Ready for Website Use

| Priority | File(s) | Page |
|---|---|---|
| High | `Dr Pavel_GVP sir 30.3.26.jpeg` | Facilities (BPE Lab), Collaboration, About |
| High | `Z6R_5547 7_R.jpg` (MOU signing) | Collaboration, Sri Madhusudan Sai section |
| High | `Image 2026-06-29 at 11.54.54 PM.jpeg` + lab series | Researchers (Anil Chandra), Collaboration |
| High | `Image 2026-08-27 at 9.46.25 PM.jpeg` (Andor system) | Facilities (Imaging), Research |
| High | `WhatsApp Image 2026-08-27.jpeg` (team group) | About SSASR, Team page |
| High | `5 leaf.jpg` / `45.jpg` (leaf UPE panels) | Featured Research, Technology/UPE |
| High | `ChatGPT Image Mar 26, 2026, 09_04_03 AM.png` | Homepage hero, Technology page |
| High | `ChatGPT Image Mar 26, 2026, 09_08_37 AM.png` (UPE infographic) | Technology/UPE explainer |
| High | `graphical abstract.png` | Featured Research (2025 paper) |
| Medium | `SSASR Seminar.png` poster | News & Events (past events) |
| Medium | `2.png` / `3.png` (Pospíšil / Prasad profile cards) | International Collaborators |
| Medium | `WhatsApp Image 2025-02-15…` (Dark Chamber with visitors) | Facilities (BPE Lab) |
| Low | `23443-gabs-2102x1354.webp`, `4 face.png`, `1-s2.0-…-gr1.jpg` | Technology/UPE (copyright check required) |
| Reference only | `SSASR.org.png` | Redesign comparison — not for publication |
| Reference only | `2 leaf.jpg`, `3 human.webp` | Too low resolution — reference only |

---

## Development Commands

```powershell
# Start dev server (run manually in terminal — do NOT use as a background command)
npm run dev

# Production build
npm run build

# Preview production build
npm run preview

# Lint
npm run lint
```
