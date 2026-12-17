/** An image reference. Images are only rendered when `copyrightCleared` is true. */
export interface ImageRef {
  src: string;
  alt: string;
  copyrightCleared?: boolean;
  copyrightNote?: string;
  identificationNote?: string;
  assetType?: string;
}

export type NewsType = "news" | "event" | "workshop" | "announcement";

export interface NewsItem {
  id: string;
  type: NewsType;
  title: string;
  date: string;
  summary: string;
  image?: ImageRef | null;
}

export interface ResearchArea {
  id: string;
  title: string;
  description: string;
  image?: ImageRef | null;
}

export interface Facility {
  id: string;
  name: string;
  shortName: string;
  description: string;
  operationalSince?: string;
  equipment: string[];
  images?: ImageRef[];
}

export type PublicationType = "journal-article" | "review" | "book" | "patent" | "report";

export interface Publication {
  id: string;
  type: PublicationType;
  title: string;
  authors: string;
  year: number;
  journal?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  doi?: string;
  abstract?: string;
  patentOffice?: string;
  country?: string;
  verificationNote?: string;
  graphicalAbstract?: ImageRef;
  leafUpeImage?: ImageRef;
}

export type ResearcherCategory =
  | "ssasr-leadership"
  | "ssasr-scientific-team"
  | "research-scholar"
  | "academic-collaborator"
  | "international-collaborator";

export interface Researcher {
  id: string;
  name: string;
  role: string;
  affiliation: string;
  category: ResearcherCategory;
  bio?: string;
  photo?: string;
  email?: string;
  orcid?: string;
  identificationNote?: string;
  verificationNote?: string;
}
