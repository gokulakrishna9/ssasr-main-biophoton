import fs from 'node:fs';
import path from 'node:path';
import type { ComponentType } from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import fc from 'fast-check';
import { theme } from '../../theme/theme';
import facilities from '../../data/biophoton/facilities';
import news from '../../data/biophoton/news';
import publications from '../../data/biophoton/publications';
import researchAreas from '../../data/biophoton/researchAreas';
import BiophotonHomePage from '../../pages/biophoton/BiophotonHomePage';
import ResearchAreas from '../../pages/biophoton/ResearchAreas';
import FeaturedResearch from '../../pages/biophoton/FeaturedResearch';
import FacilityUPE from '../../pages/biophoton/FacilityUPE';
import FacilitiesImaging from '../../pages/biophoton/FacilitiesImaging';
import FacilitiesMolecularBiology from '../../pages/biophoton/FacilitiesMolecularBiology';
import NewsAndEventsAnnouncements from '../../pages/biophoton/NewsAndEventsAnnouncements';
import CollaborateAcademic from '../../pages/biophoton/CollaborateAcademic';

const srcRoot = path.resolve(import.meta.dirname, '..', '..');

interface ImageLike {
  src: string;
  copyrightCleared?: boolean;
}

function collectImages(value: unknown, out: ImageLike[] = []): ImageLike[] {
  if (Array.isArray(value)) {
    value.forEach((v) => collectImages(v, out));
  } else if (value && typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    if (typeof obj.src === 'string') out.push(obj as unknown as ImageLike);
    Object.values(obj).forEach((v) => collectImages(v, out));
  }
  return out;
}

const normalize = (src: string): string => {
  let s = src;
  try {
    s = new URL(src, 'http://localhost').pathname;
  } catch {
    // keep as is
  }
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

const allImages = [facilities, news, publications, researchAreas].flatMap((d) => collectImages(d));
const clearedSrcs = new Set(allImages.filter((i) => i.copyrightCleared === true).map((i) => normalize(i.src)));

// An image file is "uncleared" only if no cleared entry uses the same file.
const unclearedSrcs = [
  ...new Set(
    allImages
      .filter((i) => i.copyrightCleared !== true)
      .map((i) => normalize(i.src))
      .filter((s) => !clearedSrcs.has(s)),
  ),
];

function listFiles(dir: string): string[] {
  return fs
    .readdirSync(dir)
    .filter((f) => /\.(tsx?|jsx?)$/.test(f))
    .map((f) => path.join(dir, f));
}

function importSpecifiers(source: string): string[] {
  const specs: string[] = [];
  const re = /(?:import|export)\s+(?:[^'"]*?\s+from\s+)?['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(source)) !== null) specs.push(m[1] ?? m[2]);
  return specs;
}

function resolvedRelativeImports(file: string): string[] {
  return importSpecifiers(fs.readFileSync(file, 'utf8'))
    .filter((s) => s.startsWith('.'))
    .map((s) => path.resolve(path.dirname(file), s));
}

const isInside = (target: string, dir: string): boolean => {
  const rel = path.relative(dir, target);
  return rel !== '' && !rel.startsWith('..') && !path.isAbsolute(rel);
};

// Feature: ssasr-unified-site, uncleared images are never rendered
describe('copyright gating', () => {
  const pages: Record<string, ComponentType> = {
    BiophotonHomePage,
    ResearchAreas,
    FeaturedResearch,
    FacilityUPE,
    FacilitiesImaging,
    FacilitiesMolecularBiology,
    NewsAndEventsAnnouncements,
    CollaborateAcademic,
  };

  it('data contains at least one uncleared image to guard against', () => {
    expect(unclearedSrcs.length).toBeGreaterThan(0);
  });

  it('no rendered <img> uses an uncleared src', () => {
    fc.assert(
      fc.property(fc.constantFrom(...Object.keys(pages)), (name) => {
        const Page = pages[name];
        const { container, unmount } = render(
          <ThemeProvider theme={theme}>
            <MemoryRouter>
              <Page />
            </MemoryRouter>
          </ThemeProvider>,
        );
        const rendered = [...container.querySelectorAll('img')].map((img) => normalize(img.getAttribute('src') ?? ''));
        for (const src of rendered) {
          expect(unclearedSrcs).not.toContain(src);
        }
        unmount();
      }),
      { numRuns: 50 },
    );
  });
});

// Feature: ssasr-unified-site, BioPhoton pages do not import other BioPhoton pages
describe('pages/biophoton are independent of each other', () => {
  const pagesDir = path.join(srcRoot, 'pages', 'biophoton');
  const files = listFiles(pagesDir);

  it('finds page files', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it('no page imports another page', () => {
    fc.assert(
      fc.property(fc.constantFrom(...files), (file) => {
        const offending = resolvedRelativeImports(file).filter((t) => isInside(t, pagesDir));
        expect(offending).toEqual([]);
      }),
      { numRuns: 50 },
    );
  });
});

// Feature: ssasr-unified-site, BioPhoton components do not import data
describe('components/biophoton do not import from data', () => {
  const uiDir = path.join(srcRoot, 'components', 'biophoton');
  const dataDir = path.join(srcRoot, 'data');
  const files = listFiles(uiDir);

  it('finds component files', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it('no component imports from src/data', () => {
    fc.assert(
      fc.property(fc.constantFrom(...files), (file) => {
        const offending = resolvedRelativeImports(file).filter((t) => t === dataDir || isInside(t, dataDir));
        expect(offending).toEqual([]);
      }),
      { numRuns: 50 },
    );
  });
});
