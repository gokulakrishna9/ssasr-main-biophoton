import type { NavItem } from "./types";
import biophotonSections, { BIOPHOTON_BASE } from "./biophoton/navigation";

/** BioPhoton menu: home page at /biophoton, then one sub-menu per section with its sub-pages. */
const biophotonNav: NavItem = {
  label: "BioPhoton Research",
  path: BIOPHOTON_BASE,
  activePrefix: BIOPHOTON_BASE,
  subItems: biophotonSections
    .filter((section) => section.items.length > 0)
    .map((section) => ({
      label: section.label,
      path: section.path,
      subItems: section.items.map((item) => ({ label: item.label, path: item.path })),
    })),
};

export const navigationData: NavItem[] = [
  { label: "Home", path: "/" },
  { label: "About SSASR", path: "/about" },
  { label: "Members/Patrons", path: "/members" },
  { label: "Research Projects", path: "/research-projects" },
  { label: "Research Team", path: "/research-team" },
  { label: "Publications", path: "/publications" },
  {
    label: "Current Research",
    path: "/current-research",
    subItems: [
      { label: "Biophoton Research and BPE Lab Setup", path: "/biophoton-lab-setup" },
      { label: "Plant Electrophysiological Experiments", path: "/plant-electrophysiology" },
      { label: "Polyhouse Construction", path: "/polyhouse" },
      // The original menu item has no target page (href="#"); it resolves to Current Research.
      {
        label: "Study of Ultraweak Photon Emission from plant under abiotic stresses",
        path: "/current-research",
      },
    ],
  },
  biophotonNav,
  { label: "Contact Us", path: "/contact" },
];
