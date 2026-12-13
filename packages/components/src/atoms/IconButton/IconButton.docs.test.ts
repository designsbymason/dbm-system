import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The Docs page's "Design tokens used" table is written by hand, so it can drift from the stylesheet.
// This holds the two together. (The tests run from the package's own folder.)
const folder = join(process.cwd(), "src/atoms/IconButton");
const css = readFileSync(join(folder, "IconButton.module.css"), "utf8");
const mdx = readFileSync(join(folder, "IconButton.mdx"), "utf8");

const steps = ["xs", "sm", "md", "lg", "xl"];

/** A row may name one token, several with " / " between them, or a run of sizes (`icon.size.xs–icon.size.xl`). */
function tokensOfRow(row: string): string[] {
  return row.split(" / ").flatMap((part) => {
    const [first, last] = part.split("–") as [string, string?];
    if (last === undefined) return [first];
    const stem = first.slice(0, first.lastIndexOf(".") + 1);
    return steps.slice(steps.indexOf(first.slice(stem.length)), steps.indexOf(last.slice(stem.length)) + 1).map((step) => stem + step);
  });
}

const usedTokens = [...new Set([...css.matchAll(/var\(--dbm-([a-z0-9-]+)/g)].map((match) => match[1] as string))];
const listedTokens = new Set(
  [...mdx.matchAll(/<TokenRow token="([^"]+)"/g)].flatMap((match) => tokensOfRow(match[1] as string)).map((token) => token.replace(/\./g, "-")),
);

describe("IconButton's Docs page", () => {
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
