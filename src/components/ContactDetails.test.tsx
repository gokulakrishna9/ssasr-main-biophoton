import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import ContactDetails from './ContactDetails';

describe('ContactDetails', () => {
  afterEach(() => vi.restoreAllMocks());

  it('renders address, phone and email links', () => {
    render(<ContactDetails address="1 Main St" phone="+91 12 345" email="a@b.org" />);
    expect(screen.getByText('1 Main St')).toBeTruthy();
    expect(screen.getByRole('link', { name: '+91 12 345' }).getAttribute('href')).toBe('tel:+9112345');
    expect(screen.getByRole('link', { name: 'a@b.org' }).getAttribute('href')).toBe('mailto:a@b.org');
  });
  it('logs an error but does not throw for missing fields', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<ContactDetails address="" phone="" email="" />)).not.toThrow();
    expect(spy).toHaveBeenCalled();
  });
});
