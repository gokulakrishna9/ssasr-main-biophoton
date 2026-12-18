import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, cleanup, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import SiteHeader from "./SiteHeader";
import type { NavItem } from "../data/types";
import { HEADER_COLLAPSE_QUERY, theme } from "../theme/theme";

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

describe("SiteHeader motion", () => {
  /** matchMedia mock that answers each query separately. */
  function mockQueries({ mobile = false, reduce = false }: { mobile?: boolean; reduce?: boolean }) {
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === HEADER_COLLAPSE_QUERY ? mobile : query.includes("prefers-reduced-motion") ? reduce : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })) as unknown as typeof window.matchMedia;
  }
  function setupMotion(currentPath = "/") {
    return render(
      <MemoryRouter>
        <SiteHeader navItems={nested} currentPath={currentPath} title="SSASR" />
      </MemoryRouter>,
    );
  }
  const allCss = () =>
    Array.from(document.querySelectorAll("style"))
      .map((s) => s.textContent + Array.from((s as HTMLStyleElement).sheet?.cssRules ?? []).map((r) => r.cssText).join(""))
      .join("");
  /** CSS rule text for an element's emotion class and a pseudo selector suffix, e.g. "::before". */
  function ruleFor(el: Element, suffix: string): string {
    const css = allCss().replace(/\s+/g, " ");
    return [...el.classList]
      .map((c) => {
        const m = css.match(new RegExp(`\\.${c}${suffix.replace(/[:]/g, "\\:")}\\s*\\{([^}]*)\\}`));
        return m ? m[1] : "";
      })
      .join(" ");
  }

  it("keeps a closed dropdown at opacity 0 and slides it with a 200ms opacity and transform transition", () => {
    mockQueries({});
    setupMotion();
    const style = getComputedStyle(screen.getByTestId("sub-menu"));
    expect(style.opacity).toBe("0");
    expect(style.transform).toBe("translateY(-8px)");
    expect(style.transition).toContain("opacity 200ms");
    expect(style.transition).toContain("transform 200ms");
  });

  it("resets the transform in the open (hover and focus-within) rule", () => {
    mockQueries({});
    setupMotion();
    expect(allCss()).toMatch(/:hover\s*>\s*ul[^}]*transform:\s*none/);
    expect(allCss()).toMatch(/:focus-within\s*>\s*ul[^}]*transform:\s*none/);
  });

  it("removes the slide and the transition under reduced motion, keeping opacity 0", () => {
    mockQueries({ reduce: true });
    setupMotion();
    const style = getComputedStyle(screen.getByTestId("sub-menu"));
    expect(style.opacity).toBe("0");
    expect(style.transform).toBe("none");
    expect(style.transition).toBe("none");
  });

  it("transitions the link color in 200ms, also under reduced motion", () => {
    for (const reduce of [false, true]) {
      cleanup();
      mockQueries({ reduce });
      setupMotion();
      expect(getComputedStyle(screen.getByRole("link", { name: "Research" })).transition).toContain("color 200ms");
    }
  });

  it("shows the active indicator on the selected link only, with a transform transition", () => {
    mockQueries({});
    setupMotion("/");
    const selected = ruleFor(screen.getByRole("link", { name: "Home" }), "::before");
    const other = ruleFor(screen.getByRole("link", { name: "Research" }), "::before");
    expect(selected).toContain("scaleX(1)");
    expect(selected).toContain("transform 200ms");
    expect(other).toContain("scaleX(0)");
  });

  it("does not animate the indicator under reduced motion", () => {
    mockQueries({ reduce: true });
    setupMotion("/");
    expect(ruleFor(screen.getByRole("link", { name: "Home" }), "::before")).toMatch(/transition:\s*none/);
  });

  it("keeps aria-current and the link set unchanged", () => {
    mockQueries({});
    setupMotion("/");
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
    expect(screen.getAllByRole("link").map((l) => l.textContent)).toContain("Research");
  });

  it("opens the drawer with the theme enter duration, and closes it when a link is activated", async () => {
    mockQueries({ mobile: true });
    setupMotion();
    await userEvent.click(screen.getByRole("button", { name: /open navigation menu/i }));
    const paper = await waitFor(() => {
      const el = document.querySelector(".MuiDrawer-paper") as HTMLElement | null;
      if (!el) throw new Error("drawer not open");
      return el;
    });
    expect(paper.style.transition).toContain(`${theme.transitions.duration.enteringScreen}ms`);
    await userEvent.click(within(paper).getByRole("link", { name: "Plants" }));
    await waitFor(() => expect(document.querySelector(".MuiDrawer-paper")).toBeNull());
  });

  it("opens the drawer with no transition under reduced motion", async () => {
    mockQueries({ mobile: true, reduce: true });
    setupMotion();
    await userEvent.click(screen.getByRole("button", { name: /open navigation menu/i }));
    const paper = await waitFor(() => {
      const el = document.querySelector(".MuiDrawer-paper") as HTMLElement | null;
      if (!el) throw new Error("drawer not open");
      return el;
    });
    expect(paper.style.transition).toContain("0ms");
    expect(paper.style.transition).not.toContain("225ms");
  });

  it("keeps every duration within the limits in the requirements", () => {
    const d = theme.transitions.duration;
    expect(d.shorter).toBeLessThanOrEqual(250); // link hover
    expect(d.shorter).toBeLessThanOrEqual(200); // dropdown
    expect(d.enteringScreen).toBeLessThanOrEqual(300); // drawer
    expect(d.leavingScreen).toBeLessThanOrEqual(300);
  });
});