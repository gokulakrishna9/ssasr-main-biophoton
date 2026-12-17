import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { createElement } from "react";
import { Box } from "@mui/material";
import { ThemeProvider } from "@mui/material/styles";
import theme from "../theme/theme";
import { mergeSx } from "./sx";

function colorOf(sx: ReturnType<typeof mergeSx>): string {
  const { container } = render(
    createElement(ThemeProvider, { theme }, createElement(Box, { sx, "data-testid": "b" } as React.ComponentProps<typeof Box>)),
  );
  return getComputedStyle(container.firstElementChild as Element).color;
}

describe("mergeSx", () => {
  const base = { color: "rgb(1, 2, 3)", margin: "4px" };

  it("returns the base style when sx is omitted", () => {
    const merged = mergeSx(base) as unknown[];
    expect(merged[0]).toBe(base);
    expect(colorOf(mergeSx(base))).toBe("rgb(1, 2, 3)");
  });

  it("lets a passed object style override the same key in the base", () => {
    const merged = mergeSx(base, { color: "rgb(9, 9, 9)" }) as unknown[];
    expect(merged).toEqual([base, { color: "rgb(9, 9, 9)" }]);
    expect(colorOf(mergeSx(base, { color: "rgb(9, 9, 9)" }))).toBe("rgb(9, 9, 9)");
  });

  it("accepts an array sx and keeps its order after the base", () => {
    const first = { padding: "1px" };
    const second = { color: "rgb(7, 7, 7)" };
    const merged = mergeSx(base, [first, second]) as unknown[];
    expect(merged).toEqual([base, first, second]);
    expect(colorOf(mergeSx(base, [first, second]))).toBe("rgb(7, 7, 7)");
  });
});
