import { describe, it, expect } from "vitest";
import { render, cleanup } from "@testing-library/react";
import fc from "fast-check";
import ImageGallery from "./ImageGallery";
import type { GalleryItem } from "../data/types";

const itemArb: fc.Arbitrary<GalleryItem> = fc.record({
  src: fc.stringMatching(/^[a-z0-9]{1,10}\.(png|jpg)$/).map((s) => `/assets/images/${s}`),
  caption: fc.stringMatching(/^[A-Za-z ]{0,20}$/),
  alt: fc.stringMatching(/^[A-Za-z]{1,20}$/),
});

describe("ImageGallery image count", () => {
  // Feature: ssasr-react-website, Property 14: Gallery renders exactly as many images as items given
  // **Validates: Requirements 9.10, 3.13**
  it("renders exactly as many images as items, including none", () => {
    fc.assert(
      fc.property(fc.array(itemArb, { maxLength: 20 }), (items) => {
        const { container, unmount } = render(<ImageGallery items={items} />);
        const count = container.querySelectorAll("img").length;
        unmount();
        cleanup();
        return count === items.length;
      }),
      { numRuns: 100 },
    );
  });

  it("renders no images for an empty array", () => {
    const { container } = render(<ImageGallery items={[]} />);
    expect(container.querySelectorAll("img")).toHaveLength(0);
  });
});
