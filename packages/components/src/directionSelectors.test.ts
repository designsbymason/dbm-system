import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// What has no logical form in CSS (a transform, a gradient's angle) follows the reading direction through `--_dbm-dir`,
// set once in `styles/global.css` (ADR-0284). `:dir()` is not used: a consumer's build tool may rewrite it into a list of
// languages, so the style follows `lang` instead of `dir`. A `[dir="rtl"] .part` selector is not used either: it also
// matches a part in a left-to-right area inside a right-to-left page. Read from the source, so a new component is held
// to it too. What the browser makes of it is checked in `foundations/Direction.checks.stories.tsx`, and what a
// consumer's production build makes of it in `scripts/check-fresh-app.mjs`.
// (The tests run from the package's own folder.)
const root = join(process.cwd(), "src");
const SHARED = join(root, "styles", "global.css");

function stylesheets(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return stylesheets(path);
    return entry.endsWith(".css") ? [path] : [];
  });
}

const css = (file: string) => readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const files = stylesheets(root);

describe("the reading direction in stylesheets", () => {
  it("finds the components that follow it", () => {
    expect(files.filter((file) => file !== SHARED && css(file).includes("var(--_dbm-dir)")).length).toBeGreaterThan(15);
  });

  it("is never read with a selector", () => {
    const found = files
      .filter((file) => file !== SHARED)
      .flatMap((file) => [...css(file).matchAll(/[^{};]*(?::dir\(|:lang\(|\[dir\b)[^{]*/g)].map(([selector]) => `${file.replace(root, "src")} › ${selector.trim()}`));
    expect(found).toEqual([]);
  });

  it("is set by the nearest `dir` attribute, in one place", () => {
    const setters = files.flatMap((file) => [...css(file).matchAll(/([^{}]+)\{[^{}]*--_dbm-dir:\s*(-?1)\s*;/g)].map(([, selector = "", value]) => `${file.replace(root, "src")} ${selector.trim().replace(/\s+/g, " ")} ${value}`));
    expect(setters).toEqual(['src/styles/global.css :root, [dir="ltr"] 1', 'src/styles/global.css [dir="rtl"] -1']);
  });
});
