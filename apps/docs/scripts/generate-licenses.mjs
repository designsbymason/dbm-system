#!/usr/bin/env node
/**
 * Writes `third-party-licenses.txt` at the root of the assembled site (ADR-0295): the licence of every other project whose code or
 * font the website and Storybook publish. The two builds each leave a list of the packages in their output
 * (`third-party-modules.json`, scripts/third-party-modules.mjs); the projects inside Storybook's own prebuilt files are read from those
 * files. It fails, naming them, when a project has no notice, then removes the two lists so they are not published.
 *
 *   node scripts/generate-licenses.mjs <root>
 */
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { embeddedIn } from "../../../scripts/third-party-modules.mjs";
import { collectNotices, writeNotices } from "./licenses/notices.mjs";

/* eslint-disable no-console -- a CLI's report */

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "..", "..", "..");
const root = resolve(here, "..", process.argv[2] ?? "_artifact");
const records = JSON.parse(readFileSync(join(here, "licenses", "embedded.json"), "utf8"));
const stop = (message) => {
  console.error(`generate-licenses: ${message}`);
  process.exit(1);
};

const lists = [join(root, "third-party-modules.json"), join(root, "storybook", "third-party-modules.json")];
const packages = [];
const embedded = new Set();
for (const list of lists) {
  if (!existsSync(list)) stop(`${list} is missing; build the home page and Storybook again (the builds write it)`);
  const found = JSON.parse(readFileSync(list, "utf8"));
  packages.push(...found.packages);
  for (const name of found.embedded) embedded.add(name);
}

// Storybook's own frame is copied into the build already bundled, so no build of ours sees what is in it. `sb-manager` keeps the
// comments that name each source file; the add-ons are minified on the way, so they are read where they came from.
const components = createRequire(join(repo, "packages", "components", "package.json"));
const manager = join(root, "storybook", "sb-manager");
const storybook = dirname(components.resolve("storybook/package.json"));
const prebuilt = [
  ...readdirSync(manager).filter((file) => file.endsWith(".js")).map((file) => join(manager, file)),
  join(storybook, "dist", "core-server", "presets", "common-manager.js"),
  ...["addon-a11y", "addon-docs", "addon-vitest"].map((addon) => join(dirname(components.resolve(`@storybook/${addon}/package.json`)), "dist", "manager.js")),
];
let inFrame = 0;
for (const file of prebuilt) {
  if (!existsSync(file)) stop(`${file} is not where Storybook used to keep it; find where its add-ons' prebuilt files are now`);
  for (const name of embeddedIn(readFileSync(file, "utf8"))) {
    embedded.add(name);
    inFrame += 1;
  }
}
if (inFrame < 100) stop(`only ${inFrame} projects were found inside Storybook's prebuilt files; their path comments have probably changed`);

packages.push({ name: "storybook", version: JSON.parse(readFileSync(join(storybook, "package.json"), "utf8")).version, dir: storybook });
const { notices, missing } = collectNotices({ packages, embedded: [...embedded, "Nunito Sans (font)"] }, records, join(repo, "node_modules", ".pnpm", "node_modules"));
if (missing.length > 0) stop(`no license text for ${missing.join(", ")}\nAdd it with: node scripts/licenses/fetch-embedded.mjs ${missing.join(" ")}`);

writeFileSync(join(root, "third-party-licenses.txt"), writeNotices(notices));
for (const list of lists) rmSync(list);
console.log(`generate-licenses: ${notices.length} projects in third-party-licenses.txt`);
