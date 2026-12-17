export interface BiophotonNavItem {
  id: string;
  label: string;
  path: string;
  component: string;
}

export interface BiophotonSection {
  id: string;
  label: string;
  path: string;
  items: BiophotonNavItem[];
}

const navigationSections: BiophotonSection[] = [
  { id: "home", label: "Home", path: "/", items: [] },
  {
    id: "about", label: "About", path: "/biophoton/about",
    items: [
      { id: "about-ssasr", label: "About SSASR", path: "/biophoton/about/about-ssasr", component: "AboutSSASRAbout" },
      { id: "vision-and-mission", label: "Vision & Mission", path: "/biophoton/about/vision-and-mission", component: "AboutSSASRVisionAndMission" },
      { id: "history", label: "History", path: "/biophoton/about/history", component: "AboutSSASRHistory" },
      { id: "governance", label: "Governance", path: "/biophoton/about/governance", component: "AboutSSASRGovernance" },
      { id: "scientific-advisory", label: "Scientific Advisory", path: "/biophoton/about/scientific-advisory", component: "AboutSSASRScientificAdvisory" },
      { id: "institutional-partners", label: "Institutional Partners", path: "/biophoton/about/institutional-partners", component: "AboutSSASRInstitutionalPartners" }
    ]
  },
  {
    id: "research", label: "Research", path: "/biophoton/research",
    items: [
      { id: "research-areas", label: "Research Areas", path: "/biophoton/research/research-areas", component: "ResearchAreas" },
      { id: "research-projects", label: "Research Projects", path: "/biophoton/research/research-projects", component: "ResearchProjects" },
      { id: "translational-research", label: "Translational Research", path: "/biophoton/research/translational-research", component: "ResearchTranslationalResearch" },
      { id: "featured-research", label: "Featured Research", path: "/biophoton/research/featured-research", component: "FeaturedResearch" }
    ]
  },
  {
    id: "technology", label: "Technology", path: "/biophoton/technology",
    items: [
      { id: "upe", label: "UPE", path: "/biophoton/technology/upe", component: "TechnologyUPE" },
      { id: "biophotonics", label: "Biophotonics", path: "/biophoton/technology/biophotonics", component: "TechnologyBiophotonics" },
      { id: "imaging", label: "Imaging", path: "/biophoton/technology/imaging", component: "TechnologyImaging" },
      { id: "spectroscopy", label: "Spectroscopy", path: "/biophoton/technology/spectroscopy", component: "TechnologySpectroscopy" },
      { id: "ai-computational", label: "AI/Computational", path: "/biophoton/technology/ai-computational", component: "TechnologyAIComputational" }
    ]
  },
  {
    id: "facilities", label: "Facilities", path: "/biophoton/facilities",
    items: [
      { id: "upe-facility", label: "UPE Facility", path: "/biophoton/facilities/upe-facility", component: "FacilityUPE" },
      { id: "imaging-facility", label: "Imaging", path: "/biophoton/facilities/imaging", component: "FacilitiesImaging" },
      { id: "spectroscopy-facility", label: "Spectroscopy", path: "/biophoton/facilities/spectroscopy", component: "FacilitiesSpectroscopy" },
      { id: "molecular-biology", label: "Molecular Biology", path: "/biophoton/facilities/molecular-biology", component: "FacilitiesMolecularBiology" },
      { id: "computational", label: "Computational", path: "/biophoton/facilities/computational", component: "FacilitiesComputational" }
    ]
  },
  {
    id: "researchers", label: "Researchers", path: "/biophoton/researchers",
    items: [
      { id: "scientists", label: "Scientists", path: "/biophoton/researchers/scientists", component: "ResearchersScientists" },
      { id: "principal-investigators", label: "Principal Investigators", path: "/biophoton/researchers/principal-investigators", component: "ResearchersPrincipalInvestigators" },
      { id: "research-scholars", label: "Research Scholars", path: "/biophoton/researchers/research-scholars", component: "ResearchersResearchScholars" }
    ]
  },
  {
    id: "publications", label: "Publications", path: "/biophoton/publications",
    items: [
      { id: "journal-articles", label: "Journal Articles", path: "/biophoton/publications/journal-articles", component: "PublicationsJournalArticles" },
      { id: "reviews", label: "Reviews", path: "/biophoton/publications/reviews", component: "PublicationsReviews" },
      { id: "books", label: "Books", path: "/biophoton/publications/books", component: "PublicationsBooks" },
      { id: "patents", label: "Patents", path: "/biophoton/publications/patents", component: "PublicationsPatents" },
      { id: "reports", label: "Reports", path: "/biophoton/publications/reports", component: "PublicationsReports" }
    ]
  },
  {
    id: "translation", label: "Translation", path: "/biophoton/translation",
    items: [
      { id: "technology-pipeline", label: "Technology Pipeline", path: "/biophoton/translation/technology-pipeline", component: "TranslationTechnologyPipeline" },
      { id: "prototypes", label: "Prototypes", path: "/biophoton/translation/prototypes", component: "TranslationPrototypes" },
      { id: "validation", label: "Validation", path: "/biophoton/translation/validation", component: "TranslationValidation" },
      { id: "industry-opportunities", label: "Industry Opportunities", path: "/biophoton/translation/industry-opportunities", component: "TranslationIndustryOpportunities" }
    ]
  },
  {
    id: "collaborate", label: "Collaborate", path: "/biophoton/collaborate",
    items: [
      { id: "academic", label: "Academic", path: "/biophoton/collaborate/academic", component: "CollaborateAcademic" },
      { id: "industry", label: "Industry", path: "/biophoton/collaborate/industry", component: "CollaborateIndustry" },
      { id: "clinical", label: "Clinical", path: "/biophoton/collaborate/clinical", component: "CollaborateClinical" },
      { id: "agricultural", label: "Agricultural", path: "/biophoton/collaborate/agricultural", component: "CollaborateAgricultural" },
      { id: "technology-collab", label: "Technology", path: "/biophoton/collaborate/technology", component: "CollaborateTechnology" }
    ]
  },
  {
    id: "fund-research", label: "Fund Research", path: "/biophoton/fund-research",
    items: [
      { id: "funding-opportunities", label: "Funding Opportunities", path: "/biophoton/fund-research/funding-opportunities", component: "FundResearchFundingOpportunities" },
      { id: "equipment", label: "Equipment", path: "/biophoton/fund-research/equipment", component: "FundResearchEquipment" },
      { id: "sponsor-a-researcher", label: "Sponsor a Researcher", path: "/biophoton/fund-research/sponsor-a-researcher", component: "FundResearchSponsorAResearcher" },
      { id: "csr", label: "CSR", path: "/biophoton/fund-research/csr", component: "FundResearchCSR" },
      { id: "philanthropy", label: "Philanthropy", path: "/biophoton/fund-research/philanthropy", component: "FundResearchPhilanthropy" }
    ]
  },
  {
    id: "news-and-events", label: "News & Events", path: "/biophoton/news-and-events",
    items: [
      { id: "news", label: "News", path: "/biophoton/news-and-events/news", component: "NewsAndEventsNews" },
      { id: "events", label: "Events", path: "/biophoton/news-and-events/events", component: "NewsAndEventsEvents" },
      { id: "workshops", label: "Workshops", path: "/biophoton/news-and-events/workshops", component: "NewsAndEventsWorkshops" },
      { id: "announcements", label: "Announcements", path: "/biophoton/news-and-events/announcements", component: "NewsAndEventsAnnouncements" }
    ]
  },
  {
    id: "impact", label: "Impact", path: "/biophoton/impact",
    items: [
      { id: "research-impact", label: "Research Impact", path: "/biophoton/impact/research-impact", component: "ImpactResearchImpact" },
      { id: "annual-reports", label: "Annual Reports", path: "/biophoton/impact/annual-reports", component: "ImpactAnnualReports" },
      { id: "funding-reports", label: "Funding Reports", path: "/biophoton/impact/funding-reports", component: "ImpactFundingReports" }
    ]
  },
  {
    id: "contact", label: "Contact", path: "/biophoton/contact",
    items: [
      { id: "general-contact", label: "General Contact", path: "/biophoton/contact/general-contact", component: "ContactGeneralContact" },
      { id: "research-collaboration", label: "Research Collaboration", path: "/biophoton/contact/research-collaboration", component: "ContactResearchCollaboration" },
      { id: "funding-inquiry", label: "Funding Inquiry", path: "/biophoton/contact/funding-inquiry", component: "ContactFundingInquiry" }
    ]
  }
];

export const BIOPHOTON_BASE = "/biophoton";
export const biophotonHomePath = BIOPHOTON_BASE;
export default navigationSections;
