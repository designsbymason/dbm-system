#!/usr/bin/env node
/**
 * Collects the licence of each project that Storybook publishes inside its own files and that is not installed here, into
 * `embedded.json` (ADR-0295). Run it by hand when `generate-licenses.mjs` says a project has no notice, usually after a Storybook
 * update, and read what it adds before committing it:
 *
 *   node scripts/licenses/fetch-embedded.mjs <name> [<name> ...]
 *
 * It reads each package's own `package.json` and licence file from a public copy of npm. When Storybook names the version it uses, that
 * version is read; otherwise the newest one, so the notice is the project's current one. A package without a licence file is recorded
 * with the licence it declares and no text, and the generated file says so.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

/* eslint-disable no-console -- a CLI's progress lines */

const file = join(dirname(fileURLToPath(import.meta.url)), "embedded.json");
const known = JSON.parse(readFileSync(file, "utf8"));
const components = createRequire(new URL("../../../../packages/components/package.json", import.meta.url));
const storybook = JSON.parse(readFileSync(components.resolve("storybook/package.json"), "utf8"));
const ranges = { ...storybook.devDependencies, ...storybook.dependencies };

const get = async (url) => {
  const response = await fetch(url);
  return response.ok ? { url: response.url, text: await response.text() } : undefined;
};

async function licenceOf(name) {
  const range = /^[\^~]?\d/.test(ranges[name] ?? "") ? `@${ranges[name]}` : "";
  const manifest = await get(`https://unpkg.com/${name}${range}/package.json`);
  if (!manifest) throw new Error(`${name}: no package.json found`);
  const { version, license, licenses, author } = JSON.parse(manifest.text);
  for (const candidate of ["LICENSE", "LICENSE.md", "LICENSE.txt", "license", "LICENCE", "license.md", "License", "LICENSE-MIT", "LICENSE.BSD"]) {
    const found = await get(`https://unpkg.com/${name}@${version}/${candidate}`);
    if (found && !/^\s*<(!doctype|html)/i.test(found.text)) return { license: license ?? licenses?.[0]?.type, readFrom: version, text: found.text.trim() };
  }
  return { license: license ?? licenses?.[0]?.type, readFrom: version, author: typeof author === "string" ? author : author?.name, text: null };
}

const names = process.argv.slice(2);
for (let at = 0; at < names.length; at += 8) {
  await Promise.all(
    names.slice(at, at + 8).map(async (name) => {
      try {
        known[name] = await licenceOf(name);
        console.log(`${name}: ${known[name].license}${known[name].text ? "" : " (no licence file)"}`);
      } catch (error) {
        console.error(String(error));
        process.exitCode = 1;
      }
    }),
  );
}
writeFileSync(file, `${JSON.stringify(Object.fromEntries(Object.entries(known).sort(([a], [b]) => a.localeCompare(b))), null, 2)}\n`);
