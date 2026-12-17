import type { ReactElement } from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("embla-carousel-react", () => {
  const api = {
    scrollPrev: vi.fn(),
    scrollNext: vi.fn(),
    scrollTo: vi.fn(),
    selectedScrollSnap: vi.fn(() => 0),
    scrollProgress: vi.fn(() => 0),
    scrollSnapList: vi.fn(() => []),
    slideNodes: vi.fn(() => []),
    rootNode: vi.fn(() => document.createElement("div")),
    canScrollPrev: vi.fn(() => false),
    canScrollNext: vi.fn(() => false),
    on: vi.fn(() => api),
    off: vi.fn(() => api),
    destroy: vi.fn(),
  };
  return { default: () => [vi.fn(), api] };
});
vi.mock("embla-carousel-autoplay", () => ({ default: vi.fn(() => ({ name: "autoplay" })) }));

import PageTitle from "./PageTitle";
import SectionTitle from "./SectionTitle";
import ContentSection from "./ContentSection";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import ImageGallery from "./ImageGallery";
import HeroCarousel from "./HeroCarousel";
import DataTable from "./DataTable";
import NewsCard from "./NewsCard";
import Quotation from "./Quotation";
import ContactDetails from "./ContactDetails";
import FeedbackForm from "./FeedbackForm";
import VideoPlayer from "./VideoPlayer";
import BackToTop from "./BackToTop";
import PageShell from "./biophoton/PageShell";
import SectionHeading from "./biophoton/SectionHeading";
import CtaButton from "./biophoton/CtaButton";
import EvidenceMaturityLabel from "./biophoton/EvidenceMaturityLabel";
import BiophotonNewsCard from "./biophoton/BiophotonNewsCard";
import ResearchCard from "./biophoton/ResearchCard";
import ResearcherCard from "./biophoton/ResearcherCard";
import PublicationCard from "./biophoton/PublicationCard";
import EmblaCarousel from "./biophoton/EmblaCarousel";

type Sx = { outline: string };
const SX: Sx = { outline: "3px solid red" };

const cases: Array<[string, (sx?: Sx) => ReactElement]> = [
  ["PageTitle", (sx) => <PageTitle title="T" breadcrumbs={[{ label: "Home", path: "/" }]} sx={sx} />],
  ["SectionTitle", (sx) => <SectionTitle sx={sx}>Heading</SectionTitle>],
  ["ContentSection", (sx) => <ContentSection heading="H" paragraphs={["One", "Two"]} sx={sx} />],
  [
    "SiteHeader",
    (sx) => <SiteHeader navItems={[{ label: "Home", path: "/" }]} currentPath="/" title="Site" sx={sx} />,
  ],
  [
    "SiteFooter",
    (sx) => (
      <SiteFooter
        contact={{ address: "1 Road", phone: "+91 1234", email: "a@b.org" }}
        relatedSites={[{ label: "Site", url: "https://example.org" }]}
        sx={sx}
      />
    ),
  ],
  ["ImageGallery", (sx) => <ImageGallery items={[{ src: "/a.png", caption: "A", alt: "A" }]} sx={sx} />],
  ["HeroCarousel", (sx) => <HeroCarousel slides={[{ imageSrc: "/a.png", alt: "A" }]} sx={sx} />],
  ["DataTable", (sx) => <DataTable columns={["a"]} rows={[["b"]]} sx={sx} />],
  ["NewsCard", (sx) => <NewsCard title="N" excerpt="E" sx={sx} />],
  ["Quotation", (sx) => <Quotation text="Q" attribution="Me" sx={sx} />],
  ["ContactDetails", (sx) => <ContactDetails address="1 Road" phone="+91 1234" email="a@b.org" sx={sx} />],
  ["FeedbackForm", (sx) => <FeedbackForm onSubmit={async () => undefined} sx={sx} />],
  ["VideoPlayer", (sx) => <VideoPlayer src="https://example.org/v.mp4" title="V" sx={sx} />],
  ["BackToTop", (sx) => <BackToTop visible onActivate={() => undefined} sx={sx} />],
  ["PageShell", (sx) => <PageShell title="T" sx={sx}>child</PageShell>],
  ["SectionHeading", (sx) => <SectionHeading title="S" sx={sx} />],
  ["CtaButton", (sx) => <CtaButton label="Go" to="/" sx={sx} />],
  ["EvidenceMaturityLabel", (sx) => <EvidenceMaturityLabel level={3} sx={sx} />],
  ["BiophotonNewsCard", (sx) => <BiophotonNewsCard title="N" date="2024" type="News" sx={sx} />],
  ["ResearchCard", (sx) => <ResearchCard title="R" description="D" sx={sx} />],
  ["ResearcherCard", (sx) => <ResearcherCard name="Dr X" sx={sx} />],
  [
    "PublicationCard",
    (sx) => <PublicationCard title="P" authors="A" year={2024} type="Article" sx={sx} />,
  ],
  ["EmblaCarousel", (sx) => <EmblaCarousel images={["/a.png"]} alt="A" sx={sx} />],
];

function html(el: ReactElement): string {
  const { container } = render(<MemoryRouter>{el}</MemoryRouter>);
  // React `useId` values (":r4:") differ between renders; normalise them.
  const out = container.innerHTML.replace(/:r[0-9a-z]+:/g, ":id:");
  cleanup();
  return out;
}

afterEach(() => cleanup());

describe("sx pass-through on reusable components", () => {
  it.each(cases)("%s applies a passed sx to its root element", (_name, make) => {
    const { container } = render(<MemoryRouter>{make(SX)}</MemoryRouter>);
    const root = container.firstElementChild as HTMLElement;
    expect(root).toBeTruthy();
    expect(getComputedStyle(root).outline).toContain("3px solid red");
  });

  it.each(cases)("%s renders the same HTML when sx is omitted or empty", (_name, make) => {
    const omitted = html(make());
    const empty = html(make({} as Sx));
    expect(empty).toBe(omitted);
    expect(omitted.length).toBeGreaterThan(0);
  });
});
