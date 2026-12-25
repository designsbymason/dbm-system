#!/usr/bin/env node
/**
 * Generates everything `@dbm-system/icons` ships, from the installed `@phosphor-icons/react` (ADR-0274). Re-exporting Phosphor with
 * `export *` passed three of its faults on: an icon could not be imported in a server file, `require()` crashed, and TypeScript found no
 * icon under `nodenext`. So `dist/` holds:
 *
 * - `index.js`: `"use client"`, then every name re-exported one by one. The names have to be written out: from a client file that says
 *   `export *`, Next.js ships every icon to the browser.
 * - `index.cjs`: Phosphor's ES modules bundled into one CommonJS file. Phosphor's own is `.js` in a `"type": "module"` package, which
 *   Node reads as an ES module and cannot run.
 * - `index.d.ts` and `index.d.cts`: `src/types.d.ts`, then one declaration for each icon. Phosphor's types import each other without file
 *   extensions, which `nodenext` does not follow.
 * - `phosphor-license.txt`: Phosphor's licence, which has to travel with the copy in `index.cjs`.
 *
 * Fails when Phosphor exports something this does not know how to type, so an update cannot drop or mistype a name unseen.
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

/* eslint-disable no-console -- a build step's one line of output */

const PACKAGE = fileURLToPath(new URL("..", import.meta.url));
const DIST = join(PACKAGE, "dist");
const PHOSPHOR = dirname(createRequire(import.meta.url).resolve("@phosphor-icons/react/package.json"));
const SOURCE = '"@phosphor-icons/react"';
/** What Phosphor exports that is not an icon: the first two are typed in `src/types.d.ts`, `SSR` below. */
const NOT_ICONS = ["IconBase", "IconContext", "SSR"];

const phosphor = await import(pathToFileURL(join(PHOSPHOR, "dist", "index.es.js")).href);
const { version } = JSON.parse(readFileSync(join(PHOSPHOR, "package.json"), "utf8"));
const names = Object.keys(phosphor).sort();
const icons = names.filter((name) => !NOT_ICONS.includes(name));

// Each icon's picture (in the regular weight), which an editor shows on hover, and what replaces a deprecated name, from Phosphor's types.
const previews = new Map();
const replacements = new Map();
const typesFolder = join(PHOSPHOR, "dist", "csr");
let deprecations = 0;
for (const file of readdirSync(typesFolder).filter((name) => name.endsWith(".d.ts"))) {
  const text = readFileSync(join(typesFolder, file), "utf8");
  const picture = /@regular (!\[img\]\([^)]*\))/.exec(text)?.[1];
  for (const [, name] of text.matchAll(/\bI as (\w+)/g)) previews.set(name, picture);
  for (const [, replacement, name] of text.matchAll(/\/\*\* @deprecated Use (\w+) \*\/\s*export declare const (\w+): Icon;/g)) replacements.set(name, replacement);
  deprecations += text.split("@deprecated").length - 1;
}

const problems = [
  ...NOT_ICONS.filter((name) => !names.includes(name)).map((name) => `${name} is gone`),
  ...icons.filter((name) => phosphor[name].$$typeof !== Symbol.for("react.forward_ref")).map((name) => `${name} is not an icon component, so it needs a type of its own`),
  ...icons.filter((name) => !previews.get(name) && !replacements.has(name)).map((name) => `${name} has no picture and no replacement in the types`),
  ...(deprecations === replacements.size ? [] : [`${deprecations} names are deprecated in the types, but ${replacements.size} were read`]),
];
if (problems.length > 0) {
  console.error(`icons: @phosphor-icons/react ${version} is not what scripts/build.mjs expects:\n${problems.map((problem) => `  ${problem}`).join("\n")}`);
  process.exit(1);
}

const declare = (name) => `/** ${replacements.has(name) ? `@deprecated Use ${replacements.get(name)}` : previews.get(name)} */\nexport declare const ${name}: Icon;`;
const types = `${readFileSync(join(PACKAGE, "src", "types.d.ts"), "utf8")}
${icons.map(declare).join("\n")}

/** The same icons without \`IconContext\`, for React Server Components. The icons above work there too. */
export declare namespace SSR {
${Object.keys(phosphor.SSR).map((name) => `  const ${name}: ${name === "SSRBase" ? "typeof IconBase" : "Icon"};`).join("\n")}
}
`;

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST);
writeFileSync(join(DIST, "index.js"), `"use client";\nexport {\n${names.map((name) => `  ${name},`).join("\n")}\n} from ${SOURCE};\n`);
writeFileSync(join(DIST, "index.d.ts"), types);
writeFileSync(join(DIST, "index.d.cts"), types);
writeFileSync(join(DIST, "phosphor-license.txt"), readFileSync(join(PHOSPHOR, "LICENSE")));
await build({
  stdin: { contents: `export { ${names.join(", ")} } from ${SOURCE};`, resolveDir: PACKAGE },
  bundle: true,
  format: "cjs",
  platform: "neutral",
  conditions: ["import"],
  external: ["react"],
  minify: true,
  banner: { js: `"use client";\n/*! Includes @phosphor-icons/react ${version}, MIT, see phosphor-license.txt */` },
  outfile: join(DIST, "index.cjs"),
  logLevel: "warning",
});
console.log(`icons: ${icons.length} names, from @phosphor-icons/react ${version}`);
