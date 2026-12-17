import { describe, expect, it } from "vitest";
import { LAYOUT, SPACING } from "./tokens";
import { contentSx, stageSx } from "./sx";

describe("LAYOUT tokens", () => {
  it("has the specified values", () => {
    expect(LAYOUT).toEqual({
      stageWidth: 1920,
      stageHeight: 1080,
      headerBudget: 140,
      titleBudget: 100,
      footerBudget: 120,
      extendedMaxHeight: 2160,
    });
  });
});

describe("stageSx and contentSx", () => {
  it("limits the Stage to 1920px wide", () => {
    expect(stageSx.maxWidth).toBe(1920);
  });

  it("sets the Stage minimum height to min(100vh, 1080px)", () => {
    expect(stageSx.minHeight).toBe("min(100vh, 1080px)");
  });

  it("paints the Stage with the page tone", () => {
    expect(stageSx.bgcolor).toBe("background.default");
  });
  it("limits content to 1920px wide", () => {
    expect(contentSx.maxWidth).toBe(1920);
  });
});

describe("SPACING tokens", () => {
  it("has the Template card spacing values", () => {
    expect(SPACING.card).toEqual({ gap: 3.75, padding: 3, compactGap: 3, compactPadding: 2 });
  });
});
