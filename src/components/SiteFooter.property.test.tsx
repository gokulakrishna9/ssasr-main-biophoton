import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { render, cleanup } from '@testing-library/react';
import SiteFooter from './SiteFooter';
import type { RelatedSite } from '../data/types';

// Feature: ssasr-react-website, Property 3: Related-site links are safe external links
// **Validates: Requirements 4.9**

const site = fc.record({
  label: fc.stringMatching(/^[A-Za-z][A-Za-z0-9.]{0,15}$/),
  url: fc.stringMatching(/^[a-z]{1,10}$/).map((s) => `https://${s}.org`),
});
const sites = fc.uniqueArray(site, { selector: (s) => s.url, maxLength: 8 });

const contact = { address: '1 Main St', phone: '123', email: 'a@b.co' };

describe('Property 3: related-site links', () => {
  it('renders one safe external link per entry', () => {
    fc.assert(
      fc.property(sites, (list: RelatedSite[]) => {
        const { container } = render(<SiteFooter contact={contact} relatedSites={list} />);
        const links = Array.from(
          container.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]'),
        );
        expect(links).toHaveLength(list.length);
        list.forEach((s, i) => {
          expect(links[i].getAttribute('href')).toBe(s.url);
          expect(links[i].getAttribute('target')).toBe('_blank');
          expect(links[i].getAttribute('rel')).toBe('noopener noreferrer');
        });
        cleanup();
      }),
      { numRuns: 100 },
    );
  });
});
