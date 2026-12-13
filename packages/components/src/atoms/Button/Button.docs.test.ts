import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The Docs page's "Design tokens used" table is written by hand, so it can drift from the stylesheet.
// This holds the two together. (The tests run from the package's own folder.)
const folder = join(process.cwd(), "src/atoms/Button");
const css = readFileSync(join(folder, "Button.module.css"), "utf8");
const mdx = readFileSync(join(folder, "Button.mdx"), "utf8");

/** `--dbm-space-4` -> `space-4`; a token row writes the same with dots after the category. */
const usedTokens = [...new Set([...css.matchAll(/var\(--dbm-([a-z0-9-]+)/g)].map((match) => match[1] as string))];
const listedTokens = new Set([...mdx.matchAll(/<TokenRow token="([^"]+)"/g)].map((match) => (match[1] as string).replace(/\./g, "-")));
// The icons are drawn by `Icon`, so their colours are on this page without being in this stylesheet.
const drawnByIcon = (token: string) => token.startsWith("icon-") && !token.startsWith("icon-size-");

describe("Button's Docs page", () => {
  it("finds the tokens the stylesheet uses, and the rows that list them", () => {
    expect(usedTokens.length).toBeGreaterThan(30);
    expect(listedTokens.size).toBeGreaterThan(30);
  });

  it.each(usedTokens)("lists the token %s in its design-tokens table", (token) => {
    expect(listedTokens.has(token), `add a <TokenRow token="…"> for --dbm-${token}`).toBe(true);
  });

  it("does not list a token the stylesheet no longer uses", () => {
    const used = new Set(usedTokens);
    expect([...listedTokens].filter((token) => !used.has(token) && !drawnByIcon(token))).toEqual([]);
  });
});
