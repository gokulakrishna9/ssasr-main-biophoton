import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Quotation from './Quotation';

describe('Quotation', () => {
  it('renders text and attribution', () => {
    render(<Quotation text="Be the change" attribution="Someone" />);
    expect(screen.getByText('Be the change')).toBeTruthy();
    expect(screen.getByText('Someone')).toBeTruthy();
  });
});
