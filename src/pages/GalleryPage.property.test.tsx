// Feature: ssasr-react-website, Property 5: Gallery lightbox open/close is a round trip
// **Validates: Requirements 6.11, 6.12**
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import fc from 'fast-check';
import type { GalleryItem } from '../data/types';

const holder = vi.hoisted(() => ({ items: [] as unknown[] }));

vi.mock('../data/gallery', () => ({
  get galleryItems() {
    return holder.items;
  },
}));
vi.mock('../data/videos', () => ({ videos: [] }));

import GalleryPage from './GalleryPage';

afterEach(cleanup);

const word = fc.stringMatching(/^[A-Za-z][A-Za-z0-9]{2,12}$/);

const itemsArb = fc
  .array(fc.tuple(word, word), { minLength: 1, maxLength: 6 })
  .map((pairs): GalleryItem[] =>
    pairs.map(([cap, alt], i) => ({
      src: `/assets/images/img-${i}.jpg`,
      alt: `alt-${alt}-${i}`,
      caption: `cap-${cap}-${i}`,
    })),
  )
  .chain((items) => fc.tuple(fc.constant(items), fc.nat({ max: items.length - 1 })));

function gridSnapshot(): string[] {
  return screen
    .getAllByRole('img')
    .map((img) => `${img.getAttribute('src')}|${img.getAttribute('alt')}`);
}

describe('Property 5: Gallery lightbox open/close is a round trip', () => {
  it('opening any item shows its image and caption; closing restores the original grid', async () => {
    await fc.assert(
      fc.asyncProperty(itemsArb, async ([items, index]) => {
        holder.items = items;
        const original = items.map((it) => ({ ...it }));
        const item = items[index];

        render(
          <MemoryRouter>
            <GalleryPage />
          </MemoryRouter>,
        );

        const before = gridSnapshot();
        expect(before).toEqual(original.map((it) => `${it.src}|${it.alt}`));
        expect(screen.queryByRole('dialog')).toBeNull();

        fireEvent.click(screen.getByRole('button', { name: `View ${item.caption}` }));

        const dialog = await screen.findByRole('dialog');
        const img = within(dialog).getByRole('img');
        expect(img.getAttribute('src')).toBe(item.src);
        expect(img.getAttribute('alt')).toBe(item.alt);
        expect(within(dialog).getByText(item.caption)).toBeTruthy();

        fireEvent.click(within(dialog).getByRole('button', { name: 'Close' }));
        await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());

        expect(gridSnapshot()).toEqual(before);
        expect(items).toEqual(original);

        cleanup();
      }),
      { numRuns: 100 },
    );
  }, 120000);
});
