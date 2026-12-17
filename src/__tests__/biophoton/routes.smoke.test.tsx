import { format } from 'node:util';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { routes } from '../../router/routes';
import { theme } from '../../theme/theme';
import navigationSections, { BIOPHOTON_BASE } from '../../data/biophoton/navigation';

// jsdom's AbortSignal is not accepted by Node's native Request, which the router builds on every
// client-side navigation (e.g. a redirect). Drop the signal so navigation works under jsdom.
const NativeRequest = globalThis.Request;
class JsdomSafeRequest extends NativeRequest {
  constructor(input: RequestInfo | URL, init?: RequestInit) {
    if (init && 'signal' in init) {
      const { signal: _signal, ...rest } = init;
      super(input, rest);
    } else {
      super(input, init);
    }
  }
}
globalThis.Request = JsdomSafeRequest as typeof Request;

// jsdom does not implement window.scrollTo, which ScrollToTop calls on every navigation.
beforeAll(() => {
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});

const biophotonPaths = [BIOPHOTON_BASE, ...navigationSections.flatMap((s) => s.items.map((i) => i.path))];
const legacyPaths = [
  '/',
  '/about',
  '/members',
  '/research-projects',
  '/research-team',
  '/publications',
  '/current-research',
  '/biophoton-lab-setup',
  '/plant-electrophysiology',
  '/polyhouse',
  '/gallery',
  '/contact',
];

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const result = render(
    <ThemeProvider theme={theme}>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
  return { router, ...result };
}

const notFound = (container: HTMLElement) => /page not found/i.test(container.textContent ?? '');

/** Collects every absolute path registered in a route tree. */
function collectPaths(list: RouteObject[], prefix = ''): string[] {
  return list.flatMap((r) => {
    const own = r.path ? `${prefix.replace(/\/$/, '')}/${r.path.replace(/^\//, '')}` : prefix;
    const children = r.children ? collectPaths(r.children, own) : [];
    return r.path && !r.index && !r.children ? [own, ...children] : children;
  });
}

describe('route table', () => {
  it('registers no path twice', () => {
    const paths = collectPaths(routes).filter((p) => p !== '/*' && !p.endsWith('/*'));
    const seen = new Set<string>();
    const duplicates = paths.filter((p) => (seen.has(p) ? true : (seen.add(p), false)));
    expect(duplicates).toEqual([]);
  });

  it('keeps the four overlapping paths on the main-app pages', () => {
    for (const p of ['/about', '/research-projects', '/publications', '/contact']) {
      const { router, container } = renderAt(p);
      expect(router.state.location.pathname).toBe(p);
      expect(container.querySelector('[href^="/biophoton"]')).not.toBeNull(); // shared header with BioPhoton menu
      expect(notFound(container)).toBe(false);
      cleanup();
    }
  });
});

describe('route smoke test: every page renders through the real router', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    cleanup();
  });

  it.each([...legacyPaths, ...biophotonPaths])('%s renders a heading without React errors or not-found', (p) => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = renderAt(p);
    expect(errorSpy.mock.calls.map((c) => format(...c).split('\n')[0])).toEqual([]);
    expect(notFound(container)).toBe(false);
    expect(container.querySelector('h1, h2, h3, h4')).not.toBeNull();
    for (const img of container.querySelectorAll('img')) {
      expect(img.getAttribute('alt') || '').not.toBe('');
    }
  });

  it('section roots redirect to their first sub-page', () => {
    for (const section of navigationSections.filter((s) => s.items.length > 0)) {
      const { router, unmount } = renderAt(section.path);
      expect(router.state.location.pathname).toBe(section.items[0].path);
      unmount();
    }
  });

  it('an unknown BioPhoton path renders the shared Not Found page', () => {
    const { container } = renderAt(`${BIOPHOTON_BASE}/no/such/page`);
    expect(notFound(container)).toBe(true);
  });

  it('marks the BioPhoton menu item as current on a BioPhoton route', () => {
    const { container } = renderAt(`${BIOPHOTON_BASE}/about/history`);
    const current = container.querySelector(`nav a[href="${BIOPHOTON_BASE}"][aria-current]`);
    expect(current).not.toBeNull();
  });
});
