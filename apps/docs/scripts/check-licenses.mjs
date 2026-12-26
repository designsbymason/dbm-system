#!/usr/bin/env node
/**
 * The licence check (ADR-0295): the assembled site has `third-party-licenses.txt`, the Terms of Use link to it, and it covers what is
 * there. It looks at the published files, not at the lists the file was made from:
 *
 * - every font file belongs to a family with a notice;
 * - every project named by a comment in a published script has a notice;
 * - the projects the site is known to be built on have one, with their copyright line;
 * - the builds' own lists of modules are not published.
 *
 *   node scripts/check-licenses.mjs [root]
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { embeddedIn } from "../../../scripts/third-party-modules.mjs";

/* eslint-disable no-console -- a CLI check's report */

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..", process.argv[2] ?? "_artifact");
const NAME = "third-party-licenses.txt";
const failures = [];
const text = existsSync(join(root, NAME)) ? readFileSync(join(root, NAME), "utf8") : "";
if (!text) failures.push(`${NAME} is missing: run generate-licenses`);

const names = new Set([...text.matchAll(/^(\S+(?: Sans \(font\))?)(?: \d\S*)? \([^)\n]+\)\n {2}https:/gm)].map((match) => match[1]));
const need = (name, why) => {
  if (!names.has(name)) failures.push(`${name} has no notice (${why})`);
};

for (const [name, copyright] of [
  ["react", "Meta Platforms"],
  ["react-dom", "Meta Platforms"],
  ["@radix-ui/react-dialog", "WorkOS"],
  ["@phosphor-icons/react", "Phosphor Icons"],
  ["storybook", "Storybook"],
  ["axe-core", "Mozilla Public License"],
  ["@fontsource/nunito", "The Nunito Project Authors"],
  ["@fontsource/lora", "The Lora Project Authors"],
]) {
  need(name, "the site is built on it");
  if (!text.includes(copyright)) failures.push(`${name}: "${copyright}" is not in the file`);
}

const FONTS = [
  [/^nunito-sans-/, "Nunito Sans (font)"],
  [/^nunito-/, "@fontsource/nunito"],
  [/^lora-/, "@fontsource/lora"],
];
let fonts = 0;
let scripts = 0;
for (const file of readdirSync(root, { recursive: true, encoding: "utf8" })) {
  if (basename(file) === "third-party-modules.json") failures.push(`${file} is published: it is only a list for generate-licenses`);
  if (/\.(woff2?|ttf|otf)$/.test(file)) {
    fonts += 1;
    const family = FONTS.find(([pattern]) => pattern.test(basename(file)));
    if (family) need(family[1], file);
    else failures.push(`${file} is a font this check does not know: add its notice, then its family here`);
  } else if (/\.m?js$/.test(file)) {
    scripts += 1;
    for (const name of embeddedIn(readFileSync(join(root, file), "utf8"))) need(name, file);
  }
}
if (fonts === 0 || scripts === 0) failures.push(`found ${fonts} fonts and ${scripts} scripts in ${relative(process.cwd(), root)}, so nothing was checked`);

const terms = [join(root, "terms", "index.html"), join(root, "terms.html")].find((file) => existsSync(file));
if (!terms || !readFileSync(terms, "utf8").includes(`href="/${NAME}"`)) failures.push(`the Terms of Use do not link to /${NAME}`);

if (failures.length > 0) {
  console.error(`check-licenses: ${failures.length} problem(s)\n${[...new Set(failures)].map((failure) => `  ${failure}`).join("\n")}`);
  process.exit(1);
}
console.log(`check-licenses: ok (${names.size} projects, ${fonts} font files, ${scripts} scripts)`);
