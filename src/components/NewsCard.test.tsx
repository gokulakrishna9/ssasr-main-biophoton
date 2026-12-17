import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import NewsCard from './NewsCard';

describe('NewsCard', () => {
  afterEach(() => vi.restoreAllMocks());

  it('renders title, excerpt and a safe external link', () => {
    render(<NewsCard title="T" excerpt="E" link="https://example.com" />);
    expect(screen.getByText('T')).toBeTruthy();
    expect(screen.getByText('E')).toBeTruthy();
    const a = screen.getByRole('link', { name: 'Read more' });
    expect(a.getAttribute('href')).toBe('https://example.com');
    expect(a.getAttribute('rel')).toContain('noopener');
  });
  it('renders a Card root with its test id and an h3 title', () => {
    render(<NewsCard title="T" excerpt="E" />);
    const root = screen.getByTestId('news-card');
    expect(root.classList.contains('MuiCard-root')).toBe(true);
    expect(screen.getByRole('heading', { level: 3, name: 'T' })).toBeTruthy();
  });

  it('omits the link when none is given', () => {
    render(<NewsCard title="T" excerpt="E" />);
    expect(screen.queryByRole('link')).toBeNull();
  });
  it('logs an error but does not throw for an empty title', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<NewsCard title="" excerpt="E" />)).not.toThrow();
    expect(spy).toHaveBeenCalled();
  });
});
