import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { useCanGoBack } from './useCanGoBack';

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '');
});

function Probe() {
  return <span data-testid="v">{String(useCanGoBack())}</span>;
}

function result(state: unknown): string {
  window.history.replaceState(state, '');
  render(
    <MemoryRouter>
      <Probe />
    </MemoryRouter>,
  );
  return screen.getByTestId('v').textContent ?? '';
}

describe('useCanGoBack', () => {
  it('is false when idx is 0', () => {
    expect(result({ idx: 0 })).toBe('false');
  });

  it('is true when idx is greater than 0', () => {
    expect(result({ idx: 1 })).toBe('true');
    cleanup();
    expect(result({ idx: 5 })).toBe('true');
  });

  it('is false when the history state is null', () => {
    expect(result(null)).toBe('false');
  });

  it('is false when idx is missing or not a number', () => {
    expect(result({})).toBe('false');
    cleanup();
    expect(result({ idx: '2' })).toBe('false');
  });
});
