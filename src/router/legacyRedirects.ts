/**
 * Legacy WordPress paths mapped to their new routes (Requirements 4.8, 4.10).
 * Paths are written in their original form (leading and trailing slash). React Router
 * matches with or without the trailing slash, so both forms redirect.
 */
export interface LegacyRedirect {
  from: string;
  to: string;
}

export const legacyRedirects: LegacyRedirect[] = [
  { from: "/about-ssasr/", to: "/about" },
  { from: "/ssasr-team/", to: "/members" },
  { from: "/research-projects/", to: "/research-projects" },
  { from: "/tts-research-team/", to: "/research-team" },
  { from: "/publications/", to: "/publications" },
  { from: "/current-research/", to: "/current-research" },
  { from: "/biophoton-research-and-bpe-lab-setup/", to: "/biophoton-lab-setup" },
  { from: "/plant-electrophysiological-experiments/", to: "/plant-electrophysiology" },
  { from: "/polyhouse-construction/", to: "/polyhouse" },
  { from: "/photo-gallery/photomultiplier/", to: "/gallery" },
  { from: "/contact/", to: "/contact" },
  // Menu item whose target page was not found on the existing site (Requirement 4.10).
  {
    from: "/study-of-ultraweak-photon-emission-from-plant-under-abiotic-stresses/",
    to: "/current-research",
  },
];

/** Strips leading and trailing slashes so the path can be used as a child route path. */
export function toRoutePath(path: string): string {
  return path.replace(/^\/+|\/+$/g, "");
}
