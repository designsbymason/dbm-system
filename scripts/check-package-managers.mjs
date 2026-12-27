#!/usr/bin/env node
/**
 * Installs the packed packages into an empty app with npm, yarn (1 and 4) and Bun, after `pnpm build`. `check-fresh-app` tests an app in
 * depth, with pnpm only, and each package manager decides by itself which versions an install gets: that is how two copies of Radix's shared
 * packages reached new installs (ADR-0273). For each one, at the same time and each in its own folder with its own cache, it requires:
 *   1. the install to succeed, with the packed packages and not the ones on npm;
 *   2. one version of every Radix package in the lockfile it wrote;
 *   3. a small page to bundle with esbuild, with the stylesheets and a theme;
 *   4. a `Button`, a `Card` from its own path and an icon to render on the server.
 *
 * `--published` installs the latest release from npm with the command the website gives, in place of the packed packages: what a reader gets
 * today. Run it after a release (`RELEASING.md`).
 *
 * The package managers themselves come from npm, at the exact versions below, into the temporary folder. Needs the network. Nothing is
 * written into the repository. Exits non-zero on a failure. Run from the repository root: `pnpm check-package-managers [--published]`.
 */
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { build } from "esbuild";
import { radixVersionsIn } from "./radix-versions.mjs";

const run = promisify(execFile);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const published = process.argv.includes("--published");
/** What the website's install line names, and what comes in only as a dependency of those. */
const INSTALLED = ["components", "tokens", "icons"];
const PACKED = [...INSTALLED, "utils"];
/** The tools, by the name each has in the temporary folder. Raise them in a dependency refresh. */
const TOOLS = { bun: "1.5.0", yarn1: "npm:yarn@1.22.22", yarn4: "npm:@yarnpkg/cli-dist@4.19.0" };

if (!published && !existsSync(join(root, "packages", "components", "dist", "index.js"))) {
  console.error("check-package-managers: build the packages first (`pnpm build`).");
  process.exit(2);
}
const react = createRequire(join(root, "packages", "components", "package.json"))("react/package.json").version;

const PAGE = `import "@dbm-system/components/styles.css";
import "@dbm-system/components/base.css";
import "@dbm-system/tokens/css/purple-light.bundled.css";
import { createRoot } from "react-dom/client";
import { Button, Dialog } from "@dbm-system/components";
import { PlusIcon } from "@dbm-system/icons";

createRoot(document.getElementById("root")).render(
  <Dialog>
    <Dialog.Trigger asChild>
      <Button leadingIcon={PlusIcon}>Add</Button>
    </Dialog.Trigger>
  </Dialog>,
);
`;
const RENDER = `import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { Button } from "@dbm-system/components";
import { Card } from "@dbm-system/components/Card";
import { PlusIcon } from "@dbm-system/icons";

console.log(renderToString(createElement(Card, null, createElement(Button, { leadingIcon: PlusIcon }, "Add"))));
`;

// The real path: macOS names its temporary folder through a link, and yarn 4 finds a package by its exact path.
const work = realpathSync(mkdtempSync(join(tmpdir(), "dbm-package-managers-")));
const failures = [];
try {
  const tarballs = join(work, "tarballs");
  const tools = join(work, "tools");
  for (const folder of [tarballs, tools]) mkdirSync(folder);
  writeFileSync(join(tools, "package.json"), JSON.stringify({ private: true, dependencies: TOOLS }));
  await Promise.all([
    run("npm", ["install", "--no-audit", "--no-fund"], { cwd: tools }),
    ...(published ? [] : PACKED.map((name) => run("pnpm", ["pack", "--pack-destination", tarballs], { cwd: join(root, "packages", name) }))),
  ]);
  const tarball = (name) => readdirSync(tarballs).find((file) => file.startsWith(`dbm-system-${name}-`));
  const files = published ? {} : Object.fromEntries(PACKED.map((name) => [`@dbm-system/${name}`, `file:${join(tarballs, tarball(name))}`]));
  const names = INSTALLED.map((name) => `@dbm-system/${name}`);

  const bun = join(tools, "node_modules", ".bin", "bun");
  const yarn1 = join(tools, "node_modules", "yarn1", "bin", "yarn.js");
  const yarn4 = join(tools, "node_modules", "yarn4", "bin", "yarn.js");
  /** `add` is the command the website gives. `pins` is where each one is told to take a dependency of a dependency from a file. */
  const managers = [
    { label: "npm", command: ["npm"], install: ["install", "--no-audit", "--no-fund"], add: ["install", "--no-audit", "--no-fund"], pins: "overrides", lockfile: "package-lock.json", node: ["node"] },
    { label: "yarn 1", command: ["node", yarn1], install: ["install", "--non-interactive"], add: ["add", "--non-interactive"], pins: "resolutions", lockfile: "yarn.lock", node: ["node"] },
    // Yarn 4 keeps packages in zip files with no node_modules, so node runs through it.
    { label: "yarn 4", command: ["node", yarn4], install: ["install"], add: ["add"], pins: "resolutions", lockfile: "yarn.lock", node: ["node", yarn4, "node"] },
    { label: "Bun", command: [bun], install: ["install"], add: ["add"], pins: "overrides", lockfile: "bun.lock", node: [bun] },
  ];

  const check = async ({ label, command, install, add, pins, lockfile, node }) => {
    const app = join(work, label.replace(" ", ""));
    const cache = join(work, `${label.replace(" ", "")}-cache`);
    mkdirSync(app);
    const own = published ? {} : Object.fromEntries(names.map((name) => [name, files[name]]));
    writeFileSync(join(app, "package.json"), JSON.stringify({ name: "fresh-app", private: true, type: "module", dependencies: { react, "react-dom": react, ...own }, ...(published ? {} : { [pins]: files }) }));
    // Without a lockfile of its own, yarn 4 looks for a project in the folders above.
    if (label === "yarn 4") writeFileSync(join(app, "yarn.lock"), "");
    const env = {
      ...process.env,
      npm_config_cache: cache,
      npm_config_ignore_scripts: "true",
      YARN_CACHE_FOLDER: cache,
      YARN_ENABLE_GLOBAL_CACHE: "false",
      // In CI, yarn 4 refuses an install that would write a lockfile, which is the point here.
      YARN_ENABLE_IMMUTABLE_INSTALLS: "false",
      YARN_ENABLE_TELEMETRY: "0",
      // Yarn 4 passes over a version published in the last 24 hours, so on the day of a release it would install the one before.
      ...(published ? { YARN_NPM_MINIMAL_AGE_GATE: "0" } : {}),
      BUN_INSTALL_CACHE_DIR: cache,
    };
    const call = ([program, ...first], rest) => run(program, [...first, ...rest], { cwd: app, env, maxBuffer: 1 << 26 });
    const said = (error) => `${error.stdout ?? ""}${error.stderr ?? ""}`.trim().slice(-1200) || error.message;
    const steps = published ? [install, [...add, ...names]] : [install];
    try {
      for (const step of steps) await call(command, step).catch(() => call(command, step)); // The registry can hiccup: one more try.
    } catch (error) {
      failures.push(`${label}: the install failed twice:\n${said(error)}`);
      return;
    }
    const lock = readFileSync(join(app, lockfile), "utf8");
    if (!published && !lock.includes(tarball("utils"))) failures.push(`${label}: the packed @dbm-system/utils was not installed, so this looked at the one on npm`);
    const radix = radixVersionsIn(lockfile, lock);
    const twice = [...radix].filter(([, versions]) => versions.length > 1);
    if (radix.size === 0) failures.push(`${label}: no Radix package was found in ${lockfile}, so the single-copy check read nothing`);
    if (twice.length > 0) failures.push(`${label}: a new install gets two versions of ${twice.length} Radix packages: ${twice.map(([name, versions]) => `${name} ${versions.join(" and ")}`).join(", ")}`);

    writeFileSync(join(app, "page.jsx"), PAGE);
    writeFileSync(join(app, "render.mjs"), RENDER);
    try {
      await build({ entryPoints: [join(app, "page.jsx")], absWorkingDir: app, outdir: join(app, "out"), bundle: true, minify: true, jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' }, logLevel: "silent" });
      const css = readFileSync(join(app, "out", "page.css"), "utf8");
      if (!css.includes("Button_root") || !css.includes("--dbm-bg-brand:")) failures.push(`${label}: the bundled stylesheet lacks the Button's rules or the theme`);
    } catch (error) {
      failures.push(`${label}: the page does not bundle:\n${error.message.slice(0, 1200)}`);
    }
    try {
      const { stdout } = await call(node, ["render.mjs"]);
      if (!/Card_card/.test(stdout) || !/<button[^>]*Button_root/.test(stdout) || !stdout.includes("<svg")) failures.push(`${label}: the server's HTML lacks the Card, the Button or the icon: ${stdout.slice(0, 400)}`);
    } catch (error) {
      failures.push(`${label}: rendering on the server failed:\n${said(error)}`);
    }
    if (!failures.some((failure) => failure.startsWith(`${label}:`))) console.log(`  ${label}: installed, one version of each of the ${radix.size} Radix packages, bundled and rendered on the server`);
  };
  await Promise.all(managers.map(check));
} finally {
  rmSync(work, { recursive: true, force: true });
}

const what = published ? "the packages on npm" : "the packed packages";
if (failures.length > 0) {
  console.error(`check-package-managers: ${what} failed:`);
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}
console.log(`check-package-managers: ${what} install and work with npm, yarn and Bun`);
