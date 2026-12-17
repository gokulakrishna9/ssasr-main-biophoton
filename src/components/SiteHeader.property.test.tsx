import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import fc from "fast-check";
import SiteHeader from "./SiteHeader";
import type { NavItem } from "../data/types";

afterEach(cleanup);

const segment = fc.stringMatching(/^[a-z][a-z0-9-]{0,10}$/);
const pathArb = segment.map((s) => `/${s}`);
const navItemsArb = fc
  .array(fc.record({ label: fc.stringMatching(/^[A-Za-z]{1,12}$/), path: pathArb }), {
    minLength: 1,
    maxLength: 12,
  })
  .map((items) => items.map((i, idx) => ({ ...i, label: `${i.label}${idx}` }) as NavItem));

describe("SiteHeader current-route marking", () => {
  // Feature: ssasr-react-website, Property 1: Current route is marked selected in the header
  // **Validates: Requirements 4.4**
  it("marks exactly the items whose path equals currentPath", () => {
    fc.assert(
      fc.property(navItemsArb, fc.nat(), (items, pick) => {
        const currentPath = items[pick % items.length].path;
        const { container, unmount } = render(
          <MemoryRouter>
            <SiteHeader navItems={items} currentPath={currentPath} />
          </MemoryRouter>,
        );
        const marked = Array.from(container.querySelectorAll('[aria-current="page"]'));
        const expected = items.filter((i) => i.path === currentPath);
        expect(marked.length).toBe(expected.length);
        expect(marked.map((m) => m.textContent).sort()).toEqual(expected.map((i) => i.label).sort());
        for (const m of marked) expect(m.getAttribute("href")).toBe(currentPath);
        unmount();
      }),
      { numRuns: 100 },
    );
  });

  it("marks both items that share /current-research and no others", () => {
    const items: NavItem[] = [
      { label: "Home", path: "/" },
      { label: "Current Research", path: "/current-research" },
      { label: "Research Areas", path: "/current-research" },
      { label: "About", path: "/about" },
    ];
    const { container } = render(
      <MemoryRouter>
        <SiteHeader navItems={items} currentPath="/current-research" />
      </MemoryRouter>,
    );
    const marked = Array.from(container.querySelectorAll('[aria-current="page"]')).map((m) => m.textContent);
    expect(marked.sort()).toEqual(["Current Research", "Research Areas"]);
  });
});
