import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderApp } from '../__tests__/helpers/router';
import { isFloatingBackPath } from './BackButton';

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
});

const backButton = () => screen.queryByTestId('back-button');

describe('BackButton visibility', () => {
  it.each(['/about', '/biophoton/about/history', '/', '/biophoton', '/no-such-page'])(
    'is hidden on a direct entry at %s',
    async (path) => {
      await renderApp(path, { direct: true });
      expect(backButton()).toBeNull();
    },
  );

  it('leaves no empty element where it would be on a direct entry', async () => {
    await renderApp('/about', { direct: true });
    const h1 = screen.getByRole('heading', { level: 1 });
    expect(h1.parentElement?.children).toHaveLength(1);
  });

  it('is shown after navigating from one page to another', async () => {
    const { router } = await renderApp('/about', { direct: false });
    expect(router.state.location.pathname).toBe('/about');
    expect(screen.getAllByTestId('back-button')).toHaveLength(1);
  });

  it('returns to the previous page and disappears on the first entry', async () => {
    const { router } = await renderApp('/about', { direct: false });
    await userEvent.click(screen.getByTestId('back-button'));
    await waitFor(() => expect(router.state.location.pathname).toBe('/'));
    expect(backButton()).toBeNull();
  });

  it('steps back one entry per click through several pages', async () => {
    const { router, go } = await renderApp('/about', { direct: false });
    await go('/members');
    await go('/gallery');
    await userEvent.click(screen.getByTestId('back-button'));
    await waitFor(() => expect(router.state.location.pathname).toBe('/members'));
    await userEvent.click(screen.getByTestId('back-button'));
    await waitFor(() => expect(router.state.location.pathname).toBe('/about'));
    await userEvent.click(screen.getByTestId('back-button'));
    await waitFor(() => expect(router.state.location.pathname).toBe('/'));
    expect(backButton()).toBeNull();
  });

  it('is hidden when the first entry of the visit is a redirect', async () => {
    const { router } = await renderApp('/biophoton/about', { direct: true });
    expect(router.state.location.pathname).toBe('/biophoton/about/about-ssasr');
    expect(backButton()).toBeNull();
  });

  it('is shown when a redirect is reached from another page, and goes back to that page', async () => {
    const { router } = await renderApp('/biophoton/about', { direct: false });
    expect(router.state.location.pathname).toBe('/biophoton/about/about-ssasr');
    expect(screen.getAllByTestId('back-button')).toHaveLength(1);
    await userEvent.click(screen.getByTestId('back-button'));
    await waitFor(() => expect(router.state.location.pathname).toBe('/'));
  });

  it('follows the same rule on the not-found page', async () => {
    await renderApp('/no-such-page', { direct: false });
    expect(screen.getAllByTestId('back-button')).toHaveLength(1);
  });
});

describe('BackButton markup', () => {
  it('has the accessible name "Go back", visible text "Back", and is a native button', async () => {
    await renderApp('/about', { direct: false });
    const button = screen.getByRole('button', { name: 'Go back' });
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveTextContent('Back');
  });

  it('hides the "Back" text below sm (arrow only) and keeps the "Go back" name', async () => {
    await renderApp('/about', { direct: false });
    const button = screen.getByRole('button', { name: 'Go back' });
    const label = button.querySelector('[data-back-label]');
    expect(label).toHaveTextContent('Back');
    expect(button.querySelector('svg')).not.toBeNull();
    const css = [...document.querySelectorAll('style')]
      .map((s) => (s.textContent ?? '') + [...((s as HTMLStyleElement).sheet?.cssRules ?? [])].map((r) => r.cssText).join(''))
      .join('\n')
      .replace(/\s+/g, '');
    // A rule inside the below-sm media query hides the label of this button.
    const hidden = [...button.classList].some((c) =>
      new RegExp(`@media\\(max-width:599\\.95px\\)\\{[^@]*\\.${c}\\[data-back-label\\]\\{display:none`).test(css),
    );
    expect(hidden, 'label hidden below sm').toBe(true);
  });

  it('comes before the breadcrumb links in the tab order and inside the title bar', async () => {
    await renderApp('/about', { direct: false });
    const button = screen.getByTestId('back-button');
    const crumb = screen.getByRole('navigation', { name: 'breadcrumb' });
    expect(button.compareDocumentPosition(crumb) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(button.closest('section')).toContainElement(crumb);
    expect(button).toHaveAttribute('data-placement', 'inline');
  });

  it('uses the floating placement on the home pages', async () => {
    const { go } = await renderApp('/about', { direct: false });
    await go('/');
    expect(screen.getByTestId('back-button')).toHaveAttribute('data-placement', 'floating');
    await go('/biophoton');
    expect(screen.getByTestId('back-button')).toHaveAttribute('data-placement', 'floating');
    await go('/members');
    expect(screen.getByTestId('back-button')).toHaveAttribute('data-placement', 'inline');
  });

  it('is operable from the keyboard', async () => {
    const { router } = await renderApp('/about', { direct: false });
    screen.getByTestId('back-button').focus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(router.state.location.pathname).toBe('/'));
  });
});

describe('isFloatingBackPath', () => {
  it.each([
    ['/', true],
    ['/biophoton', true],
    ['/biophoton/', true],
    ['/about', false],
    ['/biophoton/about', false],
  ])('%s -> %s', (path, expected) => {
    expect(isFloatingBackPath(path)).toBe(expected);
  });
});
