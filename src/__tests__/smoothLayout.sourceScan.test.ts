import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = join(process.cwd(), "src");

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

const rel = (f: string) => relative(SRC, f).replace(/\\/g, "/");

/** Files allowed to hold color literals, each with its reason. */
const COLOR_ALLOW_LIST: Record<string, string> = {
  "components/SiteHeader.tsx": "Out of scope; replaced by the navigation and top-bar spec (E6)",
  "components/biophoton/EvidenceMaturityLabel.tsx": "Evidence-level colors carry meaning (A10, E3)",
};

const COLOR_PATTERN = /#[0-9a-fA-F]{3,8}\b|\brgba?\(/g;
const FONT_FAMILY_PATTERN = /fontFamily\s*:(?!\s*["']inherit["'])/g;

const sourceFiles = ["components", "pages"]
  .flatMap((d) => walk(join(SRC, d)))
  .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$/.test(f));

describe("smooth layout source scan", () => {
  it("finds source files to scan", () => {
    expect(sourceFiles.length).toBeGreaterThan(0);
  });

  it("has no hard-coded colors outside the allow-list", () => {
    const found: string[] = [];
    for (const f of sourceFiles) {
      if (rel(f) in COLOR_ALLOW_LIST) continue;
      const matches = readFileSync(f, "utf8").match(COLOR_PATTERN);
      if (matches) found.push(`${rel(f)}: ${[...new Set(matches)].join(", ")}`);
    }
    expect(found, `Hard-coded colors:\n${found.join("\n")}`).toEqual([]);
  });

  it("has no hard-coded fontFamily", () => {
    const found = sourceFiles.filter((f) => {
      FONT_FAMILY_PATTERN.lastIndex = 0;
      return FONT_FAMILY_PATTERN.test(readFileSync(f, "utf8"));
    });
    expect(found.map(rel), "Hard-coded fontFamily in these files").toEqual([]);
  });

  it("has no .css file under src", () => {
    expect(walk(SRC).filter((f) => f.endsWith(".css")).map(rel)).toEqual([]);
  });

  it("imports the five Nunito files in main.tsx", () => {
    const main = readFileSync(join(SRC, "main.tsx"), "utf8");
    for (const file of ["400", "500", "600", "700", "400-italic"]) {
      expect(main).toContain(`@fontsource/nunito/${file}.css`);
    }
  });
});
