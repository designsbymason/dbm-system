/**
 * Which other projects' code a build puts on the website (ADR-0295). The website's Astro build and the Storybook build both use the
 * plugin below: it writes the packages whose modules are in the output to `third-party-modules.json`, and
 * `apps/docs/scripts/generate-licenses.mjs` turns the two lists into `third-party-licenses.txt`, then removes them.
 *
 * Storybook publishes itself already bundled, with other projects inside its files. Those files keep a comment that names each source
 * file (`// ../node_modules/react/index.js`), so the packages inside are read from there (`embeddedIn`).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const nameIn = (path) => /^(@[^/]+\/[^/]+|[^/]+)/.exec(path)?.[1];

/** The installed package a module id belongs to, `{ name, dir }`, or `undefined` for our own code and virtual modules. */
export function packageOf(id) {
  const path = id.replace(/^\0/, "").replace(/\?.*$/, "");
  const at = path.lastIndexOf("/node_modules/");
  if (at === -1) return undefined;
  const name = nameIn(path.slice(at + "/node_modules/".length));
  if (!name || name.startsWith(".") || name.startsWith("@dbm-system/")) return undefined;
  return { name, dir: path.slice(0, at + "/node_modules/".length) + name };
}

/** The packages bundled inside an already built file, from its path comments. */
export function embeddedIn(code) {
  const names = new Set();
  for (const match of code.matchAll(/^\s*\/\/ \S*node_modules\/(\S+)/gm)) {
    const name = nameIn(match[1]);
    if (name && !name.startsWith(".")) names.add(name);
  }
  return names;
}

/**
 * The Vite plugin. `file` is where the list goes. A server build (Astro renders its pages in one) runs code that is never published, so
 * only its stylesheets, fonts and pictures count.
 */
export function thirdPartyModules(file) {
  const packages = new Map();
  const embedded = new Set();
  const add = (id) => {
    const found = packageOf(id);
    if (!found) return;
    if (!packages.has(found.dir)) {
      packages.set(found.dir, { name: found.name, version: JSON.parse(readFileSync(join(found.dir, "package.json"), "utf8")).version, dir: found.dir });
    }
    const path = id.replace(/^\0/, "").replace(/\?.*$/, "");
    if (/\.[cm]?js$/.test(path) && existsSync(path)) for (const name of embeddedIn(readFileSync(path, "utf8"))) embedded.add(name);
  };
  return {
    name: "dbm-third-party-modules",
    generateBundle(_options, bundle) {
      const isServer = this.environment ? this.environment.config.consumer === "server" : false;
      for (const output of Object.values(bundle)) {
        if (output.type === "asset") {
          for (const source of output.originalFileNames ?? []) add(source);
          continue;
        }
        for (const [id, { renderedLength }] of Object.entries(output.modules)) {
          const isStyle = /\.css(\?|$)/.test(id);
          if (isStyle || (!isServer && renderedLength > 0)) add(id);
        }
      }
      mkdirSync(dirname(file), { recursive: true });
      const list = [...packages.values()].sort((a, b) => a.name.localeCompare(b.name) || a.dir.localeCompare(b.dir));
      writeFileSync(file, `${JSON.stringify({ packages: list, embedded: [...embedded].sort() }, null, 2)}\n`);
    },
  };
}
