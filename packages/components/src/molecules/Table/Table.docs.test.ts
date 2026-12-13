import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The Docs page's "Design tokens used" table is written by hand, so it can drift from the stylesheet: several tokens the
// stylesheet used were missing from it until the review of 2026-12-13. This holds the two together.
// (The tests run from the package's own folder.)
const folder = join(process.cwd(), "src/molecules/Table");
const css = readFileSync(join(folder, "Table.module.css"), "utf8");
const mdx = readFileSync(join(folder, "Table.mdx"), "utf8");

/** `--dbm-icon-button-size-sm` -> `icon-button.size.sm`, the way a token row writes it (the category is a prefix). */
// A token counts as used when it is read, and when a rule re-points it (a chosen row, a solid header).
const usedTokens = [...new Set([...css.matchAll(/var\(--dbm-([a-z0-9-]+)|^\s*--dbm-([a-z0-9-]+):/gm)].map((match) => (match[1] ?? match[2]) as string))];
const listedTokens = new Set([...mdx.matchAll(/<TokenRow token="([^"]+)"/g)].map((match) => (match[1] as string).replace(/\./g, "-")));

describe("Table's Docs page", () => {
  it("finds the tokens the stylesheet uses, and the rows that list them", () => {
    expect(usedTokens.length).toBeGreaterThan(30);
    expect(listedTokens.size).toBeGreaterThan(30);
  });

  it.each(usedTokens)("lists the token %s in its design-tokens table", (token) => {
    expect(listedTokens.has(token), `add a <TokenRow token="…"> for --dbm-${token}`).toBe(true);
  });

  it("does not list a token the stylesheet no longer uses", () => {
    const used = new Set(usedTokens);
    expect([...listedTokens].filter((token) => !used.has(token))).toEqual([]);
  });
});
