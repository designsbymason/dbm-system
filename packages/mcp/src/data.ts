import { readFileSync } from "node:fs";
import { join } from "node:path";
import { locatePackage, SourceError, type Locate, type LocatedPackage } from "./sources";

/** One component or helper row of `manifest/index.json`. */
export interface IndexRow {
  name: string;
  summary: string;
  /** The component's file, relative to the `manifest` folder. */
  file: string;
  tier?: string;
  category?: string;
  /** For a helper, the component it supports. */
  helperOf?: string;
  /** Other words people use for it. A components package older than the release that added them has none. */
  keywords?: string[];
}

/** One type a component's or a function's entry defines, in its `types`. */
export interface TypeEntry {
  name: string;
  description: string;
  propsOf?: string;
  definedIn?: string;
  [key: string]: unknown;
}

/** A type by name, with the components and functions whose entries define it. */
export interface TypeRow {
  name: string;
  description: string;
  usedBy: string[];
}

/** One hook or function row of `manifest/index.json`. */
export interface UtilityRow {
  name: string;
  kind: string;
  summary: string;
}

/** `manifest/index.json`. */
export interface ManifestIndex {
  schemaVersion: number;
  package: string;
  version: string;
  components: IndexRow[];
  helpers: IndexRow[];
  utilities: UtilityRow[];
}

/** `manifest/utilities.json`: every hook, function and constant, in full. */
export interface UtilitiesFile {
  schemaVersion: number;
  utilities: Array<{ name: string; kind?: string; summary?: string; types?: TypeEntry[] } & Record<string, unknown>>;
  constants: Array<{ name: string } & Record<string, unknown>>;
}

/** One token of `tokens.json`. */
export interface TokenEntry {
  name: string;
  layer: string;
  group: string;
  type: string;
  values?: Record<string, string>;
  value?: string;
  aliases?: Record<string, string>;
  usedBy?: string[];
  purpose?: string;
}

/** `tokens.json`. */
export interface TokenIndex {
  version: string;
  themes: string[];
  tokens: TokenEntry[];
}

/** One drawn component's entry in `figma-map.json`: where it sits in the Figma library and which Figma property and value is which code prop and value. */
export interface FigmaMapEntry {
  tier: string;
  category: string;
  storybook: string;
  figma: { set: string; spec: string; page: string };
  variants: number;
  status: { state: string; reviewed?: string; approved?: string };
  properties: Record<string, unknown>;
  [key: string]: unknown;
}

/** `figma-map.json`: the components drawn in the Figma library, by name. A component that is not in it is not drawn. */
export interface FigmaMap {
  version: number;
  components: Record<string, FigmaMapEntry>;
}

/** The manifest schema version this server reads. A different version is refused rather than read wrongly. */
export const SUPPORTED_SCHEMA_VERSION = 1;

/** The Figma map version this server reads. */
export const SUPPORTED_FIGMA_MAP_VERSION = 1;

/** Which packages the data came from, for a tool to say what version it is describing. */
export interface SourceInfo {
  components: Pick<LocatedPackage, "name" | "version" | "origin">;
  tokens: Pick<LocatedPackage, "name" | "version" | "origin">;
  /** The folders searched for the project's packages, in order. */
  searched: readonly string[];
}

/** Everything the server reads, each file loaded on first use and kept for the life of the process. */
export interface DbmData {
  info(): SourceInfo;
  /**
   * When the components or the tokens came from the copy bundled with this server and not from the project, a message that says so
   * and how to fix it (ADR-0232); `undefined` when both came from the project.
   */
  note(): string | undefined;
  index(): ManifestIndex;
  /** One component's or helper's manifest entry, found by name without regard to case, or `undefined` when there is none. */
  component(name: string): { row: IndexRow; entry: unknown } | undefined;
  utilities(): UtilitiesFile;
  /** Every type an entry defines, by name. Empty for a components package older than the release that added them. */
  types(): TypeRow[];
  tokens(): TokenIndex;
  /** The map from each component drawn in the Figma library to the code; throws a `SourceError` when the installed package is older than the release that ships it. */
  figmaMap(): FigmaMap;
  /** The consumer guide that ships with the components package. */
  agentsGuide(): string;
  /** Up to `limit` names from `candidates` that are close to `name`, for "did you mean" messages. */
  suggest(name: string, candidates: readonly string[], limit?: number): string[];
}

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

/** The number of single-character edits between two strings, compared without regard to case. */
function editDistance(a: string, b: string): number {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  let previous = Array.from({ length: y.length + 1 }, (_, index) => index);
  for (let i = 1; i <= x.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= y.length; j += 1) {
      const cost = x[i - 1] === y[j - 1] ? 0 : 1;
      row[j] = Math.min((previous[j] ?? 0) + 1, (row[j - 1] ?? 0) + 1, (previous[j - 1] ?? 0) + cost);
    }
    previous = row;
  }
  return previous[y.length] ?? 0;
}

/**
 * Opens the installed packages, looking in `startDirs` in order and then at this server's own dependencies, and returns the readers.
 * `warnings` are what was wrong with a setting that named a folder; they go into the note a fallback carries. Nothing is read until
 * a reader is called.
 */
export function openData(startDirs: string | readonly string[], warnings: readonly string[] = [], locate: Locate = locatePackage): DbmData {
  const folders = typeof startDirs === "string" ? [startDirs] : startDirs;
  const cache = new Map<string, unknown>();
  const once = <T>(key: string, load: () => T): T => {
    if (!cache.has(key)) cache.set(key, load());
    return cache.get(key) as T;
  };
  const components = () => once("components-package", () => locate("@dbm-system/components", folders));
  const tokens = () => once("tokens-package", () => locate("@dbm-system/tokens", folders));

  const index = () =>
    once("index", () => {
      const pkg = components();
      const found = readJson<ManifestIndex>(pkg.resolveExport("manifest/index.json"));
      if (found.schemaVersion !== SUPPORTED_SCHEMA_VERSION) {
        throw new SourceError(
          `${pkg.name}@${pkg.version} has manifest schema version ${found.schemaVersion}, and this server reads version ${SUPPORTED_SCHEMA_VERSION}. Update @dbm-system/mcp.`,
        );
      }
      return found;
    });

  const entryOf = (row: IndexRow) => once(`entry:${row.file}`, () => readJson<{ name: string; types?: TypeEntry[] }>(join(components().resolveExport("manifest/index.json"), "..", row.file)));
  const utilities = () =>
    once("utilities", () => {
      const found = readJson<UtilitiesFile>(components().resolveExport("manifest/utilities.json"));
      if (found.schemaVersion !== SUPPORTED_SCHEMA_VERSION) {
        throw new SourceError(`The installed utilities file has schema version ${found.schemaVersion}, and this server reads version ${SUPPORTED_SCHEMA_VERSION}. Update @dbm-system/mcp.`);
      }
      return found;
    });

  return {
    info: () => ({
      components: { name: components().name, version: components().version, origin: components().origin },
      tokens: { name: tokens().name, version: tokens().version, origin: tokens().origin },
      searched: folders,
    }),
    note() {
      const bundled = [components(), tokens()].filter((pkg) => pkg.origin === "bundled");
      if (bundled.length === 0) return undefined;
      const described = bundled.map((pkg) => `${pkg.name}@${pkg.version}`).join(" and ");
      return [
        `These answers come from the copy bundled with @dbm-system/mcp (${described}), not from your project: no ${bundled.map((pkg) => pkg.name).join(" or ")} was found from ${folders.join(" or ")}.`,
        ...warnings,
        "Start the server from your project's root, or set DBM_SYSTEM_PROJECT_DIR (or pass --project <folder>) to it.",
      ].join(" ");
    },
    index,
    component(name) {
      const wanted = name.toLowerCase();
      const { components: rows, helpers } = index();
      // The file to open comes from the index row, never from the caller's text, so a name cannot reach another path.
      const row = [...rows, ...helpers].find((candidate) => candidate.name.toLowerCase() === wanted);
      if (!row) return undefined;
      return { row, entry: entryOf(row) };
    },
    utilities,
    types: () =>
      once("types", () => {
        const rows = new Map<string, TypeRow>();
        for (const { name: owner, types } of [...[...index().components, ...index().helpers].map(entryOf), ...utilities().utilities]) {
          for (const type of types ?? []) {
            // An entry that only points elsewhere, and one prop of another type, are not what a search for a type name is after.
            if (type.definedIn || type.propsOf || type.name.includes("[")) continue;
            const row = rows.get(type.name) ?? { name: type.name, description: type.description, usedBy: [] };
            row.usedBy.push(owner);
            rows.set(type.name, row);
          }
        }
        return [...rows.values()];
      }),
    tokens: () => once("tokens", () => readJson<TokenIndex>(tokens().resolveExport("tokens.json"))),
    figmaMap: () =>
      once("figma-map", () => {
        const pkg = components();
        const found = readJson<FigmaMap>(pkg.resolveExport("figma-map.json"));
        if (found.version !== SUPPORTED_FIGMA_MAP_VERSION) {
          throw new SourceError(`${pkg.name}@${pkg.version} has a Figma map of version ${found.version}, and this server reads version ${SUPPORTED_FIGMA_MAP_VERSION}. Update @dbm-system/mcp.`);
        }
        return found;
      }),
    agentsGuide: () => once("agents", () => readFileSync(join(components().root, "AGENTS.md"), "utf8")),
    suggest(name, candidates, limit = 3) {
      const wanted = name.toLowerCase();
      return candidates
        .map((candidate) => ({
          candidate,
          score: candidate.toLowerCase().includes(wanted) || wanted.includes(candidate.toLowerCase()) ? 0 : editDistance(name, candidate),
        }))
        .filter(({ score }) => score <= Math.max(2, Math.floor(name.length / 3)))
        .sort((a, b) => a.score - b.score || a.candidate.localeCompare(b.candidate))
        .slice(0, limit)
        .map(({ candidate }) => candidate);
    },
  };
}
