import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// `src/componentCatalog.json` is where each component's tier and category are written down: one entry per component, keyed by
// the component's name, which is also the name of its folder (`src/atoms/Button`). The manifest, the Index page's table and
// the site's search read it, so a component belongs to one tier and one category in one place. These tests keep it complete
// and honest. (They run from the package's own folder.)
const root = join(process.cwd(), "src");

type Tier = "atom" | "molecule" | "organism" | "template";
interface Entry {
  tier: Tier;
  category: string;
  /** Other words people use for it, for a search. */
  keywords?: string[];
}

const catalog = JSON.parse(readFileSync(join(root, "componentCatalog.json"), "utf8")) as Record<string, Entry>;

/** The nine categories of `04-component-inventory.md`, which `07-storybook-and-documentation-standards.md` §3 lists in this order, and Shells, the one a template-level component has. */
const CATEGORIES = ["Layout", "Typography", "Inputs", "Data Display", "Navigation", "Feedback", "Overlay", "Media", "Utility", "Shells"];

const TIER_FOLDERS: Record<string, Tier> = { atoms: "atom", molecules: "molecule", organisms: "organism", templates: "template" };

// A folder in `src/templates` is a template-level component when the package exports it (an application shell), and otherwise a story-only
// example page, which is not a component and has no entry.
const barrel = readFileSync(join(root, "index.ts"), "utf8");

/** Every component folder (`src/atoms/Button`, …): a folder in a tier folder that holds the component's own stories. */
const folders = new Map<string, Tier>();
for (const [folder, tier] of Object.entries(TIER_FOLDERS)) {
  for (const name of readdirSync(join(root, folder))) {
    const dir = join(root, folder, name);
    if (!statSync(dir).isDirectory() || !existsSync(join(dir, `${name}.stories.tsx`))) continue;
    if (folder === "templates" && !barrel.includes(`./templates/${name}"`)) continue;
    folders.set(name, tier);
  }
}

describe("component catalog", () => {
  it("finds the components it is meant to cover", () => {
    expect(folders.size).toBeGreaterThan(100);
  });

  it("has an entry for every component", () => {
    const missing = [...folders.keys()].filter((name) => !(name in catalog));
    expect(missing, "add the component to src/componentCatalog.json with its tier and category").toEqual([]);
  });

  it("has no entry for a component that does not exist", () => {
    const extra = Object.keys(catalog).filter((name) => !folders.has(name));
    expect(extra, "remove the entry from src/componentCatalog.json").toEqual([]);
  });

  it("gives every component the tier of the folder it is in", () => {
    const wrong = Object.entries(catalog).filter(([name, entry]) => folders.has(name) && folders.get(name) !== entry.tier);
    expect(wrong.map(([name, entry]) => `${name}: ${entry.tier} but in ${folders.get(name)}'s folder`)).toEqual([]);
  });

  it("uses only the nine categories and Shells, and Shells only for a template-level component", () => {
    const wrong = Object.entries(catalog).filter(([, entry]) => !CATEGORIES.includes(entry.category));
    expect(wrong.map(([name, entry]) => `${name}: "${entry.category}"`)).toEqual([]);
    const shells = Object.entries(catalog).filter(([, entry]) => (entry.category === "Shells") !== (entry.tier === "template"));
    expect(shells.map(([name]) => name), "Shells is the category of the template tier, and only of it").toEqual([]);
  });

  it("keeps its entries in alphabetical order, so a change reads as one line", () => {
    const names = Object.keys(catalog);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" })));
  });

  // The sidebar lists every component in one group by its name alone, so a component's main stories are titled `Components/{Name}`;
  // its tier and category are the catalog's, never the title's. (A component's parts and checks are `Components/{Name}/{Part}`.)
  it("titles each component's main stories Components/{Name}", () => {
    const wrong: string[] = [];
    for (const name of Object.keys(catalog)) {
      const folder = Object.entries(TIER_FOLDERS).find(([, tier]) => tier === folders.get(name))?.[0];
      if (!folder) continue;
      const stories = readFileSync(join(root, folder, name, `${name}.stories.tsx`), "utf8");
      // The meta's title is the one under `Components/`; a story's own `title` arg (a dialog's heading, say) is not.
      const title = /^\s*title:\s*"(Components\/[^"]+)"/m.exec(stories)?.[1];
      if (title !== `Components/${name}`) wrong.push(`${name}: titled "${title}", not "Components/${name}"`);
    }
    expect(wrong).toEqual([]);
  });

  it("writes keywords in lower case, each once, and none that is the component's own name", () => {
    for (const [name, { keywords }] of Object.entries(catalog)) {
      if (!keywords) continue;
      expect(keywords.length, name).toBeGreaterThan(0);
      expect(new Set(keywords).size, name).toBe(keywords.length);
      for (const keyword of keywords) {
        expect(keyword, name).toMatch(/^[a-z0-9]+(?:[ -][a-z0-9]+)*$/);
        expect(keyword.replace(/[ -]/g, ""), name).not.toBe(name.toLowerCase());
      }
    }
  });
});
