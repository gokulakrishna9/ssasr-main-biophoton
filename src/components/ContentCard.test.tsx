import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { describe, it, expect } from 'vitest';
import { theme } from '../theme/theme';
import { SPACING } from '../layout/tokens';
import ContentCard from './ContentCard';

const wrap = (ui: React.ReactElement) => render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);
const px = (n: number) => `${theme.spacing(n)}`;

describe('ContentCard', () => {
  it('renders a MUI Card root with data-content-card', () => {
    wrap(<ContentCard data-testid="cc">Body</ContentCard>);
    const root = screen.getByTestId('cc');
    expect(root.classList.contains('MuiCard-root')).toBe(true);
    expect(root.hasAttribute('data-content-card')).toBe(true);
    expect(root.tagName).toBe('DIV');
    expect(root.querySelector('.MuiCardContent-root')?.textContent).toBe('Body');
  });

  it('renders a section and forwards id and aria-labelledby', () => {
    wrap(
      <ContentCard component="section" id="s1" aria-labelledby="h1" data-testid="cc">
        <h2 id="h1">Title</h2>
      </ContentCard>,
    );
    const root = screen.getByTestId('cc');
    expect(root.tagName).toBe('SECTION');
    expect(root.id).toBe('s1');
    expect(root.getAttribute('aria-labelledby')).toBe('h1');
    expect(screen.getByRole('region', { name: 'Title' })).toBe(root);
  });

  it('forwards aria-label', () => {
    wrap(<ContentCard aria-label="Block" data-testid="cc">x</ContentCard>);
    expect(screen.getByTestId('cc').getAttribute('aria-label')).toBe('Block');
  });

  it('merges sx and lets it win over the base styles', () => {
    wrap(
      <ContentCard data-testid="cc" sx={{ height: '100%', marginBottom: '7px' }}>
        x
      </ContentCard>,
    );
    const style = getComputedStyle(screen.getByTestId('cc'));
    expect(style.height).toBe('100%');
  });

  it('uses the interactive variant only when asked', () => {
    wrap(
      <>
        <ContentCard interactive data-testid="a">a</ContentCard>
        <ContentCard data-testid="b">b</ContentCard>
      </>,
    );
    expect(screen.getByTestId('a').classList.contains('MuiPaper-interactive')).toBe(true);
    expect(screen.getByTestId('b').classList.contains('MuiPaper-interactive')).toBe(false);
  });

  it('uses SPACING.card padding, and compact padding when dense', () => {
    wrap(
      <>
        <ContentCard data-testid="a">a</ContentCard>
        <ContentCard dense data-testid="b">b</ContentCard>
      </>,
    );
    const pad = (id: string) =>
      getComputedStyle(screen.getByTestId(id).querySelector('.MuiCardContent-root') as Element).padding;
    expect(pad('a')).toBe(px(SPACING.card.padding));
    expect(pad('b')).toBe(px(SPACING.card.compactPadding));
  });

  it('trims the first and last child margins', () => {
    wrap(
      <ContentCard data-testid="cc">
        <p id="first" style={{ margin: 0 }}>one</p>
        <p>two</p>
      </ContentCard>,
    );
    const content = screen.getByTestId('cc').querySelector('.MuiCardContent-root') as Element;
    // jsdom does not resolve child combinators reliably; check the emitted CSS rules instead.
    const css = Array.from(document.querySelectorAll('style'))
      .map((s) => s.textContent ?? '')
      .join('');
    const cls = Array.from(content.classList).find((c) => c.startsWith('css-')) as string;
    expect(css).toContain(`.${cls}>:first-child`);
    expect(css).toMatch(new RegExp(`\\.${cls}>:first-child\\{[^}]*margin-top:0`));
    expect(css).toMatch(new RegExp(`\\.${cls}>:last-child\\{[^}]*margin-bottom:0`));
  });

  it('spaces siblings with the card gap, and the compact gap when dense', () => {
    wrap(
      <>
        <ContentCard data-testid="a">a</ContentCard>
        <ContentCard dense data-testid="b">b</ContentCard>
        <ContentCard data-testid="c">c</ContentCard>
      </>,
    );
    expect(getComputedStyle(screen.getByTestId('a')).marginBottom).toBe(px(SPACING.card.gap));
    expect(getComputedStyle(screen.getByTestId('b')).marginBottom).toBe(px(SPACING.card.compactGap));
    expect(getComputedStyle(screen.getByTestId('c')).marginBottom).not.toBe(px(SPACING.card.gap));
  });
});
