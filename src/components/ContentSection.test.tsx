import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import ContentSection from './ContentSection';

describe('ContentSection', () => {
  it('renders heading and paragraphs', () => {
    render(<ContentSection heading="Head" paragraphs={['one', 'two']} />);
    expect(screen.getByRole('heading', { name: 'Head' })).toBeTruthy();
    expect(screen.getByText('one')).toBeTruthy();
    expect(screen.getByText('two')).toBeTruthy();
  });
  it('renders without error for empty paragraphs and no heading', () => {
    const { container } = render(<ContentSection paragraphs={[]} />);
    expect(container.querySelector('section')).not.toBeNull();
    expect(screen.queryByRole('heading')).toBeNull();
  });
  it('defaults to one column limited to 100ch', () => {
    const { container } = render(<ContentSection paragraphs={['a']} />);
    const style = getComputedStyle(container.querySelector('section')!);
    expect(style.maxWidth).toBe('100ch');
  });
  it('applies the columns prop as a responsive column count', () => {
    const { container } = render(
      <ContentSection paragraphs={['a']} columns={{ xs: 1, lg: 2 }} />,
    );
    const section = container.querySelector('section')!;
    expect(getComputedStyle(section).maxWidth).toBe('none');
  });
});
