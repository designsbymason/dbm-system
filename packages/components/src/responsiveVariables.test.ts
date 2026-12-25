import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// A responsive prop is written as one custom property per breakpoint (`--stack-gap-md`), and custom properties are
// inherited, so a component that reads one it did not set takes it from the component around it. Every stylesheet that
// reads them therefore clears all seven on the class that reads them (ADR-0275). Read from the source, so a new
// component or a new responsive prop is held to it too. What the browser makes of it is checked in
// `foundations/ResponsiveNesting.checks.stories.tsx`.
// (The tests run from the package's own folder.)
const root = join(process.cwd(), "src");
const BREAKPOINTS = ["base", "sm", "md", "lg", "xl", "2xl", "3xl"];

function stylesheets(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return stylesheets(path);
    return entry.endsWith(".module.css") ? [path] : [];
  });
}

const read: string[] = [];
const notCleared: string[] = [];
for (const file of stylesheets(root)) {
  const css = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  // The innermost blocks, inside a media query or not: a selector and its declarations.
  const rules = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector = "", body = ""]) => ({ selector: selector.trim(), body }));
  const cleared = new Set(
    rules.flatMap(({ selector, body }) => [...body.matchAll(/(--[\w-]+):\s*initial\s*;/g)].map(([, name]) => `${selector} ${name}`)),
  );
  // A lone `-base` is no scale (`Dialog` names one it always sets itself), so the steps above it are what counts.
  const prefixes = new Set(
    rules.flatMap(({ selector, body }) =>
      [...body.matchAll(/var\(\s*(--(?!dbm-)[a-z-]+)-(?:sm|md|lg|xl|2xl|3xl)\b/g)].map(([, prefix]) => `${selector} ${prefix}`),
    ),
  );
  for (const prefix of prefixes) {
    read.push(prefix);
    for (const breakpoint of BREAKPOINTS) {
      if (!cleared.has(`${prefix}-${breakpoint}`)) notCleared.push(`${file.replace(root, "src")} › ${prefix}-${breakpoint}`);
    }
  }
}

describe("breakpoint custom properties", () => {
  it("finds the ones it is meant to check", () => {
    expect(read.length).toBeGreaterThan(20);
  });

  it("are cleared on the class that reads them, so none comes from a component around it", () => {
    expect(notCleared, "add `--name-{breakpoint}: initial;` for all seven breakpoints to that class").toEqual([]);
  });
});
