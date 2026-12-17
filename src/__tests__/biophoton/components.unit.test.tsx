import type { ReactElement } from 'react';
import { render, screen } from '@testing-library/react';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../theme/theme';
import ResearcherCard from '../../components/biophoton/ResearcherCard';
import PublicationCard from '../../components/biophoton/PublicationCard';
import ResearchCard from '../../components/biophoton/ResearchCard';
import BiophotonNewsCard from '../../components/biophoton/BiophotonNewsCard';
import EvidenceMaturityLabel from '../../components/biophoton/EvidenceMaturityLabel';
import type { EvidenceLevel } from '../../components/biophoton/EvidenceMaturityLabel';

const wrap = (ui: ReactElement) => render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>);

describe('ResearcherCard', () => {
  it('links ORCID to orcid.org', () => {
    wrap(<ResearcherCard name="Ada Lovelace" orcid="0000-0002-9953-543X" />);
    const link = screen.getByRole('link', { name: /ORCID/ });
    expect(link).toHaveAttribute('href', 'https://orcid.org/0000-0002-9953-543X');
  });

  it('shows initials from first and last word when no photo', () => {
    const { container } = wrap(<ResearcherCard name="Prabhakar Venkata Gouripeddi" />);
    expect(container.querySelector('.MuiAvatar-root')).toHaveTextContent('PG');
    expect(container.querySelector('img')).toBeNull();
  });

  it('uses a single letter for a one-word name', () => {
    const { container } = wrap(<ResearcherCard name="plato" />);
    expect(container.querySelector('.MuiAvatar-root')).toHaveTextContent('P');
  });

  it('renders a warning Alert for verificationNote', () => {
    wrap(<ResearcherCard name="Ada Lovelace" verificationNote="Verify ORCID" />);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Verify ORCID');
    expect(alert.className).toMatch(/MuiAlert-(colorWarning|standardWarning)/);
  });

  it('renders no Alert without verificationNote', () => {
    wrap(<ResearcherCard name="Ada Lovelace" />);
    expect(screen.queryByRole('alert')).toBeNull();
  });
});

describe('PublicationCard', () => {
  it('links DOI to doi.org in a new tab with noopener', () => {
    wrap(<PublicationCard title="T" authors="A" year={2025} type="journal-article" doi="10.1007/s40626-025-00391-2" />);
    const link = screen.getByRole('link', { name: /View Publication/ });
    expect(link).toHaveAttribute('href', 'https://doi.org/10.1007/s40626-025-00391-2');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link.getAttribute('rel')).toContain('noopener');
  });

  it('renders no link without doi', () => {
    wrap(<PublicationCard title="T" authors="A" year={2025} type="review" />);
    expect(screen.queryByRole('link')).toBeNull();
  });
});

describe('EvidenceMaturityLabel', () => {
  const tiers: Array<[EvidenceLevel, string, string]> = [
    [1, '#9e9e9e', 'grey'],
    [2, '#9e9e9e', 'grey'],
    [3, '#1565c0', 'blue'],
    [4, '#1565c0', 'blue'],
    [5, '#e65100', 'amber'],
    [6, '#e65100', 'amber'],
    [7, '#2e7d32', 'green'],
    [8, '#2e7d32', 'green'],
  ];

  const toRgb = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgb(${n >> 16}, ${(n >> 8) & 255}, ${n & 255})`;
  };

  it.each(tiers)('level %i uses the %s tier colour (%s)', (level, hex) => {
    const { container } = wrap(<EvidenceMaturityLabel level={level} />);
    const chip = container.querySelector('.MuiChip-root') as HTMLElement;
    expect(chip).toHaveTextContent(new RegExp(`^Maturity: ${level}/8`));
    expect(getComputedStyle(chip).backgroundColor).toBe(toRgb(hex));
  });

  it('uses a custom label when provided', () => {
    const { container } = wrap(<EvidenceMaturityLabel level={3} label="Custom" />);
    expect(container.querySelector('.MuiChip-root')).toHaveTextContent('Maturity: 3/8 — Custom');
  });
});

describe('card components render a MUI Card root', () => {
  it('ResearcherCard, ResearchCard, and BiophotonNewsCard', () => {
    const cases: ReactElement[] = [
      <ResearcherCard key="r" name="Ada Lovelace" />,
      <ResearchCard key="c" title="Research title" />,
      <BiophotonNewsCard key="n" title="News title" date="2025-01-02" type="News" />,
    ];
    for (const ui of cases) {
      const { container, unmount } = wrap(ui);
      expect((container.firstElementChild as HTMLElement).classList.contains('MuiCard-root')).toBe(true);
      unmount();
    }
  });
  it('PublicationCard stays an outlined Paper', () => {
    const { container } = wrap(<PublicationCard title="T" authors="A" year={2025} type="review" />);
    expect((container.firstElementChild as HTMLElement).className).toMatch(/MuiPaper-outlined/);
  });
  it('ResearchCard uses the interactive variant only with onClick', () => {
    const { container, unmount } = wrap(<ResearchCard title="T" onClick={() => {}} />);
    expect((container.firstElementChild as HTMLElement).classList.contains('MuiPaper-interactive')).toBe(true);
    unmount();
    const plain = wrap(<ResearchCard title="T" />);
    expect((plain.container.firstElementChild as HTMLElement).classList.contains('MuiPaper-interactive')).toBe(false);
  });
  it('card titles keep the h6 level', () => {
    wrap(<ResearchCard title="Research title" />);
    expect(screen.getByRole('heading', { level: 6, name: 'Research title' })).toBeTruthy();
  });
});

