import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import SiteHeader from "./SiteHeader";
import type { NavItem } from "../data/types";
import { HEADER_COLLAPSE_QUERY } from "../theme/theme";

const items: NavItem[] = [
  { label: "Home", path: "/" },
  { label: "About", path: "/about" },
  { label: "Current Research", path: "/current-research" },
  { label: "Research Areas", path: "/current-research" },
];

const nested: NavItem[] = [
  { label: "Home", path: "/" },
  {
    label: "Research",
    path: "/research",
    subItems: [
      { label: "Plants", path: "/research/plants" },
      { label: "Humans", path: "/research/humans" },
    ],
  },
];

function mockViewport(mobile: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: mobile,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

function Location() {
  return <div data-testid="loc">{useLocation().pathname}</div>;
}

function setup(currentPath = "/") {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route
          path="*"
          element={
            <>
              <SiteHeader navItems={items} currentPath={currentPath} title="SSASR" />
              <Location />
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("SiteHeader desktop", () => {
  it("shows a horizontal menu of links and no menu button", () => {
    mockViewport(false);
    setup();
    expect(screen.queryByRole("button", { name: /open navigation menu/i })).toBeNull();
    const nav = screen.getByRole("navigation", { name: /main navigation/i });
    const links = within(nav).getAllByRole("link");
    expect(links.map((l) => l.textContent)).toEqual(items.map((i) => i.label));
    expect(links[1].getAttribute("href")).toBe("/about");
  });

  it("does not warn about duplicate keys for shared paths", () => {
    mockViewport(false);
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    setup();
    const dup = err.mock.calls.some((c) => String(c[0]).includes("same key"));
    expect(dup).toBe(false);
  });

  it("supports keyboard operation with Tab and Enter", async () => {
    mockViewport(false);
    const user = userEvent.setup();
    setup();
    await user.tab();
    expect(screen.getByRole("link", { name: "SSASR" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("link", { name: "Home" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("link", { name: "About" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByTestId("loc").textContent).toBe("/about");
  });
});

describe("SiteHeader mobile", () => {
  it("shows a menu button and hides the links until opened", () => {
    mockViewport(true);
    setup();
    expect(screen.getByRole("button", { name: /open navigation menu/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "About" })).toBeNull();
  });

  it("opens a drawer listing all items, navigates and closes on selection", async () => {
    mockViewport(true);
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole("button", { name: /open navigation menu/i }));
    const nav = await screen.findByRole("navigation", { name: /main navigation/i });
    expect(within(nav).getAllByRole("link").map((l) => l.textContent)).toEqual(items.map((i) => i.label));

    await user.click(within(nav).getByRole("link", { name: "About" }));
    expect(screen.getByTestId("loc").textContent).toBe("/about");
    await waitFor(() => expect(screen.queryByRole("link", { name: "About" })).toBeNull());
  });

  it("opens the drawer with Enter and activates an item with keyboard", async () => {
    mockViewport(true);
    const user = userEvent.setup();
    setup();
    await user.tab();
    expect(screen.getByRole("link", { name: "SSASR" })).toHaveFocus();
    await user.tab();
    const button = screen.getByRole("button", { name: /open navigation menu/i });
    expect(button).toHaveFocus();
    await user.keyboard("{Enter}");
    const nav = await screen.findByRole("navigation", { name: /main navigation/i });
    const link = within(nav).getByRole("link", { name: "About" });
    link.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByTestId("loc").textContent).toBe("/about");
  });

  it("closes the drawer on Escape", async () => {
    mockViewport(true);
    const user = userEvent.setup();
    setup();
    await user.click(screen.getByRole("button", { name: /open navigation menu/i }));
    await screen.findByRole("navigation", { name: /main navigation/i });
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("link", { name: "About" })).toBeNull());
  });
});

describe("SiteHeader nested navigation and styles", () => {
  function setupNested() {
    return render(
      <MemoryRouter>
        <SiteHeader navItems={nested} currentPath="/" title="SSASR" />
      </MemoryRouter>,
    );
  }

  it("collapses at the 1024px breakpoint", () => {
    expect(HEADER_COLLAPSE_QUERY).toBe("(max-width:1024px)");
    mockViewport(false);
    setupNested();
    expect(window.matchMedia).toHaveBeenCalledWith(HEADER_COLLAPSE_QUERY);
  });

  it("renders a hidden dropdown with sub-items and an indicator on parents (desktop)", () => {
    mockViewport(false);
    setupNested();
    const parent = screen.getByRole("link", { name: "Research" });
    expect(parent.getAttribute("data-has-submenu")).toBe("true");
    expect(screen.getByRole("link", { name: "Home" }).getAttribute("data-has-submenu")).toBeNull();
    const sub = screen.getByTestId("sub-menu");
    expect(within(sub).getAllByRole("link").map((l) => l.textContent)).toEqual(["Plants", "Humans"]);
    const style = getComputedStyle(sub);
    expect(style.opacity).toBe("0");
    expect(style.position).toBe("absolute");
    expect(style.width).toBe("240px");
  });

  it("defines hover/focus-within rules that reveal the dropdown", () => {
    mockViewport(false);
    setupNested();
    const css = Array.from(document.querySelectorAll("style"))
      .map((s) => s.textContent + Array.from((s as HTMLStyleElement).sheet?.cssRules ?? []).map((r) => r.cssText).join(""))
      .join("");
    expect(css).toMatch(/:hover\s*>\s*ul/);
    expect(css).toMatch(/:focus-within\s*>\s*ul/);
  });

  it("applies orange/bold style to the selected link and default grey otherwise", () => {
    mockViewport(false);
    setupNested();
    const home = screen.getByRole("link", { name: "Home" });
    const other = screen.getByRole("link", { name: "Research" });
    expect(getComputedStyle(home).color).toBe("rgb(255, 120, 0)");
    expect(getComputedStyle(home).fontWeight).toBe("700");
    expect(getComputedStyle(other).color).toBe("rgb(157, 156, 156)");
  });

  it("aligns the menu toggler to the right of the logo row", () => {
    mockViewport(true);
    setupNested();
    const button = screen.getByRole("button", { name: /open navigation menu/i });
    expect(getComputedStyle(button).marginLeft).toBe("auto");
    const row = button.parentElement as HTMLElement;
    expect(getComputedStyle(row).alignItems).toBe("center");
    expect(getComputedStyle(row).flexDirection).toBe("row");
  });

  it("lists sub-items inline under their parent in the drawer", async () => {
    mockViewport(true);
    const user = userEvent.setup();
    setupNested();
    await user.click(screen.getByRole("button", { name: /open navigation menu/i }));
    const nav = await screen.findByRole("navigation", { name: /main navigation/i });
    expect(within(nav).getAllByRole("link").map((l) => l.textContent)).toEqual([
      "Home",
      "Research",
      "Plants",
      "Humans",
    ]);
    const plants = within(nav).getByRole("link", { name: "Plants" });
    expect(getComputedStyle(plants.closest("ul") as HTMLElement).marginLeft).toBe("30px");
    await user.click(plants);
    await waitFor(() => expect(screen.queryByRole("link", { name: "Plants" })).toBeNull());
  });
});
