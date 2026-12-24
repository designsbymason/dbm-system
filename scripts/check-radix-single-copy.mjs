#!/usr/bin/env node
/**
 * Checks that the lockfile resolves one version of each Radix package that holds shared state or
 * wraps the layer stack. Two copies of `dismissable-layer` mean two layer stacks (a popover opened
 * from a dialog stops being clickable with no error); two copies of `focus-scope` mean two focus
 * stacks, so a trap inside an overlay cannot pause the overlay's own. The rule and its history are in
 * guidelines/02-tech-stack-and-structure.md §3.2 (step 4) and ADR-0052.
 *
 * It also checks that every published package asks for its Radix packages by exact version (ADR-0273). A
 * consumer's install does not read this repository's lockfile, so a range such as `^1.1.23` gives them a newer
 * release than the exactly pinned packages share, and with it the second copy this check exists to prevent.
 * `check-fresh-app` looks at the result of a real install.
 *
 * Reads `pnpm-lock.yaml` and the package.json files only, so it needs no install. Exits non-zero when a package
 * resolves to more than one version or is asked for by a range. Run from the repository root:
 * `pnpm check-radix-single-copy`.
 */
import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { radixRanges, radixVersions } from "./radix-versions.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const lock = readFileSync(join(root, "pnpm-lock.yaml"), "utf8");

/** The shared packages that must resolve to exactly one version. */
const SHARED = [
  "@radix-ui/primitive",
  "@radix-ui/react-primitive",
  "@radix-ui/react-dismissable-layer",
  "@radix-ui/react-focus-scope",
  "@radix-ui/react-portal",
  "@radix-ui/react-presence",
  "@radix-ui/react-popper",
  "@radix-ui/react-slot",
  "@radix-ui/react-visually-hidden",
];

const versions = radixVersions(lock);

let failed = false;
for (const name of SHARED) {
  const found = versions.get(name);
  if (!found) continue; // not in the tree at all
  const list = found.join(", ");
  if (found.length > 1) {
    failed = true;
    console.error(`  FAIL  ${name} resolves to ${found.length} versions: ${list}`);
  } else {
    console.log(`  ok    ${name} ${list}`);
  }
}

for (const folder of readdirSync(join(root, "packages"), { withFileTypes: true })) {
  if (!folder.isDirectory()) continue;
  const manifest = JSON.parse(readFileSync(join(root, "packages", folder.name, "package.json"), "utf8"));
  if (manifest.private) continue;
  for (const range of radixRanges(manifest)) {
    failed = true;
    console.error(`  FAIL  ${manifest.name} asks for ${range}: a published package names one exact version (ADR-0273)`);
  }
}

if (failed) {
  console.error("\ncheck-radix-single-copy: failed. See guidelines/02-tech-stack-and-structure.md §3.2 (step 4).");
  process.exit(1);
}
console.log("\ncheck-radix-single-copy: one version of each shared Radix package, and every published range is exact");
