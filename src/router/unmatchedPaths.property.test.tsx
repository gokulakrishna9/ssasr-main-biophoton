import { afterEach, describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { cleanup, render, screen } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { routes } from './routes';
import { theme } from '../theme/theme';

// Feature: ssasr-react-website, Property 2: Unmatched paths render the Not Found page
// **Validates: Requirements 4.5**

afterEach(cleanup);

// Every defined route and legacy path uses lowercase words; a leading "zz-" segment never matches.
const segment = fc.stringMatching(/^[a-z0-9_-]{1,10}$/);
const unmatchedPath = fc
  .tuple(segment, fc.array(segment, { maxLength: 3 }))
  .map(([first, rest]) => '/' + ['zz-' + first, ...rest].join('/'));

describe('Property 2: unmatched paths render the Not Found page', () => {
  it('renders NotFoundPage with a link to Home for any unmatched path', () => {
    fc.assert(
      fc.property(unmatchedPath, (path) => {
        const router = createMemoryRouter(routes, { initialEntries: [path] });
        render(
          <ThemeProvider theme={theme}>
            <RouterProvider router={router} />
          </ThemeProvider>,
        );
        expect(screen.getByRole('heading', { name: 'Page Not Found' })).toBeTruthy();
        const link = screen.getByRole('link', { name: 'Return to Home' });
        expect(link.getAttribute('href')).toBe('/');
        cleanup();
      }),
      { numRuns: 100 },
    );
  });
});
