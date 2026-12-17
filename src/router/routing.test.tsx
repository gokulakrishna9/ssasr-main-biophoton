import { afterEach, describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { routes } from './routes';
import { legacyRedirects } from './legacyRedirects';
import { navigationData } from '../data/navigation';
import type { NavItem } from '../data/types';
import { theme } from '../theme/theme';

afterEach(cleanup);

// jsdom's AbortSignal is not accepted by Node's native Request, which the router builds on every
// client-side navigation. Drop the signal from Request init so navigation works under jsdom.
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

const pagePaths = [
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
  render(
    <ThemeProvider theme={theme}>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
  return router;
}

const notFound = () => screen.queryByRole('heading', { name: 'Page Not Found' });

describe('routing', () => {
  it('defines a route for the 12 pages', () => {
    expect(pagePaths).toHaveLength(12);
  });

  it('every Navigation_Data path matches a defined route (not Not Found)', () => {
    const flatten = (items: NavItem[]): NavItem[] => items.flatMap((i) => [i, ...flatten(i.subItems ?? [])]);
    for (const { path } of flatten(navigationData)) {
      const router = renderAt(path);
      // BioPhoton section roots redirect to their first sub-page.
      if (/^\/biophoton\/[^/]+$/.test(path)) {
        expect(router.state.location.pathname.startsWith(path + '/')).toBe(true);
      } else {
        expect(router.state.location.pathname).toBe(path);
      }
      expect(notFound()).toBeNull();
      cleanup();
    }
  });

  it.each(pagePaths)('renders %s via direct URL', (path) => {
    const router = renderAt(path);
    expect(router.state.location.pathname).toBe(path);
    expect(notFound()).toBeNull();
    expect(screen.getAllByRole('heading').length).toBeGreaterThan(0);
  });

  it.each(pagePaths.filter((p) => p !== '/'))('renders %s via in-app navigation', (path) => {
    const router = renderAt('/');
    const link = screen
      .getAllByRole('link')
      .find((a) => a.getAttribute('href') === path);
    expect(link, `a link to ${path} exists on the Home page`).toBeTruthy();
    fireEvent.click(link!);
    expect(router.state.location.pathname).toBe(path);
    expect(notFound()).toBeNull();
  });

  it('programmatic navigation to each page route renders without Not Found', async () => {
    const router = renderAt('/');
    for (const path of pagePaths) {
      await act(async () => {
        await router.navigate(path);
      });
      expect(router.state.location.pathname).toBe(path);
      expect(notFound()).toBeNull();
    }
  });

  it.each(legacyRedirects.map((r) => [r.from, r.to]))(
    'legacy path %s redirects to %s',
    (from, to) => {
      for (const start of [from, from.replace(/\/$/, '')]) {
        const router = renderAt(start);
        // Legacy paths identical to a new route render in place (trailing slash is tolerated).
        expect(router.state.location.pathname.replace(/\/$/, '')).toBe(to);
        expect(notFound()).toBeNull();
        cleanup();
      }
    },
  );

  it('maps the unresolved menu item to /current-research', () => {
    const router = renderAt('/study-of-ultraweak-photon-emission-from-plant-under-abiotic-stresses/');
    expect(router.state.location.pathname).toBe('/current-research');
  });

  it('renders Not Found for an unknown path', () => {
    renderAt('/no-such-page');
    expect(notFound()).not.toBeNull();
  });
});
