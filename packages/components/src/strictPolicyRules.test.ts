import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";

// Audit finding 054, ADR-0290: Radix writes three rules in `<style>` elements, which a strict content security policy refuses, so the
// package's stylesheet holds them too, and the Frameworks guide gives the hashes that allow Radix's own. Both go stale on a Radix update.
// `check-fresh-app` holds the behaviour in a browser.
const src = dirname(fileURLToPath(import.meta.url));
const read = (path: string) => readFileSync(join(src, path), "utf8");
const require = createRequire(import.meta.url);

describe("styles Radix adds while the page runs", () => {
  it.each(["ScrollArea", "Select"])("%s hides the browser's scrollbar itself", (name) => {
    const css = read(`molecules/${name}/${name}.module.css`);
    expect(css).toMatch(/\.viewport \{[^}]*scrollbar-width: none;/);
    expect(css).toMatch(/\.viewport::-webkit-scrollbar \{\s*display: none;/);
  });

  it("the page doesn't scroll behind a modal", () => {
    expect(read("styles/global.css")).toMatch(/body\[data-scroll-locked\] \{\s*overflow: hidden !important;/);
  });

  it.each(["@radix-ui/react-scroll-area", "@radix-ui/react-select"])("the guide's policy allows the style %s adds", (name) => {
    const rules = [...readFileSync(require.resolve(name), "utf8").matchAll(/__html: `([^`]*)`/g)].map(([, rule]) => rule!);
    expect(rules).toHaveLength(1);
    expect(read("guides/Frameworks.mdx")).toContain(`'sha256-${createHash("sha256").update(rules[0]!).digest("base64")}'`);
  });
});
