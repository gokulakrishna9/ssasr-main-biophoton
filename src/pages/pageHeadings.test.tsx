// Validates: Requirements 9.6 — each page renders its heading when routed.
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import theme from '../theme/theme';
import { routes } from '../router/routes';
import { welcomeTitle } from '../data/home';

window.scrollTo = (() => {}) as typeof window.scrollTo;

afterEach(cleanup);

function renderApp(router: ReturnType<typeof createMemoryRouter>) {
  return render(
    <ThemeProvider theme={theme}>
      <RouterProvider router={router} />
    </ThemeProvider>,
  );
}

const pages: Array<[string, string]> = [
  ['/', welcomeTitle],
  ['/about', 'About SSASR'],
  ['/members', 'Members/Patrons'],
  ['/research-projects', 'Research Projects'],
  ['/research-team', 'Research Team'],
  ['/publications', 'Publications'],
  ['/current-research', 'Current Research'],
  ['/biophoton-lab-setup', 'Biophoton Research and BPE Lab Setup'],
  ['/plant-electrophysiology', 'Plant Electrophysiological Experiments'],
  ['/polyhouse', 'Polyhouse Construction'],
  ['/gallery', 'Photo Gallery'],
  ['/contact', 'Contact'],
  ['/no-such-page', 'Page Not Found'],
];

describe('page headings', () => {
  it.each(pages)('route %s renders heading "%s"', (path, heading) => {
    const router = createMemoryRouter(routes, { initialEntries: [path] });
    renderApp(router);
    expect(screen.getByRole('heading', { level: 1, name: heading })).toBeTruthy();
  });
});

describe('restructured page layout (rows keep headings and test ids)', () => {
  it('Home keeps its section headings, news items, and research links band', () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/'] });
    renderApp(router);
    for (const name of ['News and Events', 'Photo Gallery', 'Videos']) {
      expect(screen.getByRole('heading', { name })).toBeTruthy();
    }
    expect(screen.getAllByTestId('news-item').length).toBeGreaterThan(0);
    const band = screen.getByTestId('research-links');
    expect(band.querySelectorAll('a').length).toBe(3);
  });

  it('Gallery keeps the Photos and Videos section headings', () => {
    const router = createMemoryRouter(routes, { initialEntries: ['/gallery'] });
    renderApp(router);
    expect(screen.getByRole('heading', { level: 2, name: 'Photos' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: 'Videos' })).toBeTruthy();
  });
});
