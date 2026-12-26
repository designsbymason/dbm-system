import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// A component never asks which theme is active: a theme sets its own shadows and raised edge (ADR-0287), so a theme can have any
// name. A selector on `data-theme` would tie a style to the names this repository uses, and it also matches a `ThemeProvider`'s own
// wrapper, whose theme is not the page's when providers nest. What a browser makes of it is checked in
// `foundations/CustomTheme.checks.stories.tsx`. (The tests run from the package's own folder.)
const root = join(process.cwd(), "src");

function stylesheets(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return stylesheets(path);
    return entry.endsWith(".css") ? [path] : [];
  });
}

const files = stylesheets(root).map((file) => ({ name: file.replace(root, "src"), css: readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "") }));

describe("the theme in stylesheets", () => {
  it("finds the components that draw a shadow", () => {
    expect(files.filter(({ css }) => css.includes("var(--dbm-shadow-")).length).toBeGreaterThan(18);
  });

  it("is never read from its name", () => {
    const found = files.flatMap(({ name, css }) => [...css.matchAll(/[^{};]*\[data-theme[~|^$*]?=[^{]*/g)].map(([selector]) => `${name} › ${selector.trim()}`));
    expect(found).toEqual([]);
  });

  it("sets the shadow: a component uses the theme's, not the light or dark scale", () => {
    expect(files.filter(({ css }) => /--dbm-shadow-(light|dark)-/.test(css)).map(({ name }) => name)).toEqual([]);
  });
});
