import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Link } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import fc from 'fast-check';
import PageTransition, { pageEnter } from './PageTransition';
import { MOTION } from '../layout/tokens';
import { theme } from '../theme/theme';

const originalMatchMedia = window.matchMedia;
afterEach(() => {
  cleanup();
  window.matchMedia = originalMatchMedia;
});

function mockReduced(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: reduce && query.includes('prefers-reduced-motion'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
    onchange: null,
  })) as unknown as typeof window.matchMedia;
}

function renderAt(path: string) {
  return render(
    <ThemeProvider theme={theme}>
      <MemoryRouter initialEntries={[path]}>
        <Link to="/a">a</Link>
        <Link to="/a?x=1">a-query</Link>
        <Link to="/a#frag">a-hash</Link>
        <Link to="/b">b</Link>
        <PageTransition>
          <p>content</p>
        </PageTransition>
      </MemoryRouter>
    </ThemeProvider>,
  );
}

const wrapper = () => document.querySelector('[data-page-transition]') as HTMLElement;

describe('PageTransition', () => {
  it('uses the theme duration and stays within 300ms', () => {
    expect(theme.transitions.duration.short).toBe(250);
    expect(theme.transitions.duration.short).toBeLessThanOrEqual(300);
  });

  it('slides by MOTION.pageShiftPx (at most 16px) and animates only opacity and transform', () => {
    expect(MOTION.pageShiftPx).toBeLessThanOrEqual(16);
    const css = pageEnter.styles.replace(/\s+/g, ' ');
    expect(css).toContain(`translateY(${MOTION.pageShiftPx}px)`);
    const props = [...css.matchAll(/([a-z-]+)\s*:/g)].map((m) => m[1]);
    expect(new Set(props)).toEqual(new Set(['opacity', 'transform']));
  });

  it('marks the animation on when motion is allowed and off under reduced motion', () => {
    mockReduced(false);
    renderAt('/a');
    expect(wrapper()).toHaveAttribute('data-page-transition', 'on');
    cleanup();
    mockReduced(true);
    renderAt('/a');
    expect(wrapper()).toHaveAttribute('data-page-transition', 'off');
  });

  it('applies the animation, with a 250ms duration, only when motion is allowed', () => {
    // jsdom does not compute the `animation` shorthand, so read the CSS emotion injected for the wrapper.
    const cssFor = (el: HTMLElement) => {
      const classes = [...el.classList];
      const all = [...document.querySelectorAll('style')].map((s) => s.textContent ?? '').join('\n');
      return classes.map((c) => all.split('}').filter((r) => r.includes(`.${c}`)).join('}')).join('\n');
    };
    mockReduced(false);
    renderAt('/a');
    expect(cssFor(wrapper())).toMatch(/animation:[^;]*250ms[^;]*backwards/);
    cleanup();
    mockReduced(true);
    renderAt('/a');
    expect(cssFor(wrapper())).not.toContain('animation');
  });

  it('remounts on a pathname change and not on a query or hash change', async () => {
    renderAt('/a');
    const first = wrapper();
    await userEvent.click(document.querySelector('a[href="/a?x=1"]') as HTMLElement);
    expect(wrapper()).toBe(first);
    await userEvent.click(document.querySelector('a[href="/a#frag"]') as HTMLElement);
    expect(wrapper()).toBe(first);
    await userEvent.click(document.querySelector('a[href="/b"]') as HTMLElement);
    expect(wrapper()).not.toBe(first);
  });

  it('property: the node is kept exactly when the pathname stays the same', async () => {
    const targets = [
      { href: '/a', same: true },
      { href: '/a?x=1', same: true },
      { href: '/a#frag', same: true },
      { href: '/b', same: false },
    ];
    await fc.assert(
      fc.asyncProperty(fc.constantFrom(...targets), async ({ href, same }) => {
        cleanup();
        renderAt('/a');
        const before = wrapper();
        await userEvent.click(document.querySelector(`a[href="${href}"]`) as HTMLElement);
        return (wrapper() === before) === same;
      }),
      { numRuns: 12 },
    );
  });
});
