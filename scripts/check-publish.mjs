#!/usr/bin/env node
/**
 * Checks that each public package (the four libraries and `@dbm-system/mcp`, a program, ADR-0230) would publish correctly, after `pnpm build`:
 *   1. the packed file list holds the README, the LICENSE, package.json and the build, and none of the
 *      source, tests, stories or private files;
 *   2. publint finds nothing wrong with `exports`, `main` and the files they point at;
 *   3. @arethetypeswrong/cli finds the types resolving for ESM, CommonJS and bundler consumers (JSON and CSS data exports are left out of this one);
 *   4. the package.json inside the tarball `pnpm pack` makes has no `workspace:` specifier left, depends on a sibling public package at
 *      exactly this package's version (the packages are one fixed group, ADR-0202), and depends on no private package.
 *   5. the components package's `dist/index.js` and `dist/index.cjs` start with `"use client"` and the first one's source map still lines up (ADR-0227).
 *      Every component also has a path of its own (`@dbm-system/components/Button`), marked the same way, whose ES module, CommonJS file and
 *      types hold the same names, and every component and helper in the manifest is exported from one (ADR-0291). The package ships no
 *      source map for the CommonJS file or a stylesheet, stays under a size limit, and the docs state the stylesheet's real size.
 *   6. the icons package's two entries start with `"use client"`, its ES entry has no `export *`, and Phosphor, both entries and the types
 *      hold the same names, the CommonJS one read with `require()` (ADR-0274).
 * Exits non-zero on any failure, so CI fails the build.
 *
 * Run from the repository root: `pnpm check-publish`.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";
import { transform } from "esbuild";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGES = ["components", "tokens", "utils", "icons", "mcp"];
/** Packages that are programs, not libraries: a `bin` and no `exports` or types, so they are held to the bin rules and not to the library ones. */
const PROGRAMS = ["mcp"];

/** Files every library tarball must hold, and path patterns none may. A program holds the first four and its `bin` targets. */
const REQUIRED = ["package.json", "README.md", "LICENSE", "CHANGELOG.md", "dist/index.js", "dist/index.cjs", "dist/index.d.ts", "dist/index.d.cts"];
/** Extra files a package must hold: the components package ships its stylesheet (ADR-0175), the same one in a cascade layer (ADR-0289), the page styles (ADR-0276), the manifest with its schema (ADR-0204), the Figma map (ADR-0244) and AGENTS.md (ADR-0208), the tokens package its token index (ADR-0210), the icons package the licence of the copy of Phosphor in its CommonJS file (ADR-0274). */
const REQUIRED_EXTRA = { tokens: ["build/tokens.json"], icons: ["dist/phosphor-license.txt"], components: ["AGENTS.md", "dist/index.css", "dist/layer.css", "dist/base.css", "dist/manifest.json", "dist/manifest.schema.json", "dist/manifest/index.json", "dist/manifest/utilities.json", "dist/figma-map.json"] };
/** The most the components package may take on disk. It is about 19 MB; the source maps it no longer ships (ADR-0291) added 7 MB. */
const COMPONENTS_LIMIT_MB = 21;
const FORBIDDEN = [/^src\//, /(^|\/)__tests__\//, /\.(test|spec|stories)\.[cm]?[jt]sx?$/, /^\.env/, /^\.local\//, /^tsconfig/, /^node_modules\//, /^storybook-static\//];

/** The sections of a package.json whose entries an installer reads. */
const DEPENDENCY_SECTIONS = ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"];
/** The workspace packages that are never published; a published package must not depend on one. */
const PRIVATE = ["@dbm-system/eslint-config", "@dbm-system/tsconfig", "@dbm-system/manifest"];

/**
 * What is wrong with the package.json that `pnpm pack` put in a tarball: a `workspace:` specifier it did not rewrite (a publish through
 * npm would leave one, and installs of it fail), a sibling public package at a version other than the package's own, or a dependency on
 * a private package.
 */
function packedManifestProblems(packed, version, publicNames) {
  // `version` is undefined for a package that is still private, whose version the release does not move yet.
  const problems = [];
  for (const section of DEPENDENCY_SECTIONS) {
    for (const [dependency, range] of Object.entries(packed[section] ?? {})) {
      if (String(range).startsWith("workspace:")) problems.push(`${section}.${dependency} is still "${range}" in the tarball`);
      if (section === "devDependencies") continue;
      if (PRIVATE.includes(dependency)) problems.push(`${section}.${dependency} is a private package, which is never published`);
      if (version !== undefined && publicNames.includes(dependency) && range !== version) problems.push(`${section}.${dependency} is "${range}", not exactly ${version}`);
    }
  }
  return problems;
}

let failed = false;
const fail = (pkg, message) => {
  failed = true;
  console.error(`  FAIL  ${pkg}: ${message}`);
};

for (const name of PACKAGES) {
  const dir = join(root, "packages", name);
  const pkg = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  console.log(`\n${pkg.name}`);

  // Tools and bundlers read `pkg/package.json`, which a package with an `exports` map must list or `require` throws
  // ERR_PACKAGE_PATH_NOT_EXPORTED.
  const program = PROGRAMS.includes(name);
  if (!program && pkg.exports?.["./package.json"] !== "./package.json") fail(pkg.name, `exports does not list "./package.json"`);

  // A package that exposes CSS through `exports` must not say it has no side effects: a bundler is then free to drop `import "pkg/styles.css"`
  // from a production build, which leaves the app unstyled without an error (ADR-0207).
  const exposesCss = Object.values(pkg.exports ?? {}).some((target) => typeof target === "string" && target.endsWith(".css"));
  if (exposesCss && (pkg.sideEffects === false || (Array.isArray(pkg.sideEffects) && !pkg.sideEffects.some((entry) => entry.endsWith(".css"))))) {
    fail(pkg.name, `exports CSS but its sideEffects (${JSON.stringify(pkg.sideEffects)}) lets a bundler drop an import of it; list the CSS, or leave sideEffects out`);
  }

  // 1. The packed file list.
  const packed = JSON.parse(execFileSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], { cwd: dir, encoding: "utf8" }));
  const files = packed[0].files.map((file) => file.path);
  const bins = Object.values(pkg.bin ?? {}).map((target) => target.replace(/^\.\//, ""));
  for (const required of program ? [...REQUIRED.slice(0, 4), ...bins] : [...REQUIRED, ...(REQUIRED_EXTRA[name] ?? [])]) if (!files.includes(required)) fail(pkg.name, `the tarball is missing ${required}`);
  if (program && bins.length === 0) fail(pkg.name, "has no bin, which a program needs");
  // A program's bin is run by name, so it must start with a shebang and be executable.
  for (const target of bins) {
    const entry = packed[0].files.find((file) => file.path === target);
    if (entry && (entry.mode & 0o111) === 0) fail(pkg.name, `${target} is not executable in the tarball`);
    if (existsSync(join(dir, target)) && !readFileSync(join(dir, target), "utf8").startsWith("#!/usr/bin/env node\n")) fail(pkg.name, `${target} does not start with the node shebang`);
  }
  if (name === "components" && files.includes("dist/manifest.json")) {
    // The manifest says which release it describes, so a stale one is caught here.
    const shipped = JSON.parse(readFileSync(join(dir, "dist", "manifest.json"), "utf8"));
    if (shipped.version !== pkg.version) fail(pkg.name, `dist/manifest.json describes version ${shipped.version}, not ${pkg.version}`);
    // One file per component and per helper, and none for one that is gone (ADR-0206).
    for (const [folder, entries, noun] of [["components", shipped.components, "component"], ["helpers", shipped.helpers, "helper"]]) {
      const expectedFiles = new Set(entries.map((entry) => `dist/manifest/${folder}/${entry.name}.json`));
      for (const file of expectedFiles) if (!files.includes(file)) fail(pkg.name, `the tarball is missing ${file}`);
      for (const file of files) if (file.startsWith(`dist/manifest/${folder}/`) && !expectedFiles.has(file)) fail(pkg.name, `the tarball holds ${file}, which no ${noun} in the manifest has`);
    }
  }
  for (const path of files) if (FORBIDDEN.some((pattern) => pattern.test(path))) fail(pkg.name, `the tarball holds ${path}`);
  console.log(`  ${files.length} files in the tarball`);

  // The components package's two public entries are client code in the App Router (ADR-0227): each starts with the directive, and its
  // source map has the one empty first line that the directive adds, so it still lines up with the file.
  if (name === "components") {
    for (const entry of ["dist/index.js", "dist/index.cjs"]) {
      const code = readFileSync(join(dir, entry), "utf8");
      if (!code.startsWith('"use client";\n')) fail(pkg.name, `${entry} does not start with "use client"`);
      if (entry.endsWith(".cjs")) continue; // it ships no source map (ADR-0291)
      const { mappings } = JSON.parse(readFileSync(join(dir, `${entry}.map`), "utf8"));
      if (mappings !== "" && (!mappings.startsWith(";") || mappings.split(";").length > code.split("\n").length)) {
        fail(pkg.name, `${entry}.map does not line up with the file after the "use client" line was added`);
      }
    }
    console.log('  "use client" entries ok');

    // A path per component (ADR-0291). The expected list is the source's own: one `export * from "./tier/Name"` line each.
    const before = failed;
    for (const path of files) if (/\.(cjs|css)\.map$/.test(path)) fail(pkg.name, `the tarball holds ${path}, a source map that is left out for its size`);
    const sizeMb = packed[0].unpackedSize / 1e6;
    if (sizeMb > COMPONENTS_LIMIT_MB) fail(pkg.name, `the package is ${sizeMb.toFixed(1)} MB unpacked, over ${COMPONENTS_LIMIT_MB} MB: find what grew before raising the limit`);
    const paths = [...readFileSync(join(dir, "src", "index.ts"), "utf8").matchAll(/^export \* from "\.\/\w+\/(.+)";$/gm)].map(([, path]) => path);
    const load = createRequire(join(dir, "package.json"));
    const exportedFrom = new Map();
    for (const path of paths) {
      const [esm, cjs, types, cjsTypes] = ["js", "cjs", "d.ts", "d.cts"].map((extension) => `dist/components/${path}.${extension}`);
      const missing = [esm, cjs, types, cjsTypes].filter((file) => !files.includes(file));
      if (missing.length > 0) {
        fail(pkg.name, `the path "${pkg.name}/${path}" is missing ${missing.join(", ")}`);
        continue;
      }
      for (const file of [esm, cjs]) if (!readFileSync(join(dir, file), "utf8").startsWith('"use client";\n')) fail(pkg.name, `${file} does not start with "use client"`);
      const names = Object.keys(await import(pathToFileURL(join(dir, esm)).href)).sort();
      exportedFrom.set(path, names);
      const typed = (file) => [...readFileSync(join(dir, file), "utf8").matchAll(/^export \{ (.+) \} from/gm)].flatMap(([, list]) => list.split(", ")).sort();
      for (const [file, found] of [[cjs, Object.keys(load(`./${cjs}`)).sort()], [types, typed(types)], [cjsTypes, typed(cjsTypes)]]) {
        if (found.join() !== names.join()) fail(pkg.name, `${file} has ${found.join(", ") || "nothing"}, and ${esm} has ${names.join(", ")}`);
      }
    }
    const manifest = JSON.parse(readFileSync(join(dir, "dist", "manifest.json"), "utf8"));
    for (const [name, path] of [...manifest.components.map((entry) => [entry.name, entry.name]), ...manifest.helpers.map((entry) => [entry.name, entry.helperOf])]) {
      if (!exportedFrom.get(path)?.includes(name)) fail(pkg.name, `${name} is not exported from "${pkg.name}/${path}", where the guide says it is`);
    }
    // The size the docs give for the stylesheet, minified and gzipped as an app ships it.
    const { code: sheet } = await transform(readFileSync(join(dir, "dist", "index.css"), "utf8"), { loader: "css", minify: true });
    const sheetKb = gzipSync(sheet).length / 1000;
    for (const page of ["Installation", "Faq"]) {
      const said = readFileSync(join(dir, "src", "guides", `${page}.mdx`), "utf8").match(/stylesheet is about (\d+) KB/)?.[1];
      if (!said || Math.abs(Number(said) - sheetKb) > 5) fail(`${page}.mdx`, `says the stylesheet is about ${said ?? "(nothing)"} KB gzipped, and it is ${sheetKb.toFixed(0)} KB`);
    }
    if (failed === before) console.log(`  ${paths.length} component paths ok; ${sizeMb.toFixed(1)} MB unpacked; the stylesheet is ${sheetKb.toFixed(0)} KB gzipped, as the docs say`);
  }

  // The icons package is generated from Phosphor (ADR-0274), so what it ships is held against what Phosphor exports.
  if (name === "icons") {
    const before = failed;
    for (const entry of ["dist/index.js", "dist/index.cjs"]) if (!readFileSync(join(dir, entry), "utf8").startsWith('"use client";\n')) fail(pkg.name, `${entry} does not start with "use client"`);
    if (/export \*/.test(readFileSync(join(dir, "dist/index.js"), "utf8"))) fail(pkg.name, 'dist/index.js says "export *", from which Next.js ships every icon to the browser');
    const load = createRequire(join(dir, "package.json"));
    const expected = Object.keys(await import(pathToFileURL(join(dirname(load.resolve("@phosphor-icons/react/package.json")), "dist", "index.es.js")).href));
    const declared = (file) => [...readFileSync(join(dir, file), "utf8").matchAll(/^export declare (?:const|namespace) (\w+)/gm)].map(([, exported]) => exported);
    let required = [];
    try {
      required = Object.keys(load("./dist/index.cjs"));
    } catch (error) {
      fail(pkg.name, `dist/index.cjs cannot be loaded with require(): ${error.message}`);
    }
    for (const [file, found] of [
      ["dist/index.js", Object.keys(await import(pathToFileURL(join(dir, "dist/index.js")).href))],
      ["dist/index.cjs", required],
      ["dist/index.d.ts", declared("dist/index.d.ts")],
      ["dist/index.d.cts", declared("dist/index.d.cts")],
    ]) {
      const missing = expected.filter((exported) => !found.includes(exported));
      if (missing.length > 0) fail(pkg.name, `${file} is missing ${missing.length} of the ${expected.length} names Phosphor exports, such as ${missing.slice(0, 3).join(", ")}`);
    }
    if (failed === before) console.log(`  ${expected.length} names in both entries and the types, and "use client" entries ok`);
  }

  // 4. The package.json inside the tarball pnpm makes (the one a publish through pnpm sends).
  const packFolder = mkdtempSync(join(tmpdir(), "dbm-pack-"));
  try {
    execFileSync("pnpm", ["pack", "--pack-destination", packFolder], { cwd: dir, stdio: "pipe" });
    const tarball = readdirSync(packFolder).find((file) => file.endsWith(".tgz"));
    if (!tarball) {
      fail(pkg.name, "pnpm pack made no tarball");
    } else {
      const packed = JSON.parse(execFileSync("tar", ["-xzOf", join(packFolder, tarball), "package/package.json"], { encoding: "utf8" }));
      const problems = packedManifestProblems(packed, pkg.private ? undefined : pkg.version, PACKAGES.map((entry) => `@dbm-system/${entry}`));
      for (const problem of problems) fail(pkg.name, `the packed package.json: ${problem}`);
      if (problems.length === 0) console.log("  packed package.json ok");
    }
  } finally {
    rmSync(packFolder, { recursive: true, force: true });
  }

  // A JSON or CSS file exposed through `exports` (the schema, the stylesheet) is data, not a module: it has no types or module format for
  // attw to resolve, so it is left out of that check. publint still checks that the file exists.
  // A program has no types or module format for attw to look at, so it gets publint only.
  const dataEntrypoints = Object.keys(pkg.exports ?? {}).filter((entry) => entry.endsWith(".json") || entry.endsWith(".css"));
  const attwArgs = ["exec", "attw", "--pack", ".", ...(dataEntrypoints.length ? ["--exclude-entrypoints", ...dataEntrypoints] : [])];

  // 2 and 3. publint, then are-the-types-wrong, each on the packed package.
  for (const [label, command, args] of [
    ["publint", "pnpm", ["exec", "publint", "--pack", "pnpm", "--strict"]],
    ...(program ? [] : [["attw", "pnpm", attwArgs]]),
  ]) {
    const result = spawnSync(command, args, { cwd: dir, encoding: "utf8" });
    if (result.status !== 0) {
      fail(pkg.name, `${label} reported a problem`);
      console.error(`${result.stdout}${result.stderr}`);
    } else {
      console.log(`  ${label} ok`);
    }
  }
}

// 5. The consumer guide (ADR-0175): what it tells an app to import and set must exist.
const GUIDE_FILES = [...PACKAGES.map((name) => join("packages", name, "README.md")), join("packages", "components", "AGENTS.md"), ...["Installation", "QuickStart", "Frameworks", "Theming", "CustomTheme", "Testing"].map((page) => join("packages", "components", "src", "guides", `${page}.mdx`))];

/** The file in `directory` that `exports` maps `subpath` (`./css/purple-light.bundled.css`) to, or `undefined` when it does not. */
function resolveExport(directory, exportsMap, subpath) {
  for (const [key, target] of Object.entries(exportsMap)) {
    if (typeof target !== "string") continue;
    if (key === subpath) return join(directory, target);
    const star = key.indexOf("*");
    if (star === -1) continue;
    const [prefix, suffix] = [key.slice(0, star), key.slice(star + 1)];
    if (subpath.startsWith(prefix) && subpath.endsWith(suffix) && subpath.length >= key.length - 1) return join(directory, target.split("*").join(subpath.slice(prefix.length, subpath.length - suffix.length)));
  }
  return undefined;
}

for (const guide of GUIDE_FILES) {
  const text = readFileSync(join(root, guide), "utf8");
  for (const [, pkgName, subpath] of text.matchAll(/import "@dbm-system\/([a-z]+)\/([^"]+)"/g)) {
    const directory = join(root, "packages", pkgName);
    const exportsMap = JSON.parse(readFileSync(join(directory, "package.json"), "utf8")).exports ?? {};
    const target = resolveExport(directory, exportsMap, `./${subpath}`);
    if (!target) fail(guide, `imports "@dbm-system/${pkgName}/${subpath}", which the package's exports do not expose`);
    else if (!existsSync(target)) fail(guide, `imports "@dbm-system/${pkgName}/${subpath}", but ${target.replace(`${root}/`, "")} does not exist (run \`pnpm build\`?)`);
  }
  // A component's own path, by name (ADR-0291): the file must exist, spelled the same, and export what is imported.
  for (const [, names, path] of text.matchAll(/import \{ ([^}]+) \} from "@dbm-system\/components\/([^"]+)"/g)) {
    const folder = join(root, "packages", "components", "dist", "components");
    const known = existsSync(folder) ? readdirSync(folder, { recursive: true }) : [];
    if (!known.includes(`${path}.js`)) fail(guide, `imports "@dbm-system/components/${path}", which is not a component's path`);
    else {
      const exported = Object.keys(await import(pathToFileURL(join(folder, `${path}.js`)).href));
      for (const name of names.split(",").map((part) => part.trim()).filter(Boolean)) if (!exported.includes(name)) fail(guide, `imports ${name} from "@dbm-system/components/${path}", which does not export it`);
    }
  }
  for (const [, theme] of text.matchAll(/data-theme="([a-z]+-(?:light|dark))"/g)) {
    // A theme the same file writes out, as the guide to making one does, is the reader's own.
    if (text.includes(`:root[data-theme="${theme}"] {`)) continue;
    if (!existsSync(join(root, "packages", "tokens", "build", "css", `${theme}.bundled.css`))) fail(guide, `shows data-theme="${theme}", which has no bundled token file`);
  }
}
// Every token a consumer file names must exist, by the name an app writes (`--dbm-bg-brand`). The READMEs and AGENTS.md are read outside
// Storybook, where nothing explains the short form the Foundations pages use (`bg.brand`), so it may not appear in them.
const tokenNames = new Set(JSON.parse(readFileSync(join(root, "packages", "tokens", "build", "tokens.json"), "utf8")).tokens.map((token) => token.name));
for (const guide of [...GUIDE_FILES, ...["Introduction", "Faq"].map((page) => join("packages", "components", "src", "guides", `${page}.mdx`))]) {
  const text = readFileSync(join(root, guide), "utf8");
  for (const [name] of text.matchAll(/--dbm-[a-z0-9]+(?:-[a-z0-9]+)*(?![a-z0-9-]*[-*<])/g)) if (!tokenNames.has(name)) fail(guide, `names the token ${name}, which does not exist`);
  if (guide.endsWith(".mdx")) continue;
  for (const [, name] of text.matchAll(/`((?:color|bg|text|border|icon|space|radius)\.[a-z0-9.-]+)`/g)) fail(guide, `names the token ${name}; an app writes its CSS name, such as --dbm-bg-brand`);
}

// The install line: the same everywhere, naming components, and every package the file's text has an app import from, and neither utils nor
// the private tools (ADR-0209). A strict package manager only lets an app import a package it depends on.
const INSTALL = /^pnpm add (@dbm-system\/components[^\n]*)$/m;
const installLines = new Map();
for (const guide of GUIDE_FILES) {
  const text = readFileSync(join(root, guide), "utf8");
  const line = text.match(INSTALL)?.[1];
  if (!line) continue;
  installLines.set(guide, line);
  const installed = new Set([...line.matchAll(/@dbm-system\/([a-z-]+)/g)].map((match) => match[1]));
  const rest = text.replace(INSTALL, "");
  for (const name of ["tokens", "icons"]) if (!installed.has(name) && rest.includes(`@dbm-system/${name}`)) fail(guide, `names @dbm-system/${name} but its install line does not include it: ${line}`);
  for (const name of ["utils", "manifest", "eslint-config", "tsconfig"]) if (installed.has(name)) fail(guide, `its install line includes @dbm-system/${name}, which an app does not install: ${line}`);
}
if (new Set(installLines.values()).size > 1) fail("the consumer guide", `the install line differs between files: ${[...installLines].map(([guide, line]) => `${guide}: ${line}`).join("; ")}`);

// The consumer guide's font link must load the two families the tokens name, at every weight the tokens offer, and say
// the same in every guide file. (It used to be compared with Storybook's own link; Storybook self-hosts its fonts now,
// ADR-0215, while a consumer still chooses how to load them, ADR-0175.)
const FONT_LINK = /https:\/\/fonts\.googleapis\.com\/css2\?[^"\s]+/;
const typography = JSON.parse(readFileSync(join(root, "packages", "tokens", "src", "primitive", "typography.json"), "utf8"));
const families = ["primary", "secondary"].map((role) => typography["font-family"][role].$value[0]);
const weights = Object.values(typography["font-weight"]).map((token) => String(token.$value)).sort();
const fontLinks = new Map(GUIDE_FILES.map((guide) => [guide, readFileSync(join(root, guide), "utf8").match(FONT_LINK)?.[0]]).filter(([, link]) => link));
const guideFonts = fontLinks.get("packages/components/README.md");
if (!guideFonts) fail("packages/components/README.md", "has no Google Fonts link");
else {
  const asked = new Map([...new URL(guideFonts).searchParams.getAll("family")].map((spec) => {
    const [name, axes = ""] = spec.split(":");
    return [name.replaceAll("+", " "), (axes.split("@")[1] ?? "").split(";").filter(Boolean).sort()];
  }));
  for (const family of families) {
    const got = asked.get(family);
    if (!got) fail("packages/components/README.md", `its font link doesn't load ${family}, which the tokens name`);
    else if (got.join(";") !== weights.join(";")) fail("packages/components/README.md", `its font link loads ${family} at ${got.join(", ")}, but the tokens offer ${weights.join(", ")}`);
  }
}
if (new Set(fontLinks.values()).size > 1) fail("the consumer guide", `the font link differs between files: ${[...fontLinks].map(([guide, link]) => `${guide}: ${link}`).join("; ")}`);
if (!failed) console.log(`\nguide: ${GUIDE_FILES.length} files, every import and theme it shows resolves, and the font link loads ${families.join(" and ")} at ${weights.join(", ")}`);

if (failed) {
  console.error("\ncheck-publish: failed");
  process.exit(1);
}
console.log("\ncheck-publish: all packages ok");
