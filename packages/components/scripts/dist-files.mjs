#!/usr/bin/env node
/**
 * The package build's two file steps around `tsup` (ADR-0219):
 *
 * - `clean`, before it: empties `dist/`. The build runs two tsup configurations at once (the per-component ES modules
 *   and the single CommonJS file), so neither may clean the folder itself without racing the other.
 * - `prune`, after it: removes the stylesheet esbuild writes beside each per-component entry (`dist/atoms/Button.css`
 *   and so on). Nothing imports them: the package ships one stylesheet, `dist/index.css` (`./styles.css`, ADR-0175),
 *   which already holds every component's CSS, so the copies would only add weight to the published package. It then copies
 *   `src/base.css`, the optional page styles (`./base.css`, ADR-0276), which no component imports, so no bundle would hold them,
 *   and writes `dist/layer.css` (`./styles.layer.css`, ADR-0289): the same stylesheet inside the `components.dbm` cascade layer.
 * - `mark`, after `prune`: puts `"use client";` first in the two public entries, `dist/index.js` and `dist/index.cjs` (ADR-0227).
 *   Nothing else is marked: the exports map exposes only those two files, and the per-component modules are imported from them, so they
 *   are in the client graph too. The directive cannot be written in the source, because the build drops it (Rollup's tree shaking with
 *   a warning, esbuild without one from a module that is not an entry). Each entry's source map gets a leading `;`, which is the one
 *   empty line the directive adds, so the map stays exact.
 * - `figma-map`, last: copies the Figma library's map from each drawn component to the code (`guidelines/figma/component-map.json`) to
 *   `dist/figma-map.json`, unchanged, and exports it as `@dbm-system/components/figma-map.json` (ADR-0244). It fails when the map is
 *   missing, is not JSON or holds a file key, an address or a node id; `pnpm check-figma-map`, which the build runs just before it, checks it against the manifest.
 */
import { copyFileSync, existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

/* eslint-disable no-console -- a build step's one line of output */

const DIST = fileURLToPath(new URL("../dist", import.meta.url));
const KEEP = new Set(["index.css", "index.css.map"]);
const step = process.argv[2];

if (step === "clean") {
  rmSync(DIST, { recursive: true, force: true });
} else if (step === "prune") {
  let removed = 0;
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) {
        walk(path);
      } else if ((name.endsWith(".css") || name.endsWith(".css.map")) && !KEEP.has(relative(DIST, path))) {
        rmSync(path);
        removed += 1;
      }
    }
  };
  walk(DIST);
  copyFileSync(fileURLToPath(new URL("../src/base.css", import.meta.url)), join(DIST, "base.css"));
  const sheet = readFileSync(join(DIST, "index.css"), "utf8").replace(/\n?\/\*# sourceMappingURL=.*?\*\/\s*$/, "\n");
  if (/@(import|charset|namespace)\b/.test(sheet) || /@layer\b/.test(sheet)) {
    console.error("dist-files: dist/index.css holds an @import, @charset, @namespace or @layer, which can't be moved into a layer as it is (ADR-0289)");
    process.exit(1);
  }
  writeFileSync(
    join(DIST, "layer.css"),
    `/* The components' stylesheet in a cascade layer, for an app whose own classes are in a later one (ADR-0289). Import this or styles.css, never both. */\n@layer theme, base, components, utilities;\n@layer components.dbm {\n${sheet}}\n`,
  );
  console.log(`dist-files: removed ${removed} per-entry stylesheet files; dist/index.css is the package's stylesheet, dist/layer.css the same one in a cascade layer and dist/base.css the optional page styles`);
} else if (step === "mark") {
  const DIRECTIVE = '"use client";\n';
  for (const name of ["index.js", "index.cjs"]) {
    const file = join(DIST, name);
    const code = readFileSync(file, "utf8");
    if (code.startsWith(DIRECTIVE)) continue; // already marked: running the step twice changes nothing
    writeFileSync(file, DIRECTIVE + code);
    const mapFile = `${file}.map`;
    if (existsSync(mapFile)) {
      const map = JSON.parse(readFileSync(mapFile, "utf8"));
      map.mappings = `;${map.mappings}`;
      writeFileSync(mapFile, JSON.stringify(map));
    }
  }
  console.log('dist-files: dist/index.js and dist/index.cjs start with "use client"');
} else if (step === "figma-map") {
  const source = fileURLToPath(new URL("../../../guidelines/figma/component-map.json", import.meta.url));
  if (!existsSync(source)) {
    console.error("dist-files: guidelines/figma/component-map.json is missing, so the package would ship without the Figma map (ADR-0244)");
    process.exit(1);
  }
  const text = readFileSync(source, "utf8");
  let map;
  try {
    map = JSON.parse(text);
  } catch (error) {
    console.error(`dist-files: the Figma map is not valid JSON: ${error.message}`);
    process.exit(1);
  }
  if (typeof map.version !== "number" || typeof map.components !== "object") {
    console.error('dist-files: the Figma map has no numeric "version" and "components" object');
    process.exit(1);
  }
  if (/figma\.com|\bnode-id\b/i.test(text)) {
    console.error("dist-files: the Figma map names a Figma address or a node id, which a published file must not hold");
    process.exit(1);
  }
  copyFileSync(source, join(DIST, "figma-map.json"));
  console.log(`dist-files: dist/figma-map.json holds the map for ${Object.keys(map.components).length} drawn components`);
} else {
  console.error('dist-files: pass "clean", "prune", "mark" or "figma-map"');
  process.exit(1);
}
