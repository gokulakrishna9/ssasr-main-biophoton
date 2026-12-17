import { describe, it, expect } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import fc from 'fast-check';
import SiteHeader from '../components/SiteHeader';
import type { NavItem } from '../data/types';

function Shell({ items }: { items: NavItem[] }) {
  const { pathname } = useLocation();
  return (
    <>
      <SiteHeader navItems={items} currentPath={pathname} />
      <Routes>
        {items.map((item, i) => (
          <Route key={item.path} path={item.path} element={<main data-testid="page">page-{i}</main>} />
        ))}
      </Routes>
    </>
  );
}

const segment = fc.stringMatching(/^[a-z][a-z0-9]{0,8}$/);

const navItemsArb = fc
  .uniqueArray(segment, { minLength: 1, maxLength: 8 })
  .map((segs) => segs.map((s, i): NavItem => ({ label: `Item ${i} ${s}`, path: `/${s}` })));

describe('Navigation round trip', () => {
  // Feature: ssasr-react-website, Property 12: Navigation round trip
  // **Validates: Requirements 9.8**
  it('selecting a menu item displays the page registered for its path', () => {
    fc.assert(
      fc.property(navItemsArb, fc.nat({ max: 50 }), fc.nat({ max: 50 }), (items, a, b) => {
        const startIdx = a % items.length;
        const targetIdx = b % items.length;
        const { getByRole, getByTestId, unmount } = render(
          <MemoryRouter initialEntries={[items[startIdx].path]}>
            <Shell items={items} />
          </MemoryRouter>,
        );
        expect(getByTestId('page').textContent).toBe(`page-${startIdx}`);
        fireEvent.click(getByRole('link', { name: items[targetIdx].label }));
        expect(getByTestId('page').textContent).toBe(`page-${targetIdx}`);
        unmount();
        cleanup();
      }),
      { numRuns: 100 },
    );
  });
});
