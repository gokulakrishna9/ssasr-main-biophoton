// Validates: Requirements 1.1, 1.4, 1.5, 1.6, 1.8, 12.4, 12.5
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { routes } from '../router/routes';
import { theme } from '../theme/theme';
import inventory from '../../scripts/layout-inventory.json';

// jsdom's AbortSignal is not accepted by Node's native Request, which the router builds on
// client-side navigation. Drop the signal so navigation works under jsdom.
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

beforeAll(() => {
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
});
afterEach(cleanup);

const BLOCK_SELECTOR = 'p, h2, h3, h4, h5, h6, table, form, img, video, iframe, ul, ol, address, dl';
const CARD_SELECTOR = '[data-content-card], .MuiCard-root, .MuiPaper-outlined';
const paths = [...Object.keys(inventory), '/no-such-page'];

function label(el: Element): string {
  return `<${el.tagName.toLowerCase()}> "${(el.textContent ?? '').trim().slice(0, 40)}"`;
}

describe('content cards coverage', () => {
  it.each(paths)('route %s: every content block is in a card or exempt', (path) => {
    const router = createMemoryRouter(routes, { initialEntries: [path] });
    const { container } = render(
      <ThemeProvider theme={theme}>
        <RouterProvider router={router} />
      </ThemeProvider>,
    );

    const problems: string[] = [];

    for (const el of Array.from(container.querySelectorAll('[data-card-exempt]'))) {
      if (!(el.getAttribute('data-card-exempt') ?? '').trim()) {
        problems.push(`empty data-card-exempt on ${label(el)}`);
      }
    }

    const blocks = new Set<Element>();
    container.querySelectorAll('main').forEach((main) => {
      main.querySelectorAll(BLOCK_SELECTOR).forEach((el) => blocks.add(el));
    });
    for (const el of blocks) {
      const covered = el.closest(CARD_SELECTOR) || el.closest('[data-card-exempt]');
      if (!covered) problems.push(`not in a card: ${label(el)}`);
    }

    container.querySelectorAll(CARD_SELECTOR).forEach((card) => {
      if (card.parentElement?.closest(CARD_SELECTOR)) problems.push(`nested card: ${label(card)}`);
    });

    expect(problems, `${path}\n${problems.join('\n')}`).toEqual([]);
  }, 30000);
});
