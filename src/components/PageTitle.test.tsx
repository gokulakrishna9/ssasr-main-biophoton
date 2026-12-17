import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import PageTitle from './PageTitle';

describe('PageTitle', () => {
  it('renders an h1 and breadcrumb trail with Home link and current page', () => {
    render(
      <MemoryRouter>
        <PageTitle title="About" breadcrumbs={[{ label: 'Home', path: '/' }, { label: 'About' }]} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'About' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Home' }).getAttribute('href')).toBe('/');
    const nav = screen.getByRole('navigation', { name: 'breadcrumb' });
    expect(nav.querySelector('[aria-current="page"]')?.textContent).toBe('About');
  });
  it('renders with empty breadcrumbs', () => {
    render(
      <MemoryRouter>
        <PageTitle title="T" breadcrumbs={[]} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'T' })).toBeTruthy();
  });
});
