import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// A real-browser check that emulates a media feature (forced colours, reduced motion) shares its browser with every file that
// runs after it. Setting the default back (`"none"`, `"no-preference"`) leaves an override in place, which once broke an
// unrelated check in CI: only `features: []` clears it.
// (The tests run from the package's own folder.)
const files = readdirSync("src", { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".stories.tsx"))
  .map((file) => ({ file, code: readFileSync(join("src", file), "utf8") }))
  .filter(({ code }) => code.includes("Emulation.setEmulatedMedia"));

const setsADefault = /name: "(forced-colors|prefers-reduced-motion)", value: "(none|no-preference)"/;
// A helper that passes any value on, in a file that asks it for a default.
const passesAnyValueOn = /features: \[\s*\{ name: [^,}]+, value \}/;
const asksForADefault = /\bemulate\([^)]*"(none|no-preference)"\)/;
const clears = /features: \[\]|\? \[\]|: \[\]|emulate\(\[\]\)/;

describe("a check that emulates a media feature", () => {
  it("is found", () => {
    expect(files.length).toBeGreaterThan(30);
  });

  it.each(files)("clears it, and never sets the default back: $file", ({ code }) => {
    expect(code).toMatch(clears);
    expect(code).not.toMatch(setsADefault);
    expect(passesAnyValueOn.test(code) && asksForADefault.test(code)).toBe(false);
  });
});
