import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The Docs page's "Design tokens used" table is written by hand, so it can drift from the stylesheet. This holds the two together for every
// token the stylesheet uses, in both directions. (The tests run from the package's own folder.)
const folder = join(process.cwd(), "src/atoms/Heading");
const css = readFileSync(join(folder, "Heading.module.css"), "utf8");
const mdx = readFileSync(join(folder, "Heading.mdx"), "utf8");

/** The tokens the stylesheet reads: `--dbm-text-primary` -> `text-primary`, the way a token row writes it (dots, not dashes). */
const cssTokens = [...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/var\(--dbm-([a-z0-9-]+)/g)].map((match) => match[1] as string);
const usedTokens = [...new Set(cssTokens)];

const fontSizeSteps = ["xs", "sm", "base", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl"];

/** One row may name a run of font sizes (`font-size.xs–font-size.6xl`); it stands for every step from the first to the last. */
function expand(token: string): string[] {
  const range = /^font-size\.(\w+)–font-size\.(\w+)$/.exec(token);
  if (!range) return [token.replace(/\./g, "-")];
  const from = fontSizeSteps.indexOf(range[1] as string);
  const to = fontSizeSteps.indexOf(range[2] as string);
  return fontSizeSteps.slice(from, to + 1).map((step) => `font-size-${step}`);
}
const listedTokens = new Set([...mdx.matchAll(/<TokenRow token="([^"]+)"/g)].flatMap((match) => expand(match[1] as string)));

describe("Heading's Docs page", () => {
  it("finds the tokens the stylesheet uses and the rows that list them", () => {
    expect(cssTokens.length).toBeGreaterThan(20);
    expect(listedTokens.size).toBeGreaterThan(20);
  });

  it.each(usedTokens)("lists the token %s in its design-tokens table", (token) => {
    expect(listedTokens.has(token), `add a <TokenRow token="…"> for --dbm-${token}`).toBe(true);
  });

  it.each([...listedTokens])("only lists the token %s if the component uses it", (token) => {
    expect(usedTokens.includes(token), `--dbm-${token} is listed but not used`).toBe(true);
  });
});
