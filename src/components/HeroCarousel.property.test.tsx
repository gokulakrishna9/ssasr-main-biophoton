import { describe, it, expect, vi } from 'vitest';
import { render, fireEvent, cleanup } from '@testing-library/react';
import fc from 'fast-check';
import HeroCarousel, { stepIndex, nextIndex, prevIndex } from './HeroCarousel';
import type { HeroSlide } from '../data/types';

const embla = vi.hoisted(() => ({
  api: {
    scrollNext: vi.fn(),
    scrollPrev: vi.fn(),
    scrollTo: vi.fn(),
    selectedScrollSnap: vi.fn(() => 0),
    on: vi.fn(),
    off: vi.fn(),
    destroy: vi.fn(),
  },
}));

vi.mock('embla-carousel-react', () => ({
  default: () => [vi.fn(), embla.api],
}));
vi.mock('embla-carousel-autoplay', () => ({
  default: () => ({}),
}));

function makeSlides(n: number): HeroSlide[] {
  return Array.from({ length: n }, (_, i) => ({
    imageSrc: `/slide-${i}.png`,
    alt: `slide ${i}`,
  }));
}

describe('HeroCarousel properties', () => {
  // Feature: ssasr-visual-parity, Property 23: Carousel index stepping is circular for any slide count
  // **Validates: Requirements 7.4, 7.7, 7.8, 7.17, 8.2**
  it('stepIndex/nextIndex/prevIndex stay in range, wrap, and round-trip', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 50 }),
        fc.nat({ max: 1000 }),
        fc.integer({ min: -200, max: 200 }),
        (n, startRaw, delta) => {
          const start = startRaw % n;
          const r = stepIndex(start, delta, n);
          expect(r).toBeGreaterThanOrEqual(0);
          expect(r).toBeLessThan(n);
          expect(r).toBe((((start + delta) % n) + n) % n);

          expect(nextIndex(start, n)).toBe((start + 1) % n);
          expect(prevIndex(start, n)).toBe((start - 1 + n) % n);
          expect(prevIndex(nextIndex(start, n), n)).toBe(start);
          expect(nextIndex(prevIndex(start, n), n)).toBe(start);

          // n consecutive steps return to the start
          let idx = start;
          for (let i = 0; i < n; i++) idx = nextIndex(idx, n);
          expect(idx).toBe(start);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('returns 0 for an empty list', () => {
    expect(stepIndex(3, 1, 0)).toBe(0);
  });

  // Embla-backed DOM wiring: arrows delegate to the Embla API, bullets match slide count
  // **Validates: Requirements 7.4, 7.7, 7.8**
  it('renders one bullet per slide and wires arrows/bullets to the Embla API', () => {
    fc.assert(
      fc.property(fc.integer({ min: 2, max: 8 }), fc.nat({ max: 50 }), (n, kRaw) => {
        Object.values(embla.api).forEach((f) => f.mockClear());
        const k = kRaw % n;
        const { getByLabelText, getAllByLabelText, unmount } = render(
          <HeroCarousel slides={makeSlides(n)} />,
        );
        expect(getAllByLabelText(/^Go to slide \d+$/)).toHaveLength(n);

        fireEvent.click(getByLabelText('Next slide'));
        expect(embla.api.scrollNext).toHaveBeenCalledTimes(1);
        fireEvent.click(getByLabelText('Previous slide'));
        expect(embla.api.scrollPrev).toHaveBeenCalledTimes(1);
        fireEvent.click(getByLabelText(`Go to slide ${k + 1}`));
        expect(embla.api.scrollTo).toHaveBeenCalledWith(k);

        unmount();
        cleanup();
      }),
      { numRuns: 50 },
    );
  });
});
