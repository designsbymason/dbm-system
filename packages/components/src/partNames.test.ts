import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import * as library from "./index";

const exported = library as unknown as Record<string, unknown>;
const compounds = Object.entries(exported).flatMap(([name, value]) =>
  (typeof value === "function" || typeof value === "object") && value !== null && /^[A-Z][a-z]/.test(name)
    ? Object.entries(value).filter(([key]) => /^[A-Z][a-z]/.test(key)).map(([key, part]) => ({ name, key, part }))
    : [],
);

describe("the parts of a component by their own names (ADR-0292)", () => {
  it("exports every part as the component's name and the part's together, and it is the same component", () => {
    expect(compounds.length).toBeGreaterThan(200);
    expect(compounds.filter(({ name, key, part }) => exported[`${name}${key}`] !== part).map(({ name, key }) => `${name}.${key}`)).toEqual([]);
  });

  it("recognises a child by its component only through `internal/partType`, so a part written in a server file is found too", () => {
    const files = readdirSync(__dirname, { recursive: true, encoding: "utf8" }).filter((file) => /\.tsx?$/.test(file) && !/\.(test|stories|snippets)\.|StoryKit|partType/.test(file));
    const direct = files.flatMap((file) =>
      readFileSync(join(__dirname, file), "utf8")
        .split("\n")
        .filter((line) => /\.type (===|!==) (?!Fragment\b)[A-Z]/.test(line) || /\.type as \{ displayName/.test(line))
        .map((line) => `${file}: ${line.trim()}`),
    );
    expect(direct).toEqual([]);
  });
});
