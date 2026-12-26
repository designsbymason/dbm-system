import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { sampleCompanies } from "./sampleCompanies";

// The names in our examples are our own: the app is "dbM", a customer is one of `sampleCompanies`, and nobody real is quoted
// (`guidelines/07-storybook-and-documentation-standards.md` §4.2). Agents copy the examples, and the manifest ships them.
// (The tests run from the package's own folder.)
const folders = ["src", ".storybook", "e2e", "../../apps/docs/src", "../../scripts", "../../guidelines/figma"];
const files = folders.flatMap((folder) =>
  readdirSync(folder, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.(tsx?|mdx?|mjs|astro|json)$/.test(file) && !file.endsWith("sampleNames.test.ts"))
    .map((file) => ({ file: join(folder, file), code: readFileSync(join(folder, file), "utf8") })),
);

const borrowed =
  /\bacme\b|globex|initech|umbrella (ltd|group|corp)|"umbrella"|umbrella\.example|hooli|stark industries|wayne enterprises|wonka|cyberdyne|soylent|vandelay|massive dynamic|pied piper|northwind|steve[ _]jobs|dieter rams|design is how it works/i;

const known = new Set<string>(sampleCompanies);

describe("the names in our examples", () => {
  it("are looked for in every place that has examples", () => {
    for (const folder of folders) expect(files.some(({ file }) => file.startsWith(join(folder)))).toBe(true);
    expect(files.length).toBeGreaterThan(500);
  });

  it("are not borrowed from a film, a comic, another product or a real person", () => {
    const found = files.flatMap(({ file, code }) =>
      code.split("\n").flatMap((line, index) => (borrowed.test(line) ? [`${file}:${index + 1} ${line.trim().slice(0, 100)}`] : [])),
    );
    expect(found).toEqual([]);
  });

  it("take a sample customer from the shared list", () => {
    const customers = files.flatMap(({ file, code }) => [
      ...[...code.matchAll(/\bcustomer: "([^"]+)"/g)].map((match) => ({ file, name: match[1]! })),
      ...[...code.matchAll(/\["INV-\d+", "([^"]+)"/g)].map((match) => ({ file, name: match[1]! })),
    ]);
    // A column heading is not a customer.
    const names = customers.filter(({ name }) => name !== "Customer");
    expect(names.length).toBeGreaterThan(30);
    expect(names.filter(({ name }) => !known.has(name))).toEqual([]);
  });
});
