import { afterEach, describe, expect, it } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { useReducedMotion } from './useReducedMotion';

const original = window.matchMedia;
afterEach(() => {
  cleanup();
  window.matchMedia = original;
});

function Probe() {
  return <span data-testid="v">{String(useReducedMotion())}</span>;
}

function mockMatchMedia(initial: boolean) {
  const listeners = new Set<() => void>();
  const mql = {
    matches: initial,
    media: '(prefers-reduced-motion: reduce)',
    addEventListener: (_: string, l: () => void) => listeners.add(l),
    removeEventListener: (_: string, l: () => void) => listeners.delete(l),
  };
  window.matchMedia = (() => mql) as unknown as typeof window.matchMedia;
  return {
    set(value: boolean) {
      mql.matches = value;
      listeners.forEach((l) => l());
    },
  };
}

describe('useReducedMotion', () => {
  it('reports true when the media query matches', () => {
    mockMatchMedia(true);
    render(<Probe />);
    expect(screen.getByTestId('v')).toHaveTextContent('true');
  });

  it('reports false when it does not match', () => {
    mockMatchMedia(false);
    render(<Probe />);
    expect(screen.getByTestId('v')).toHaveTextContent('false');
  });

  it('follows live changes', () => {
    const mq = mockMatchMedia(false);
    render(<Probe />);
    act(() => mq.set(true));
    expect(screen.getByTestId('v')).toHaveTextContent('true');
    act(() => mq.set(false));
    expect(screen.getByTestId('v')).toHaveTextContent('false');
  });

  it('returns false when matchMedia is missing', () => {
    (window as unknown as { matchMedia?: unknown }).matchMedia = undefined;
    render(<Probe />);
    expect(screen.getByTestId('v')).toHaveTextContent('false');
  });
});
