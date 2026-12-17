import { describe, it, expect, vi, afterEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ImageGallery from "./ImageGallery";
import type { GalleryItem } from "../data/types";

function setWidth(width: number) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => {
    const m = /min-width:\s*(\d+(?:\.\d+)?)px/.exec(query);
    return {
      matches: m ? width >= parseFloat(m[1]) : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    };
  }) as unknown as typeof window.matchMedia;
}

const items: GalleryItem[] = [
  { src: "/one.png", caption: "First", alt: "Alt one" },
  { src: "/two.png", caption: "Second", alt: "Alt two" },
];

function cssText(): string {
  return Array.from(document.querySelectorAll("style"))
    .map((s) => s.textContent ?? "")
    .join("")
    .replace(/\s+/g, "");
}

function firstClass(el: Element): string {
  return Array.from(el.classList).find((c) => c.startsWith("css-")) as string;
}

// Returns the declarations for `cls` either outside (base) or inside the max-width:650px media query.
function declarations(cls: string, mobile: boolean): string {
  const css = cssText();
  if (mobile) {
    const m = new RegExp(`@media\\(max-width:650px\\)\\{\\.${cls}\\{([^}]*)\\}`).exec(css);
    return m ? m[1] : "";
  }
  const m = new RegExp(`(?:^|\\})\\.${cls}\\{([^}]*)\\}`).exec(css);
  return m ? m[1] : "";
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ImageGallery", () => {
  it("renders nothing visible for an empty array", () => {
    setWidth(1200);
    const { container } = render(<ImageGallery items={[]} />);
    expect(container.querySelectorAll("img")).toHaveLength(0);
  });

  it("renders each image with its alt text and caption", () => {
    setWidth(1200);
    render(<ImageGallery items={items} />);
    expect(screen.getByAltText("Alt one")).toBeTruthy();
    expect(screen.getByAltText("Alt two")).toBeTruthy();
    expect(screen.getByText("First")).toBeTruthy();
  });

  it("calls onItemSelect with the clicked item", () => {
    setWidth(1200);
    const onSelect = vi.fn();
    render(<ImageGallery items={items} onItemSelect={onSelect} />);
    fireEvent.click(screen.getByLabelText("View Second"));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(items[1]);
  });

  it("renders no select buttons when onItemSelect is not given", () => {
    setWidth(1200);
    render(<ImageGallery items={items} />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("uses full-width 200px-high tiles at mobile width", () => {
    setWidth(400);
    const { container } = render(<ImageGallery items={items} />);
    const img = container.querySelector("img") as HTMLElement;
    const tile = img.parentElement as HTMLElement;
    expect(declarations(firstClass(tile), true)).toContain("width:100%");
    expect(declarations(firstClass(img), true)).toContain("height:200px");
  });

  it("uses 30%-wide 150px-high tiles above mobile width", () => {
    setWidth(1000);
    const { container } = render(<ImageGallery items={items} />);
    const img = container.querySelector("img") as HTMLElement;
    const tile = img.parentElement as HTMLElement;
    expect(declarations(firstClass(tile), false)).toContain("width:30%");
    expect(declarations(firstClass(img), false)).toContain("height:150px");
  });
});

