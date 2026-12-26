import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// The guide tells a consumer which tokens a brand sets and which pairs to measure, and gives an example brand. This holds the three
// together: the example sets every token two shipped brands differ in, and passes its own table (ADR-0288).
// (The tests run from the package's own folder.)
const guide = readFileSync(join(process.cwd(), "src/guides/CustomTheme.mdx"), "utf8");
const { tokens } = JSON.parse(readFileSync(join(process.cwd(), "../tokens/build/tokens.json"), "utf8")) as {
  tokens: { name: string; layer: string; values?: Record<string, string> }[];
};

function example(mode: "light" | "dark") {
  const block = new RegExp(`:root\\[data-theme="harbor-${mode}"\\] \\{([^}]*)\\}`).exec(guide)?.[1] ?? "";
  return Object.fromEntries([...block.matchAll(/(--dbm-[a-z-]+): (#[0-9a-f]{6});/g)].map(([, name, value]) => [name as string, value as string]));
}

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const channel = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
  const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y) as [number, number];
  return (high + 0.05) / (low + 0.05);
};

const names = (cell: string) => cell.match(/--dbm-[a-z-]+/g) ?? [];
const pairs = [...guide.matchAll(/\["(`--dbm[^"]+)", "(`--dbm[^"]+)", "([\d.]+):1"\]/g)].flatMap(([, these = "", those = "", floor]) =>
  names(these).flatMap((one) => names(those).map((other) => ({ one, other, floor: Number(floor) }))),
);

describe.each(["light", "dark"] as const)("the guide's example brand, %s", (mode) => {
  const own = example(mode);
  const value = (name: string) => own[name] ?? tokens.find((token) => token.name === name)?.values?.[`purple-${mode}`] ?? "";

  it("sets every token the shipped brands differ in", () => {
    const differ = tokens.filter((token) => token.values && token.values[`purple-${mode}`] !== token.values[`emerald-${mode}`]).map((token) => token.name);
    expect(differ.length).toBeGreaterThan(6);
    expect(differ.filter((name) => !(name in own))).toEqual([]);
  });

  it("names only tokens that exist", () => {
    expect(Object.keys(own).filter((name) => !tokens.some((token) => token.name === name && token.layer === "semantic"))).toEqual([]);
  });

  it("passes the guide's contrast table", () => {
    expect(pairs.length).toBeGreaterThan(10);
    const low = pairs.map(({ one, other, floor }) => ({ pair: `${one} on ${other}`, ratio: contrast(value(one), value(other)), floor })).filter(({ ratio, floor }) => !(ratio >= floor));
    expect(low).toEqual([]);
  });
});
