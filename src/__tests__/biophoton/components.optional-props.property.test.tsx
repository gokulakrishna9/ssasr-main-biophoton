import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import fc from 'fast-check';
import { theme } from '../../theme/theme';
import ResearchCard from '../../components/biophoton/ResearchCard';
import ResearcherCard from '../../components/biophoton/ResearcherCard';
import PublicationCard from '../../components/biophoton/PublicationCard';
import type { PublicationCardProps } from '../../components/biophoton/PublicationCard';
import BiophotonNewsCard from '../../components/biophoton/BiophotonNewsCard';
import PageShell from '../../components/biophoton/PageShell';
import type { PageShellProps } from '../../components/biophoton/PageShell';

const NUM_RUNS = 50;

// Feature: ssasr-unified-site, components render gracefully with any subset of optional props
const text = fc.string({ minLength: 1, maxLength: 40 }).filter((s) => s.trim().length > 0);
const imageSrc = fc.stringMatching(/^\/[a-z0-9]{1,12}\.(png|jpg)$/);
const isoDate = fc
  .date({ min: new Date('1990-01-01'), max: new Date('2099-12-31'), noInvalidDate: true })
  .map((d) => d.toISOString().slice(0, 10));
const noop = () => {};

function renderChecked(ui: ReactElement) {
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  try {
    const result = render(
      <ThemeProvider theme={theme}>
        <MemoryRouter>{ui}</MemoryRouter>
      </ThemeProvider>,
    );
    expect(errorSpy).not.toHaveBeenCalled();
    for (const img of result.container.querySelectorAll('img')) {
      expect(img.getAttribute('src')).toBeTruthy();
      expect(img.getAttribute('alt')).toBeTruthy();
    }
    return result;
  } finally {
    errorSpy.mockRestore();
  }
}

function check<T>(
  arbitrary: fc.Arbitrary<T>,
  build: (props: T) => ReactElement,
  extra?: (props: T, container: HTMLElement) => void,
) {
  fc.assert(
    fc.property(arbitrary, (props) => {
      const { container, unmount } = renderChecked(build(props));
      if (extra) extra(props, container);
      unmount();
    }),
    { numRuns: NUM_RUNS },
  );
}

describe('optional props render gracefully', () => {
  it('ResearchCard', () => {
    check(
      fc.record(
        {
          title: text,
          description: text,
          image: imageSrc,
          imageAlt: text,
          onClick: fc.constant(noop),
          elevation: fc.integer({ min: 0, max: 24 }),
        },
        { requiredKeys: ['title'] },
      ),
      (p) => <ResearchCard {...p} />,
      (p, container) => {
        expect(container.querySelectorAll('img').length).toBe(p.image ? 1 : 0);
      },
    );
  });

  it('ResearcherCard', () => {
    check(
      fc.record(
        {
          name: text,
          role: text,
          affiliation: text,
          photo: imageSrc,
          bio: text,
          orcid: text,
          email: text,
          verificationNote: text,
        },
        { requiredKeys: ['name'] },
      ),
      (p) => <ResearcherCard {...p} />,
    );
  });

  it('PublicationCard', () => {
    check(
      fc.record(
        {
          title: text,
          authors: text,
          year: fc.integer({ min: 1900, max: 2100 }),
          type: fc.constantFrom('journal-article', 'review', 'book', 'patent', 'report'),
          journal: text,
          doi: text,
          abstract: text,
        },
        { requiredKeys: ['title', 'authors', 'year', 'type'] },
      ),
      (p) => <PublicationCard {...(p as PublicationCardProps)} />,
    );
  });

  it('BiophotonNewsCard', () => {
    const image = fc.oneof(
      imageSrc,
      fc.record({ src: imageSrc, alt: text }, { requiredKeys: ['src'] }),
      fc.constant(null),
    );
    check(
      fc.record(
        {
          title: text,
          date: isoDate,
          type: fc.constantFrom('news', 'event', 'workshop', 'announcement'),
          summary: text,
          image,
        },
        { requiredKeys: ['title', 'date', 'type'] },
      ),
      (p) => <BiophotonNewsCard {...p} />,
      (p, container) => {
        const supplied = typeof p.image === 'string' || Boolean(p.image?.src);
        expect(container.querySelectorAll('img').length).toBe(supplied ? 1 : 0);
      },
    );
  });

  it('PageShell', () => {
    const crumb = fc.record(
      { label: text, to: fc.stringMatching(/^\/[a-z0-9]{1,10}$/) },
      { requiredKeys: ['label'] },
    );
    check(
      fc.record(
        {
          title: text,
          subtitle: text,
          breadcrumbs: fc.array(crumb, { maxLength: 4 }),
          maxWidth: fc.constantFrom<PageShellProps['maxWidth']>('xs', 'sm', 'md', 'lg', 'xl', false),
          children: text,
        },
        { requiredKeys: ['title'] },
      ),
      (p) => <PageShell {...p} />,
    );
  });
});
