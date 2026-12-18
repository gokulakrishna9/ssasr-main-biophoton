import { afterEach, describe, it } from 'vitest';
import { cleanup, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import fc from 'fast-check';
import { renderApp } from './helpers/router';
import biophotonSections from '../data/biophoton/navigation';

// Every page route (no redirects, no home pages): the main-app pages and every BioPhoton sub-page.
// The BioPhoton paths come from the navigation data, so a new page is covered automatically.
const mainPaths = [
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
const biophotonPaths = biophotonSections.flatMap((s) => s.items.map((i) => i.path));
const pagePaths = [...mainPaths, ...biophotonPaths];

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
});

const buttons = () => screen.queryAllByTestId('back-button');

describe('Back button over every route', () => {
  it('covers the main-app pages and all BioPhoton sub-pages', () => {
    if (pagePaths.length < 11 + 40) throw new Error(`expected many routes, got ${pagePaths.length}`);
  });

  it('P1: a direct entry renders no Back button', async () => {
    await fc.assert(
      fc.asyncProperty(fc.constantFrom(...pagePaths), async (path) => {
        cleanup();
        await renderApp(path, { direct: true });
        return buttons().length === 0;
      }),
      { numRuns: 20 },
    );
  }, 120_000);

  it('P2: navigating from / renders exactly one Back button, and it returns to /', async () => {
    await fc.assert(
      fc.asyncProperty(fc.constantFrom(...pagePaths), async (path) => {
        cleanup();
        const { router } = await renderApp(path, { direct: false });
        if (router.state.location.pathname !== path) return false;
        if (buttons().length !== 1) return false;
        await userEvent.click(buttons()[0]);
        await waitFor(() => {
          if (router.state.location.pathname !== '/') throw new Error('not back yet');
        });
        return true;
      }),
      { numRuns: 12 },
    );
  }, 120_000);

  it('P3: k Back clicks after k in-site navigations end on the first page with no Back button', async () => {
    await fc.assert(
      fc.asyncProperty(
        fc.array(fc.constantFrom(...mainPaths), { minLength: 1, maxLength: 5 }),
        async (sequence) => {
          cleanup();
          const { router, go } = await renderApp('/', { direct: true });
          for (const path of sequence) await go(path);
          for (let i = 0; i < sequence.length; i += 1) {
            if (buttons().length !== 1) return false;
            await userEvent.click(buttons()[0]);
            await waitFor(() => {
              if (window.history.state?.idx !== sequence.length - i - 1) throw new Error('not back yet');
            });
          }
          return router.state.location.pathname === '/' && buttons().length === 0;
        },
      ),
      { numRuns: 8 },
    );
  }, 120_000);
});
