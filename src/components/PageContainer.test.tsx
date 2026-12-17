import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PageContainer from './PageContainer';

describe('PageContainer', () => {
  it('renders a MUI container with its children', () => {
    render(<PageContainer><p>hello</p></PageContainer>);
    const root = screen.getByText('hello').parentElement as HTMLElement;
    expect(root.className).toContain('MuiContainer-root');
    expect(root.className).not.toContain('MuiContainer-maxWidth');
  });

  it('applies a passed sx to the root element', () => {
    render(<PageContainer sx={{ outline: '3px solid red' }}><p>hello</p></PageContainer>);
    const root = screen.getByText('hello').parentElement as HTMLElement;
    expect(getComputedStyle(root).outline).toContain('3px solid red');
  });
});
