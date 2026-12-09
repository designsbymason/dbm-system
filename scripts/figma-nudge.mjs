#!/usr/bin/env node
/**
 * Says which components drawn in the Figma library changed in code, and whether the tokens changed, so a change is not forgotten on
 * the Figma side (`guidelines/figma/06-maintenance.md`). Nothing in Figma updates itself, and `check-figma-map` catches only a change
 * to a prop; a stylesheet, a state or a token change shows nowhere else. It reads the files that differ between `--base` (default
 * `origin/main`) and the working tree, so committed and uncommitted changes both count, and prints what to run. It only prints: it
 * always exits 0 and never blocks a commit, a push or CI, because whether a change reaches Figma is a decision, and any edit to the
 * file waits for the maintainer's approval.
 *
 * A file counts when a consumer receives it (the same rule `check-changeset` uses, so tests, stories and docs pages do not). Run from the
 * repository root: `pnpm figma-nudge`. `.githooks/pre-push` runs it before a push to main.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { shipsToConsumers } from "./check-changeset.mjs";

const TIER_FOLDER = { atom: "atoms", molecule: "molecules", organism: "organisms" };
const TOKEN_SOURCE = /^packages\/tokens\/src\//;

/**
 * What changed that Figma may need to follow. `paths` are repository-relative changed files and `map` is `component-map.json`.
 * Returns `{ components: { Name: [files] }, tokens: [files] }`, the components in the map's order.
 */
export function figmaImpact(paths, map) {
  const components = {};
  const folders = Object.entries(map.components).map(([name, entry]) => [name, `packages/components/src/${TIER_FOLDER[entry.tier]}/${name}/`]);
  for (const path of paths) {
    if (!shipsToConsumers(path)) continue;
    const found = folders.find(([, folder]) => path.startsWith(folder));
    if (found) (components[found[0]] ??= []).push(path);
  }
  const tokens = paths.filter((path) => TOKEN_SOURCE.test(path) && shipsToConsumers(path));
  return { components, tokens };
}

/** The lines to print for an impact, or an empty list when nothing drawn changed. */
export function report({ components, tokens }) {
  const names = Object.keys(components);
  if (!names.length && !tokens.length) return [];
  const lines = ["figma-nudge: a change here may need to reach the Figma library (nothing is changed without your approval):"];
  for (const name of names) lines.push(`  ${name} is drawn and its source changed (${components[name].length} file${components[name].length === 1 ? "" : "s"}): run /figma-drift ${name}`);
  if (tokens.length) lines.push(`  tokens changed (${tokens.length} file${tokens.length === 1 ? "" : "s"}): run /figma-drift tokens, then /figma-sync tokens if a value differs`);
  return lines;
}

function arg(name, fallback) {
  const at = process.argv.indexOf(name);
  return at > 0 && process.argv[at + 1] ? process.argv[at + 1] : fallback;
}

function main() {
  const base = arg("--base", "origin/main");
  if (/^0+$/.test(base)) return;
  const head = arg("--head", "");
  let output;
  try {
    // With no `--head` the comparison is with the working tree, so uncommitted edits count.
    output = execFileSync("git", ["diff", "--name-only", base, ...(head ? [head] : [])], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  } catch {
    console.log(`figma-nudge: could not compare with ${base}, skipped.`);
    return;
  }
  const map = JSON.parse(readFileSync(new URL("../guidelines/figma/component-map.json", import.meta.url), "utf8"));
  const lines = report(figmaImpact(output.split("\n").filter(Boolean), map));
  console.log(lines.length ? lines.join("\n") : `figma-nudge: no drawn component or token changed (${base}${head ? `..${head}` : " and the working tree"}).`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
