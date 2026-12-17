import { describe, it } from "vitest";
import { render, cleanup } from "@testing-library/react";
import fc from "fast-check";
import ImageGallery from "./ImageGallery";
import type { GalleryItem } from "../data/types";

const itemArb: fc.Arbitrary<GalleryItem> = fc.record({
  src: fc.stringMatching(/^[a-z0-9]{1,10}\.(png|jpg)$/).map((s) => `/assets/images/${s}`),
  caption: fc.stringMatching(/^[A-Za-z ]{0,20}$/),
  alt: fc.stringMatching(/^[A-Za-z][A-Za-z ]{0,19}$/),
});

describe("ImageGallery alt text", () => {
  // Feature: ssasr-react-website, Property 11: Every rendered image carries its data-module alt text
  // **Validates: Requirements 8.4**
  it("renders every img with its item's non-empty alt text", () => {
    fc.assert(
      fc.property(fc.array(itemArb, { minLength: 1, maxLength: 20 }), (items) => {
        const { container, unmount } = render(<ImageGallery items={items} />);
        const imgs = Array.from(container.querySelectorAll("img"));
        const ok =
          imgs.length === items.length &&
          imgs.every((img, i) => {
            const alt = img.getAttribute("alt");
            return alt !== null && alt !== "" && alt === items[i].alt;
          });
        unmount();
        cleanup();
        return ok;
      }),
      { numRuns: 100 },
    );
  });
});
