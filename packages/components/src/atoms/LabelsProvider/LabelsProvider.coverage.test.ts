import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// Every component with words or numbers of its own has to read the nearest LabelsProvider, or an app that translates once silently gets an
// English part. This reads the source: each `labels?: Partial<XLabels>` prop needs an `X` entry in `ComponentLabels` and a component that asks
// for it, and each `formatNumber` prop needs a component beside it that resolves it. A new component that forgets fails here, not in an app.
const SRC = join(dirname(fileURLToPath(import.meta.url)), "../..");

const files = readdirSync(SRC, { recursive: true, encoding: "utf8" }).filter((file) => /^(atoms|molecules|organisms|templates|internal)\//.test(file));
const read = (file: string) => readFileSync(join(SRC, file), "utf8");
const isComponentSource = (file: string) => /\.tsx?$/.test(file) && !/\.(stories|test|types|snippets)\./.test(file);
const sources = files.filter(isComponentSource);
const typesFiles = files.filter((file) => file.endsWith(".types.ts") && !file.startsWith("atoms/LabelsProvider/"));

/** Labels types a component passes to another one that reads them, with the entry that one uses. */
const READ_AS: Record<string, string> = {
  // The shells' skip links are the `SkipLink` atom.
  AppShellSkipLink: "SkipLink",
  PageShellSkipLink: "SkipLink",
};

/** Components whose `formatNumber` only goes on to a part that resolves it. */
const PASSES_ON = new Set([
  // Both hand it to `Input` (and `EditableText` to `Textarea`).
  "molecules/EditableText",
  "molecules/PasswordInput",
]);

const names = [
  ...new Set(typesFiles.flatMap((file) => [...read(file).matchAll(/^\s+labels\?:\s*Partial<(\w+)Labels>/gm)].map((match) => match[1] as string))),
].sort();
const withFormatter = [...new Set(typesFiles.filter((file) => /^\s+formatNumber\?:/m.test(read(file))).map((file) => dirname(file)))].sort();
const provided = [...read("atoms/LabelsProvider/LabelsProvider.types.ts").matchAll(/^ {2}(\w+)\?: Partial<(\w+)Labels>;$/gm)];

describe("every component with words of its own reads the LabelsProvider", () => {
  it("finds the components", () => {
    // Floors, so a pattern that stops matching cannot pass by finding nothing.
    expect(names.length).toBeGreaterThan(60);
    expect(withFormatter.length).toBeGreaterThan(30);
  });

  it.each(names)("%s", (name) => {
    const entry = READ_AS[name] ?? name;
    expect(provided.map((match) => match[1])).toContain(entry);
    const readers = sources.filter((file) => new RegExp(`(useProvidedLabels\\(|labelsKey=)"${entry}"`).test(read(file)));
    expect(readers.length).toBeGreaterThan(0);
  });

  it("names each entry after its labels type, and none that nothing uses", () => {
    expect(provided.filter((match) => match[1] !== match[2])).toEqual([]);
    expect(provided.map((match) => match[1]).filter((entry) => !names.includes(entry as string))).toEqual([]);
  });

  it.each(withFormatter.filter((folder) => !PASSES_ON.has(folder)))("%s writes its numbers with it", (folder) => {
    const readers = sources.filter((file) => dirname(file) === folder && /use(Provided)?FormatNumber\(/.test(read(file)));
    expect(readers.length).toBeGreaterThan(0);
  });

  // English written straight into a component, not in a labels object, is out of the provider's reach. What is listed here has a prop of its
  // own for it; the guide "Translate your app" lists the same ones. Anything else is a miss: put it in the component's labels.
  it("has no English default outside a labels object, but for the listed props", () => {
    const inline = /(?:^\s+|[{,] )(?:"[\w-]+": )?\w+ = ["`][A-Z][a-z]|(?:\?\?|\|\|)[^"`;=.\n]*["`][A-Z][a-z]/;
    const found = sources
      .filter((file) => !/(Kit|Anatomy)\.tsx$/.test(file))
      .filter((file) => read(file).split("\n").some((line) => inline.test(line) && !/^\s*(\*|\/\/)|console\./.test(line)));
    expect(found.sort()).toEqual([
      "atoms/BackToTop/BackToTop.tsx",
      "atoms/CloseButton/CloseButton.tsx",
      "atoms/Indicators/Indicators.tsx",
      "atoms/Tag/Tag.tsx",
      "molecules/Table/Table.tsx",
      // A last resort for a trigger with no text and no name, which is the app's mistake.
      "organisms/NavigationMenu/NavigationMenu.tsx",
    ]);
    const guide = read("guides/Translate.mdx");
    for (const name of ["BackToTop", "CloseButton", "Indicators", "Tag", "Table.Body", "FileUpload"]) expect(guide).toContain(`\`${name}\``);
  });

  it("leaves no component that falls back to plain digits by itself", () => {
    expect(sources.filter((file) => /^(\s+|.*[{,] )formatNumber = /m.test(read(file)) && !/const formatNumber = use/.test(read(file)))).toEqual([]);
  });
});
