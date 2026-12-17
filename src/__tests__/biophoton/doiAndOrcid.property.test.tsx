import { render } from '@testing-library/react';
import fc from 'fast-check';
import PublicationCard from '../../components/biophoton/PublicationCard';
import ResearcherCard from '../../components/biophoton/ResearcherCard';

const nonBlank = fc.string({ minLength: 1 }).filter((s) => s.trim().length > 0);

// Feature: ssasr-unified-site, DOI link href is https://doi.org/{doi}
describe('PublicationCard DOI link', () => {
  it('href equals https://doi.org/ + doi', () => {
    fc.assert(
      fc.property(nonBlank, (doi) => {
        const { container, unmount } = render(
          <PublicationCard title="T" authors="A" year={2025} type="journal-article" doi={doi} />,
        );
        const anchor = container.querySelector('a[href^="https://doi.org/"]');
        expect(anchor).not.toBeNull();
        expect(anchor!.getAttribute('href')).toBe('https://doi.org/' + doi);
        unmount();
      }),
      { numRuns: 50 },
    );
  });
});

// Feature: ssasr-unified-site, ORCID link href is https://orcid.org/{orcid}
describe('ResearcherCard ORCID link', () => {
  it('href equals https://orcid.org/ + orcid', () => {
    fc.assert(
      fc.property(nonBlank, (orcid) => {
        const { container, unmount } = render(<ResearcherCard name="Ada Lovelace" orcid={orcid} />);
        const anchor = container.querySelector('a[href^="https://orcid.org/"]');
        expect(anchor).not.toBeNull();
        expect(anchor!.getAttribute('href')).toBe('https://orcid.org/' + orcid);
        unmount();
      }),
      { numRuns: 50 },
    );
  });
});
