import { describe, expect, it } from "vitest";
import theme, { HEADER_BREAKPOINT_PX, HEADER_COLLAPSE_QUERY, tokens } from "./theme";
import { SPACING } from "../layout/tokens";
import { CARD_RADIUS_FACTOR, customShadows } from "./templateTokens";

function luminance(hex: string): number {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(h.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: string, b: string): number {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

const p = theme.palette;

describe("theme values (Requirements 1.1-1.6, 1.9, 1.10)", () => {
  it("exposes the Live_Site tokens", () => {
    expect(tokens).toEqual({
      accentOrange: "#ff7800",
      accentTeal: "#02706c",
      background: "#ffffff",
      lightSection: "#f5f5f5",
      bodyText: "#7c7c7c",
      strongText: "#2b2b2b",
      navDefault: "#9d9c9c",
      navHover: "#474747",
    });
  });

  it("uses the new palette", () => {
    expect(p.primary.main).toBe("#ff7800");
    expect(p.secondary.main).toBe("#02706c");
    expect(p.text.primary).toBe("#030229");
    expect(p.text.secondary).toBe("#333333");
    expect(p.background.default).toBe("#F1F3F8");
    expect(p.background.paper).toBe("#FFFFFF");
    expect(p.grey[100]).toBe("#f5f5f5"); // MUI default, no longer overridden
    expect(p.primary.contrastText).toBe("#ffffff");
  });

  it("uses the Nunito stack at 14px and bold inherited-family headings", () => {
    const t = theme.typography;
    expect(t.fontFamily).toBe("'Nunito', 'Roboto', 'Open Sans', sans-serif");
    expect(t.fontSize).toBe(14);
    for (const v of ["h1", "h2", "h3", "h4", "h5", "h6"] as const) {
      expect((t[v] as { fontFamily?: string }).fontFamily).toBe(t.fontFamily);
      expect(t[v].fontWeight).toBe(700);
    }
  });

  it("styles links orange with teal hover", () => {
    const root = theme.components?.MuiLink?.styleOverrides?.root as Record<string, unknown>;
    expect(root.color).toBe("#ff7800");
    expect(root["&:hover"]).toEqual({ color: "#02706c" });
  });

  it("styles contained primary buttons orange with white text and no custom padding", () => {
    const variant = theme.components?.MuiButton?.variants?.find(
      (v) => {
        const p = v.props as { variant?: string; color?: string };
        return p.variant === "contained" && p.color === "primary";
      },
    );
    expect(variant?.style).toMatchObject({
      backgroundColor: "#ff7800",
      color: "#ffffff",
    });
    expect(variant?.style).not.toHaveProperty("padding");
  });

  it("keeps MUI default breakpoints and a separate 1024px header breakpoint", () => {
    expect(theme.breakpoints.values).toEqual({ xs: 0, sm: 600, md: 900, lg: 1200, xl: 1536 });
    expect(HEADER_BREAKPOINT_PX).toBe(1024);
    expect(HEADER_COLLAPSE_QUERY).toBe("(max-width:1024px)");
  });
});

describe("theme tap targets (Requirement 5.4)", () => {
  it.each(["MuiButtonBase", "MuiIconButton"] as const)(
    "%s has a 44px minimum size below md",
    (name) => {
      const root = theme.components?.[name]?.styleOverrides?.root as unknown as (a: {
        theme: typeof theme;
      }) => Record<string, unknown>;
      expect(typeof root).toBe("function");
      expect(root({ theme })).toEqual({
        [theme.breakpoints.down("md")]: { minHeight: 44, minWidth: 44 },
      });
    },
  );
});

describe("theme contrast (Requirements 1.9, 8.2)", () => {
  const passing: [string, string, string][] = [
    ["strongText on background", tokens.strongText, tokens.background],
    ["strongText on lightSection", tokens.strongText, tokens.lightSection],
    ["navHover on background", tokens.navHover, tokens.background],
    ["accentTeal on background", tokens.accentTeal, tokens.background],
    ["white on accentTeal", "#ffffff", tokens.accentTeal],
    ["error.main on background", p.error.main, p.background.paper],
    ["white on error.main", p.error.contrastText, p.error.main],
  ];

  it.each(passing)("%s has at least 4.5:1 contrast", (_name, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  // Documented exceptions from design.md: Live_Site brand colors that are kept as-is.
  const exceptions: [string, string, string, number | null][] = [
    ["EXCEPTION: orange on white", "#ff7800", "#ffffff", 2.65],
    ["EXCEPTION: white on orange", "#ffffff", "#ff7800", 2.65],
    ["EXCEPTION: #9d9c9c on white", "#9d9c9c", "#ffffff", null],
    ["EXCEPTION: #777777 on #292929", "#777777", "#292929", null],
    ["EXCEPTION: #7c7c7c on white", "#7c7c7c", "#ffffff", 4.17],
    ["EXCEPTION: #7c7c7c on #f5f5f5", "#7c7c7c", "#f5f5f5", null],
  ];

  it.each(exceptions)("%s is below 4.5:1 as documented", (_name, fg, bg, expected) => {
    const ratio = contrastRatio(fg, bg);
    expect(ratio).toBeLessThan(4.5);
    if (expected !== null) expect(ratio).toBeCloseTo(expected, 1);
  });

  it("computes known ratios correctly", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 5);
    expect(contrastRatio("#ffffff", "#ffffff")).toBeCloseTo(1, 5);
  });
});

/** Blend a #rrggbb color at the given alpha over white. */
function tintOverWhite(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  return (
    "#" +
    [0, 2, 4]
      .map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) * alpha + 255 * (1 - alpha)))
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
  );
}

type Fn = (a: { theme: typeof theme }) => Record<string, unknown>;
const call = (v: unknown) => (v as Fn)({ theme });
const comps = theme.components!;
const radius = theme.shape.borderRadius * CARD_RADIUS_FACTOR;

describe("Template palette (Requirement 2)", () => {
  it("adopts Template neutrals, status colors, tints and shadow", () => {
    expect(p.neutral).toMatchObject({ light: "#E0E5F2", main: "#A1A1AC", dark: "#717178", darker: "#555555" });
    expect(p.success.main).toBe("#3A974C");
    expect(p.warning.main).toBe("#FFD66B");
    expect(p.error).toMatchObject({ light: "#FF8F6B", main: "#D11A2A", dark: "#A71522" });
    expect(p.text.disabled).toBe("#A1A1AC");
    expect(p.primary.dark).toBe("#a64d00");
    expect(p.transparent.primary.main).toBe("#ff78001a");
    expect(p.transparent.secondary.main).toBe("#02706c1a");
    expect(p.grey[900]).toBe("#292929");
    expect(p.grey[600]).toBe("#777777");
    expect(theme.customShadows).toEqual([
      "1px 17px 44px 0px #03022912",
      "0px 1px 2px 0px #0302290f, 0px 4px 14px 0px #0302290d",
      "0px 2px 4px 0px #03022914, 0px 12px 28px 0px #03022920",
    ]);
    expect(theme.customShadows).toHaveLength(3);
    expect(customShadows[0]).toBe("1px 17px 44px 0px #03022912");
  });
});

describe("Template typography (Requirement 3)", () => {
  const t = theme.typography;
  it.each([
    ["h1", "2.25rem", "2rem"],
    ["h2", "1.875rem", "1.65rem"],
    ["h3", "1.75rem", "1.4rem"],
    ["h4", "1.5rem", "1.2rem"],
    ["h5", "1.375rem", "1.075rem"],
    ["h6", "1.125rem", "1rem"],
  ] as const)("%s uses the Template size, a smaller xs size, 700 weight and line height 1.25", (v, sm, xs) => {
    const style = t[v] as Record<string, unknown>;
    expect(style.fontSize).toBe(sm);
    expect(style[theme.breakpoints.down("sm")]).toEqual({ fontSize: xs });
    expect(style.fontWeight).toBe(700);
    expect(style.lineHeight).toBe(1.25);
  });

  it("sets subtitle, caption, button and kept body values", () => {
    expect(t.subtitle1).toMatchObject({ fontSize: "1rem", fontWeight: 400 });
    expect(t.subtitle2).toMatchObject({ fontSize: "0.875rem", fontWeight: 500 });
    expect(t.caption).toMatchObject({ fontSize: "0.8125rem", fontWeight: 600 });
    expect(t.button).toMatchObject({ fontSize: "1rem", fontWeight: 500 });
    expect(t.body1).toMatchObject({ fontSize: "1.0625rem", lineHeight: 1.6 });
    expect(t.body2).toMatchObject({ fontSize: "0.9375rem", lineHeight: 1.6 });
  });
});

describe("Template component overrides (Requirements 5, 7, 8)", () => {
  const noMotion = "@media (hover: hover) and (prefers-reduced-motion: no-preference)";

  it("MuiCard has the resting border, shadow and Card_Radius", () => {
    expect(comps.MuiCard?.defaultProps).toEqual({ elevation: 0 });
    const root = call(comps.MuiCard?.styleOverrides?.root);
    expect(root).toMatchObject({
      backgroundColor: "#FFFFFF",
      borderRadius: radius,
      border: `1px solid ${p.divider}`,
      boxShadow: customShadows[1],
    });
    expect(radius).toBe(10);
  });

  it("MuiCard hover, focus-within, transition and reduced-motion rules", () => {
    const root = call(comps.MuiCard?.styleOverrides?.root) as Record<string, any>;
    expect(root["@media (hover: hover)"]).toEqual({ "&:hover": { boxShadow: customShadows[2] } });
    expect(root["@media (hover: hover)"]["&:hover"]).not.toHaveProperty("transform");
    expect(root["&:focus-within"]).toEqual({ boxShadow: customShadows[2] });
    const transition = root[noMotion].transition as string;
    expect(transition).toContain("box-shadow 200ms");
    expect(transition).toContain("transform 200ms");
    expect(transition).toContain("ease");
    expect(root.transition).toBeUndefined();
    expect(root["@media (prefers-reduced-motion: reduce)"]).toEqual({
      transition: "none",
      transform: "none",
      "&:hover": { transform: "none" },
    });
    expect(JSON.stringify(root)).not.toContain("outline");
  });

  it("MuiCard interactive variant lifts 2px only in the no-preference query", () => {
    const v = comps.MuiCard?.variants?.find((x) => (x.props as { variant?: string }).variant === "interactive");
    expect(v).toBeDefined();
    expect(v?.style).toEqual({
      cursor: "pointer",
      [noMotion]: { "&:hover": { transform: "translateY(-2px)" } },
    });
    expect(JSON.stringify(v?.style).match(/translateY/g)).toHaveLength(1);
  });

  it("MuiPaper rounds, shadows menus and gives the outlined variant the card surface", () => {
    const so = comps.MuiPaper?.styleOverrides;
    expect(call(so?.rounded)).toEqual({ borderRadius: radius });
    expect(call(so?.root)).toEqual({ "&.MuiMenu-paper": { boxShadow: customShadows[0] } });
    const outlined = comps.MuiPaper?.variants?.find((v) => (v.props as { variant?: string }).variant === "outlined");
    expect(call(outlined?.style)).toEqual(call(comps.MuiCard?.styleOverrides?.root));
    expect(call(outlined?.style)).toMatchObject({
      border: `1px solid ${p.divider}`,
      boxShadow: customShadows[1],
      backgroundColor: "#FFFFFF",
      borderRadius: radius,
    });
  });

  it("MuiCardContent pads from SPACING.card.padding", () => {
    const pad = theme.spacing(SPACING.card.padding);
    expect(call(comps.MuiCardContent?.styleOverrides?.root)).toEqual({
      padding: pad,
      "&:last-child": { paddingBottom: pad },
    });
  });

  it("MuiTableCell head uses the page tone, secondary text and bold weight", () => {
    expect(call(comps.MuiTableCell?.styleOverrides?.head)).toEqual({
      backgroundColor: "#F1F3F8",
      color: "#333333",
      fontWeight: 700,
    });
  });

  it("MuiButton has flat defaults, sizes, contained colors and icon margins", () => {
    const b = comps.MuiButton!;
    const so = b.styleOverrides!;
    expect(b.defaultProps).toEqual({ disableElevation: true });
    expect(call(so.root)).toEqual({ borderRadius: radius, textTransform: "none", fontWeight: 500 });
    expect(call(so.containedPrimary)).toMatchObject({ color: "#ffffff", backgroundColor: "#ff7800" });
    expect(call(so.containedSecondary)).toMatchObject({ color: "#ffffff", backgroundColor: "#02706c" });
    expect(call(so.sizeLarge)).toEqual({ padding: theme.spacing(1, 3), fontSize: "1.0625rem" });
    expect(call(so.sizeMedium)).toEqual({ padding: theme.spacing(0.875, 2.75), fontSize: "0.9375rem" });
    expect(call(so.sizeSmall)).toEqual({ padding: theme.spacing(0.875, 2.35), fontSize: "0.8125rem" });
    expect(so.startIcon).toEqual({ marginRight: 12 });
    expect(so.endIcon).toEqual({ marginLeft: 6 });
  });

  it("MuiChip sizes and filled colors use the tints", () => {
    const so = comps.MuiChip!.styleOverrides!;
    expect(so.root).toEqual({ fontWeight: 700, minWidth: 50 });
    expect(call(so.sizeSmall)).toEqual({ height: 28, fontSize: "0.8125rem" });
    expect(call(so.sizeMedium)).toEqual({ height: 32, fontSize: "0.9375rem" });
    expect(call(so.filledPrimary)).toEqual({ color: "#a64d00", backgroundColor: "#ff78001a" });
    expect(call(so.filledSecondary)).toEqual({ color: "#02706c", backgroundColor: "#02706c1a" });
  });

  it("MuiCssBaseline sets smooth scroll, a reduced-motion rule and no ligatures", () => {
    const fn = comps.MuiCssBaseline!.styleOverrides as unknown as (t: typeof theme) => Record<string, any>;
    const css = fn(theme);
    expect(css.html).toEqual({ scrollBehavior: "smooth" });
    expect(css["@media (prefers-reduced-motion: reduce)"]).toEqual({ html: { scrollBehavior: "auto" } });
    expect(css.body).toMatchObject({
      fontSize: "1.0625rem",
      lineHeight: 1.6,
      fontVariantLigatures: "none",
      backgroundColor: p.grey[300],
    });
  });

  it("adds no entries for the out-of-scope navigation components", () => {
    for (const name of [
      "MuiDrawer",
      "MuiAppBar",
      "MuiToolbar",
      "MuiList",
      "MuiListItemButton",
      "MuiListItemIcon",
      "MuiListItemText",
      "MuiMenuItem",
    ]) {
      expect(comps).not.toHaveProperty(name);
    }
  });
});

describe("Template contrast (Requirement 12.3)", () => {
  const primaryTint = tintOverWhite("#ff7800", 0x1a / 255);
  const secondaryTint = tintOverWhite("#02706c", 0x1a / 255);
  const pairs: [string, string, string][] = [
    ["text.primary on paper", p.text.primary, p.background.paper],
    ["text.primary on default", p.text.primary, p.background.default],
    ["text.secondary on paper", p.text.secondary, p.background.paper],
    ["text.secondary on default", p.text.secondary, p.background.default],
    ["primary.dark on primary tint", p.primary.dark, primaryTint],
    ["secondary.main on secondary tint", p.secondary.main, secondaryTint],
    ["white on secondary.main", "#ffffff", p.secondary.main],
  ];
  it.each(pairs)("%s has at least 4.5:1 contrast", (_n, fg, bg) => {
    expect(contrastRatio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("Card contrast (Requirements 3.7, 6.1, 6.2, 6.4)", () => {
  /** Blend black at the given alpha over a #rrggbb color (the divider is rgba(0,0,0,a)). */
  const dividerAlpha = Number(/,\s*([\d.]+)\)$/.exec(p.divider)![1]);
  const overBlack = (hex: string, a: number) =>
    "#" +
    [0, 2, 4]
      .map((i) => Math.round(parseInt(hex.slice(1).slice(i, i + 2), 16) * (1 - a)))
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("");

  it("paper against page tone is at least 1.1:1", () => {
    const r = contrastRatio(p.background.paper, p.background.default);
    console.log(`paper vs page tone: ${r.toFixed(3)}:1`);
    expect(r).toBeGreaterThanOrEqual(1.1);
  });

  it("prints measured text and divider ratios", () => {
    const edge = overBlack(p.background.default, dividerAlpha);
    const rows = {
      "text.primary on paper": contrastRatio(p.text.primary, p.background.paper),
      "text.primary on page tone": contrastRatio(p.text.primary, p.background.default),
      "text.secondary on paper": contrastRatio(p.text.secondary, p.background.paper),
      "text.secondary on page tone (table head)": contrastRatio(p.text.secondary, p.background.default),
      [`divider over page tone (${edge}) vs page tone`]: contrastRatio(edge, p.background.default),
      [`divider over page tone (${edge}) vs white`]: contrastRatio(edge, p.background.paper),
    };
    for (const [k, v] of Object.entries(rows)) console.log(`${k}: ${v.toFixed(2)}:1`);
    // Measured values recorded in design.md.
    expect(edge).toBe("#d4d6da");
    expect(rows["text.primary on paper"]).toBeCloseTo(20.1, 1);
    expect(rows["text.primary on page tone"]).toBeCloseTo(18.11, 1);
    expect(rows["text.secondary on paper"]).toBeCloseTo(12.63, 1);
    expect(rows["text.secondary on page tone (table head)"]).toBeCloseTo(11.38, 1);
    expect(rows[`divider over page tone (${edge}) vs page tone`]).toBeCloseTo(1.31, 1);
    expect(rows[`divider over page tone (${edge}) vs white`]).toBeCloseTo(1.46, 1);
    // The edge is decorative, below 3:1 by design (assumption A10).
    expect(rows[`divider over page tone (${edge}) vs page tone`]).toBeLessThan(3);
    expect(rows["text.secondary on page tone (table head)"]).toBeGreaterThanOrEqual(4.5);
  });
});

describe("SPACING.card (Requirement 12.4)", () => {
  it("has the Template card spacing values", () => {
    expect(SPACING.card).toEqual({ gap: 3.75, padding: 3, compactGap: 3, compactPadding: 2 });
  });
});