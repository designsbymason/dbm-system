#!/usr/bin/env node
/**
 * Installs the packed packages into a fresh app and checks that they work there (ADR-0175, ADR-0207), after `pnpm build`:
 *   1. packs the four public packages with pnpm, as a publish would;
 *   2. installs them into an empty app with pnpm (the install line the guide gives, literally: components, tokens and icons; utils comes in only as a dependency), which is not this repository's workspace (so nothing resolves by accident), and finds
 *      AGENTS.md and the manifest files where an agent looks for them;
 *   2b. reads the lockfile that install wrote and requires one version of every Radix package. This repository's own lockfile cannot show
 *      what a new install gets, because an install elsewhere resolves the published ranges afresh (ADR-0273);
 *   3. bundles a small entry with esbuild for production: React, a `Button`, `@dbm-system/components/styles.css` and the light and dark
 *      bundled token files, the way the consumer guide says;
 *   4. builds the same entry with webpack in production mode and requires the component stylesheet's rules to be in the output. esbuild
 *      and Vite keep a CSS import even when the package says `sideEffects: false`; webpack drops it, which leaves an app unstyled with
 *      no error (Next.js builds on it), so only this build can show that the package's `sideEffects` still keeps the stylesheet;
 *   4b. builds a Next.js App Router app (Turbopack and webpack) whose server page, with no "use client" of its own, imports components and
 *      icons, and requires the prerendered HTML to hold them, the browser code to leave out the icons the page does not use, and the page to
 *      hydrate in Chromium without an error (ADR-0227, ADR-0274), with right-to-left styles that follow `dir` and not `lang` (ADR-0284);
 *      A second server page is the guide's own, and a third uses the three heaviest components: the guide's page must stay small, which it
 *      does only when it imports each component by its own path (ADR-0291);
 *      Two more pages hold the same components with their parts by name, in a server file and in a client file, and must be drawn the same
 *      (ADR-0292, `fresh-app-parts.mjs`);
 *      The first page has a form of a `Select`, a `Slider` and a `RangeSlider`, sent with JavaScript off and on: the same values, once each;
 *   4c. loads the components and the icons with `require()` from a CommonJS script, and type-checks a file that imports an icon under
 *      `nodenext`, which are the two ways into the packages that no bundler takes (ADR-0274). A component's own path is loaded and typed too.
 *      A second file is checked with `exactOptionalPropertyTypes` and the package's own type files checked;
 *   6. starts `@dbm-system/mcp` from the app, as an agent's tooling would, and requires it to read the installed packages and answer a tool call
 *      (`packages/mcp/scripts/check-installed.mjs`);
 *   4d. builds an Astro app from the Frameworks guide's own commands and page, and requires the button in its HTML and the page's
 *      browser code to leave out the components it does not use (ADR-0291);
 *   4e. runs the Testing guide's own setup file and sample test in Vitest and jsdom, with a form, a `Slider`, an `Affix` and a `ThemeProvider` beside it;
 *   5. loads the page in Chromium and requires no errors, the component styles and the token CSS to have reached the bundle, and the
 *      button and, through `base.css`, the page itself (ADR-0276) to be drawn from the theme's tokens, in light and again after
 *      `data-theme` changes to dark;
 *   5a. loads the quick start's own page with the system set to dark: it has its `h1`, `ThemeProvider` turns it dark with no fade, and
 *      with the guide's head script it is dark in every frame;
 *   5c. loads the "Create your own theme" guide's own brand, built from its code blocks: the brand's colours reach a button in light and
 *      dark, the page keeps the defaults for the rest, and the page is dark with the system (ADR-0288);
 *   5d. builds a page with Tailwind 4 and `styles.layer.css`, as the Frameworks guide says, in both import orders, and with Tailwind 3 and
 *      `styles.css`: a class on a component wins and a component with no class keeps its look (ADR-0289);
 *   5e. serves the dialog page under a strict content security policy: the page doesn't scroll behind the dialog and only one scrollbar is
 *      drawn, and under the guide's own policy and nonce, in an esbuild and a webpack build, the browser blocks nothing (ADR-0290);
 *   5b. opens a `Combobox` and a `Select` inside a `Dialog`, chooses with the mouse and with the keyboard, and requires Escape to close only
 *      the list. Two copies of Radix's layer or focus package break exactly this, with no error (ADR-0052).
 * Needs the packages built, a Chromium for Playwright and the network (`pnpm install` of React, webpack, Next.js and the packages' dependencies; the two build tools are in the temporary app only). Nothing is
 * written into the repository. Exits non-zero on a failure.
 *
 * Run from the repository root: `pnpm check-fresh-app`.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { createServer as createHttpServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build, transform } from "esbuild";
import { comparePartPages, PART_CASES, startNext, writePartPages } from "./fresh-app-parts.mjs";
import { radixVersions } from "./radix-versions.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGES = ["components", "tokens", "utils", "icons"];
/** What is packed: the four public packages, and the MCP server, which is installed beside the app as a tool. */
const PACKED = [...PACKAGES, "mcp"];
const failures = [];
const fail = (message) => failures.push(message);

if (!existsSync(join(root, "packages", "components", "dist", "index.js"))) {
  console.error("check-fresh-app: build the packages first (`pnpm build`).");
  process.exit(2);
}
const { chromium } = createRequire(join(root, "packages", "components", "package.json"))("playwright");
const componentsDev = JSON.parse(readFileSync(join(root, "packages", "components", "package.json"), "utf8")).devDependencies;
const devVersion = (name) => componentsDev[name].replace(/^[\^~]/, "");
const reactVersion = devVersion("react");
const docsDeps = JSON.parse(readFileSync(join(root, "apps", "docs", "package.json"), "utf8"));
const docsVersion = (name) => (docsDeps.dependencies?.[name] ?? docsDeps.devDependencies[name]).replace(/^[\^~]/, "");
/** The first fenced code block in a guide that holds `text`, so what a reader copies is what is checked. */
const guideCode = (page, text) => {
  const source = readFileSync(join(root, "packages", "components", "src", "guides", `${page}.mdx`), "utf8");
  const found = [...source.matchAll(/```\w+\n([\s\S]*?)```/g)].map(([, code]) => code).find((code) => code.includes(text));
  if (!found) throw new Error(`${page}.mdx has no code block with "${text}"`);
  return found;
};
/** The most browser code all the Next.js app's pages may have together, React and Next.js included. They have about 1,620 KB with webpack, which copies shared code between them; every icon would add 5 MB. */
const NEXT_CLIENT_LIMIT_KB = 2000;
/** The most the guide's server page may add to an empty one while another page uses heavy components. It adds about 15 KB, and 400 KB from the main entry. */
const NEXT_PAGE_LIMIT_KB = 40;
/** The most browser code the guide's Astro page may have, React included. It has about 230 KB, and 1,350 KB from the main entry. */
const ASTRO_CLIENT_LIMIT_KB = 400;

const work = mkdtempSync(join(tmpdir(), "dbm-fresh-app-"));
try {
  // 1. Pack.
  const tarballs = join(work, "tarballs");
  mkdirSync(tarballs);
  for (const name of PACKED) execFileSync("pnpm", ["pack", "--pack-destination", tarballs], { cwd: join(root, "packages", name), stdio: "pipe" });
  const file = (name) => `file:${join(tarballs, readdirSync(tarballs).find((entry) => entry === `dbm-system-${name}-0.0.0.tgz` || entry.startsWith(`dbm-system-${name}-`)))}`;
  console.log(`  packed ${PACKED.length} packages`);

  // 2. An empty app. The tokens package is listed too, because the guide has the app import its CSS, and under a strict package manager
  // a package the app does not depend on is not importable.
  const app = join(work, "app");
  mkdirSync(app);
  writeFileSync(
    join(app, "package.json"),
    JSON.stringify({
      name: "fresh-app",
      private: true,
      type: "module",
      dependencies: {
        react: reactVersion,
        "react-dom": reactVersion,
        "@dbm-system/components": file("components"),
        "@dbm-system/tokens": file("tokens"),
        "@dbm-system/icons": file("icons"),
        "@dbm-system/mcp": file("mcp"),
      },
      // Only the temporary app has these; none of them is a dependency of this repository.
      devDependencies: { tailwindcss: "4.3.5", "@tailwindcss/cli": "4.3.5", tailwindcss3: "npm:tailwindcss@3.4.19", webpack: "5.101.0", "css-loader": "7.1.2", "style-loader": "4.0.0", next: "16.4.6", typescript: devVersion("typescript"), "@types/react": devVersion("@types/react"),
        astro: docsVersion("astro"), "@astrojs/react": docsVersion("@astrojs/react"),
        vitest: devVersion("vitest"), jsdom: devVersion("jsdom"), "@testing-library/react": devVersion("@testing-library/react"), "@testing-library/user-event": devVersion("@testing-library/user-event"), "@testing-library/dom": "10.4.2" },
    }),
  );
  // The packed packages depend on each other at the release version, which is not on the registry yet, so each is pointed at its tarball
  // (pnpm 11 reads overrides from pnpm-workspace.yaml, not package.json).
  writeFileSync(join(app, "pnpm-workspace.yaml"), `overrides:\n${PACKED.map((name) => `  "@dbm-system/${name}": ${JSON.stringify(file(name))}`).join("\n")}\n`);
  const install = () => execFileSync("pnpm", ["install", "--ignore-scripts"], { cwd: app, stdio: "pipe", encoding: "utf8" });
  try {
    install();
  } catch (first) {
    // The registry can hiccup; one more try before calling it a failure.
    try {
      install();
    } catch (second) {
      throw new Error(`pnpm install failed twice:\n${second.stderr ?? second.message}`);
    }
  }
  console.log("  installed into a fresh app");

  // 2b. One version of every Radix package in what a new install resolved.
  const radix = radixVersions(readFileSync(join(app, "pnpm-lock.yaml"), "utf8"));
  const twice = [...radix].filter(([, versions]) => versions.length > 1);
  if (radix.size === 0) fail("no Radix package was found in the fresh app's lockfile, so the single-copy check read nothing");
  else if (twice.length > 0) fail(`a new install gets two versions of ${twice.length} Radix packages: ${twice.map(([name, versions]) => `${name} ${versions.join(" and ")}`).join(", ")}`);
  else console.log(`  one version of each of the ${radix.size} Radix packages`);

  // What an agent looks for in the installed package (ADR-0208, ADR-0206): AGENTS.md at its root, and the manifest through its exports.
  const installed = createRequire(join(app, "package.json"));
  // Under pnpm's strict layout an app reaches only what it depends on: utils is internal, so it must not be importable from the app.
  try {
    installed.resolve("@dbm-system/utils");
    fail("@dbm-system/utils is importable from the app; it should only be a dependency of the components");
  } catch {}
  if (!existsSync(join(app, "node_modules", "@dbm-system", "components", "AGENTS.md"))) fail("AGENTS.md is not at the root of the installed components package");
  for (const entry of ["@dbm-system/components/manifest/index.json", "@dbm-system/components/manifest/components/Button.json", "@dbm-system/components/manifest.json"]) {
    try {
      installed.resolve(entry);
    } catch {
      fail(`${entry} does not resolve in the installed package`);
    }
  }

  // 3. Bundle for production.
  writeFileSync(
    join(app, "entry.jsx"),
    `import "@dbm-system/components/styles.css";
import "@dbm-system/components/base.css";
import "@dbm-system/tokens/css/purple-light.bundled.css";
import "@dbm-system/tokens/css/purple-dark.bundled.css";
import { createRoot } from "react-dom/client";
import { Button } from "@dbm-system/components";

createRoot(document.getElementById("root")).render(<Button>Save</Button>);
`,
  );
  // The page for 5b: two pickers in a dialog, one drawn over a Popover and one over Select.
  writeFileSync(
    join(app, "dialog.jsx"),
    `import "@dbm-system/components/styles.css";
import "@dbm-system/tokens/css/purple-light.bundled.css";
import { createRoot } from "react-dom/client";
import { Button, Combobox, Dialog, Select } from "@dbm-system/components";

createRoot(document.getElementById("root")).render(
  <Dialog>
    <Dialog.Trigger asChild>
      <Button>Add customer</Button>
    </Dialog.Trigger>
    <Dialog.Content>
      <Dialog.Header>
        <Dialog.Title>New customer</Dialog.Title>
      </Dialog.Header>
      <Dialog.Body>
        <Combobox aria-label="Country" options={[{ value: "ca", label: "Canada" }, { value: "mx", label: "Mexico" }]} />
        <Select aria-label="Plan" placeholder="Choose a plan">
          <Select.Option value="solo">Solo</Select.Option>
          <Select.Option value="team">Team</Select.Option>
        </Select>
      </Dialog.Body>
    </Dialog.Content>
  </Dialog>,
);
`,
  );
  // The page for 5a: the quick start's own App, in a provider that follows the system. It notes the page's colour in every frame.
  writeFileSync(join(app, "App.tsx"), guideCode("QuickStart", "export default function App"));
  writeFileSync(
    join(app, "start.jsx"),
    `import "@dbm-system/components/styles.css";
import "@dbm-system/components/base.css";
import "@dbm-system/tokens/css/purple-light.bundled.css";
import "@dbm-system/tokens/css/purple-dark.bundled.css";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "@dbm-system/components";
import App from "./App";

window.colours = [];
const note = () => {
  const colour = getComputedStyle(document.body).backgroundColor;
  if (window.colours.at(-1) !== colour) window.colours.push(colour);
  requestAnimationFrame(note);
};
note();
createRoot(document.getElementById("root")).render(<ThemeProvider mode="system"><App /></ThemeProvider>);
`,
  );
  // The page for 5c: the guide's own brand and its own entry file.
  writeFileSync(join(app, "harbor.css"), guideCode("CustomTheme", "/* harbor.css */"));
  writeFileSync(join(app, "brand.tsx"), guideCode("CustomTheme", "custom-theme.css"));
  await build({
    entryPoints: [{ in: join(app, "brand.tsx"), out: "brand" }, { in: join(app, "start.jsx"), out: "start" }, { in: join(app, "entry.jsx"), out: "app" }, { in: join(app, "dialog.jsx"), out: "dialog" }],
    absWorkingDir: app,
    bundle: true,
    format: "iife",
    platform: "browser",
    jsx: "automatic",
    minify: true,
    define: { "process.env.NODE_ENV": '"production"' },
    outdir: join(app, "out"),
    logLevel: "silent",
  });
  const css = existsSync(join(app, "out", "app.css")) ? readFileSync(join(app, "out", "app.css"), "utf8") : "";
  if (!css.includes("--dbm-bg-brand")) fail("the bundle has no token CSS (--dbm-bg-brand is not in it)");
  if (!/\.Button_root/.test(css)) fail("the bundle has no component CSS (the styles.css import did not reach it)");
  writeFileSync(
    join(app, "out", "index.html"),
    `<!doctype html><html data-theme="purple-light"><head><meta charset="utf-8"><link rel="stylesheet" href="app.css"></head><body><div id="root"></div><script src="app.js"></script></body></html>`,
  );
  writeFileSync(
    join(app, "out", "dialog.html"),
    `<!doctype html><html lang="en" data-theme="purple-light"><head><meta charset="utf-8"><link rel="stylesheet" href="dialog.css"></head><body><div id="root"></div><script src="dialog.js"></script></body></html>`,
  );
  const headScript = guideCode("Theming", "matchMedia");
  for (const [name, script] of [["start", ""], ["start-script", headScript]]) {
    writeFileSync(
      join(app, "out", `${name}.html`),
      `<!doctype html><html lang="en" data-theme="purple-light"><head><meta charset="utf-8"><title>My app</title>${script}<link rel="stylesheet" href="start.css"></head><body><div id="root"></div><script src="start.js"></script></body></html>`,
    );
  }
  console.log(`  bundled for production (${Math.round(css.length / 1024)} KB of CSS)`);

  // 4. webpack, production mode: the stylesheet's rules must survive its tree-shaking.
  writeFileSync(
    join(app, "entry-webpack.js"),
    `import "@dbm-system/components/styles.css";
import "@dbm-system/tokens/css/purple-light.bundled.css";
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { Button } from "@dbm-system/components";

createRoot(document.getElementById("root")).render(createElement(Button, null, "Save"));
`,
  );
  const webpack = createRequire(join(app, "package.json"))("webpack");
  const stats = await new Promise((resolve, reject) =>
    webpack(
      {
        mode: "production",
        context: app,
        entry: "./entry-webpack.js",
        output: { path: join(app, "out-webpack"), filename: "app.js" },
        module: { rules: [{ test: /\.css$/, use: ["style-loader", "css-loader"] }] },
        performance: { hints: false },
      },
      (error, result) => (error ? reject(error) : resolve(result)),
    ),
  );
  if (stats.hasErrors()) fail(`the webpack build failed: ${stats.toString({ all: false, errors: true })}`);
  else {
    const bundle = readFileSync(join(app, "out-webpack", "app.js"), "utf8");
    const before = failures.length;
    if (!/\.Button_root ?\{/.test(bundle)) fail("webpack dropped the component stylesheet: `@dbm-system/components/styles.css` is not kept by the package's sideEffects");
    if (!bundle.includes("--dbm-bg-brand:")) fail("webpack dropped the token CSS");
    if (failures.length === before) console.log(`  webpack production build keeps the stylesheet (${Math.round(bundle.length / 1024)} KB)`);
  }

  // 4b. A Next.js App Router app (ADR-0227): a server page, with no "use client" in its own files, imports components straight from the
  // package. It builds only because the package's entry starts with "use client"; without that, a server file that imports it fails at
  // build time (a hook or `createContext` is not a function). Built with Turbopack and with webpack, the HTML it prerenders must hold
  // the components, and the page is then loaded in Chromium to see it hydrate without an error.
  const nextApp = join(app, "next-app");
  mkdirSync(join(nextApp, "app"), { recursive: true });
  writeFileSync(join(nextApp, "package.json"), JSON.stringify({ name: "next-app", private: true, type: "module" }));
  writeFileSync(
    join(nextApp, "app", "layout.jsx"),
    `import "@dbm-system/components/styles.css";
import "@dbm-system/components/base.css";
import "@dbm-system/tokens/css/purple-light.bundled.css";
import "@dbm-system/tokens/css/purple-dark.bundled.css";

${guideCode("Frameworks", "suppressHydrationWarning").replace("\n\n<html", "\n\nexport default function Layout({ children }) {\n  return <html").trimEnd()}
}
`,
  );
  writeFileSync(
    join(nextApp, "app", "page.jsx"),
    `import { Button, Stack, Switch, Text } from "@dbm-system/components";
import { ArrowRightIcon, PlusIcon } from "@dbm-system/icons";
import { Fields } from "./fields";

export default function Page() {
  return (
    <Stack>
      <Text>Server page</Text>
      <ArrowRightIcon aria-hidden />
      <Button leadingIcon={PlusIcon}>Save</Button>
      <div dir="rtl">
        <Switch data-reads="right" defaultChecked>Right to left</Switch>
        <div dir="ltr"><Switch data-reads="left" defaultChecked>Left to right</Switch></div>
      </div>
      <form>
        <Fields />
        <button type="submit">Send</button>
      </form>
    </Stack>
  );
}
`,
  );
  // `Select.Option` is a part, which a server file can't read, so the fields are in a client file.
  writeFileSync(
    join(nextApp, "app", "fields.jsx"),
    `"use client";
import { RangeSlider, Select, Slider } from "@dbm-system/components";

export function Fields() {
  return (
    <>
      <Select aria-label="Plan" name="plan" required defaultValue="team">
        <Select.Option value="solo">Solo</Select.Option>
        <Select.Option value="team">Team</Select.Option>
      </Select>
      <Slider aria-label="Volume" name="volume" defaultValue={30} />
      <RangeSlider aria-label="Price" name="price" defaultValue={[20, 70]} />
    </>
  );
}
`,
  );
  // The guide's own server page, an empty page to measure it against, and a page with the heaviest components (ADR-0291).
  for (const [route, code] of [
    ["guide", guideCode("Frameworks", "a server component")],
    ["empty", `export default function Page() {\n  return <p>Empty</p>;\n}\n`],
    [
      "heavy",
      `import { CommandPalette, DataTable, DatePicker } from "@dbm-system/components";

export default function Page() {
  return (
    <>
      <DataTable aria-label="Rows" columns={[]} data={[]} />
      <DatePicker aria-label="Day" />
      <CommandPalette items={[{ id: "new", label: "New" }]} />
    </>
  );
}
`,
    ],
  ]) {
    mkdirSync(join(nextApp, "app", route), { recursive: true });
    writeFileSync(join(nextApp, "app", route, "page.jsx"), code);
  }
  writePartPages(nextApp);
  const nextBin = join(app, "node_modules", "next", "dist", "bin", "next");
  const nextEnv = { ...process.env, NEXT_TELEMETRY_DISABLED: "1", NODE_ENV: "production" };
  let nextOk = true;
  for (const [label, flags] of [["Turbopack", []], ["webpack", ["--webpack"]]]) {
    rmSync(join(nextApp, ".next"), { recursive: true, force: true });
    try {
      execFileSync("node", [nextBin, "build", ...flags], { cwd: nextApp, env: nextEnv, stdio: "pipe", encoding: "utf8" });
    } catch (error) {
      nextOk = false;
      fail(`the Next.js (${label}) build of a server page that imports the package failed:\n${String(error.stdout ?? "")}${String(error.stderr ?? error.message)}`.slice(0, 2000));
      continue;
    }
    const html = readFileSync(join(nextApp, ".next", "server", "app", "index.html"), "utf8");
    if (!/<button[^>]*class="[^"]*Button_root/.test(html) || !html.includes("Server page")) {
      nextOk = false;
      fail(`the Next.js (${label}) page was prerendered without the Button and the Text`);
    } else if (html.split("<svg").length - 1 !== 3) {
      nextOk = false;
      fail(`the Next.js (${label}) page was prerendered with ${html.split("<svg").length - 1} icons, not the 3 it has (two of its own and the Select's)`);
    } else console.log(`  Next.js App Router (${label}): a server page imports the packages and prerenders it`);
    const folder = join(nextApp, ".next", "static");
    // What one page loads: the scripts its prerendered HTML names.
    const pageKb = (route) => {
      const scripts = new Set([...readFileSync(join(nextApp, ".next", "server", "app", `${route}.html`), "utf8").matchAll(/\/_next\/static\/([^"'\\ ]+?\.js)/g)].map(([, path]) => path));
      return [...scripts].reduce((total, path) => total + statSync(join(folder, path)).size, 0) / 1000;
    };
    const [guideKb, heavyKb] = ["guide", "heavy"].map((route) => Math.round(pageKb(route) - pageKb("empty")));
    if (heavyKb < NEXT_PAGE_LIMIT_KB) fail(`the Next.js (${label}) page with heavy components adds only ${heavyKb} KB, so the comparison measured nothing`);
    if (guideKb > NEXT_PAGE_LIMIT_KB) fail(`the guide's Next.js (${label}) server page adds ${guideKb} KB, over the ${NEXT_PAGE_LIMIT_KB} KB limit: it carries components that only another page uses`);
    else console.log(`  Next.js App Router (${label}): the guide's server page adds ${guideKb} KB beside a page that adds ${heavyKb} KB`);
    const clientKb = Math.round(readdirSync(folder, { recursive: true }).filter((path) => path.endsWith(".js")).reduce((total, path) => total + statSync(join(folder, path)).size, 0) / 1000);
    if (clientKb > NEXT_CLIENT_LIMIT_KB) fail(`the Next.js (${label}) app has ${clientKb} KB of browser code, over the ${NEXT_CLIENT_LIMIT_KB} KB limit: is every icon in it?`);
    else console.log(`  Next.js App Router (${label}): ${clientKb} KB of browser code, without the unused icons`);
    // A build that aims at older browsers rewrites `:dir(rtl)` into a list of languages, so mirroring would follow `lang` and not `dir` (ADR-0284).
    const byLanguage = readdirSync(folder, { recursive: true }).filter((path) => path.endsWith(".css")).reduce((total, path) => total + readFileSync(join(folder, path), "utf8").split(":lang(").length - 1, 0);
    if (byLanguage > 0) fail(`the Next.js (${label}) stylesheet picks styles by language in ${byLanguage} places: right-to-left styles follow \`lang\` instead of \`dir\``);
    else console.log(`  Next.js App Router (${label}): no style depends on the page's language`);
    const running = await startNext({ nextBin, nextApp, env: nextEnv });
    const partsBrowser = await chromium.launch();
    try {
      const problems = await comparePartPages(partsBrowser, running.url);
      if (problems.length > 0) fail(`parts by their own names in a Next.js (${label}) server file:\n  ${problems.join("\n  ")}`);
      else console.log(`  Next.js App Router (${label}): ${Object.keys(PART_CASES).length} components are drawn the same from a server file and from a client file`);
    } finally {
      await partsBrowser.close();
      running.stop();
    }
  }
  if (nextOk) {
    // The last build is webpack's; run it and hydrate the page.
    const { url, output, stop } = await startNext({ nextBin, nextApp, env: nextEnv });
    const browser = await chromium.launch();
    try {
      // Dark, so the layout's script changes the attribute the server wrote, which React must not report.
      const page = await browser.newPage({ colorScheme: "dark" });
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
      await page.goto(`${url}/`);
      await page.waitForSelector("button");
      // Hydration runs once the scripts have loaded; a mismatch or a client-reference error is reported through the console or as a page error.
      await page.waitForLoadState("networkidle");
      const theme = await page.evaluate(() => document.documentElement.dataset.theme);
      if (theme !== "purple-dark") fail(`the Next.js page is ${theme} with the system set to dark: the guide's head script did not run`);
      // Right to left in an English page, and left to right inside that: a switch that is on has its thumb in the end half of its track.
      const thumbs = await page.evaluate(() =>
        [...document.querySelectorAll("[data-reads]")].map((element) => {
          const track = element.matches('[role="switch"]') ? element : element.querySelector('[role="switch"]');
          const thumb = [...track.querySelectorAll("*")].find((part) => getComputedStyle(part).position === "absolute").getBoundingClientRect();
          const box = track.getBoundingClientRect();
          const place = thumb.left < box.left || thumb.right > box.right ? "outside" : thumb.left + thumb.right < box.left + box.right ? "left" : "right";
          return { reads: element.dataset.reads, place };
        }),
      );
      if (JSON.stringify(thumbs) !== JSON.stringify([{ reads: "right", place: "left" }, { reads: "left", place: "right" }])) fail(`in the Next.js production page a switch does not follow \`dir\`: ${JSON.stringify(thumbs)}`);
      else console.log("  Next.js App Router: a switch follows the nearest `dir`, whatever the page's language");
      // The form, sent by a real press with JavaScript off and on. The answer is in the address the browser goes to.
      const expected = "plan=team&volume=30&price[]=20&price[]=70";
      for (const javaScriptEnabled of [false, true]) {
        const context = await browser.newContext({ javaScriptEnabled });
        const formPage = await context.newPage();
        await formPage.goto(`${url}/`);
        await formPage.waitForLoadState("networkidle");
        await formPage.getByRole("button", { name: "Send" }).click();
        const sent = await formPage.waitForURL(/\?/, { timeout: 5000 }).then(() => decodeURIComponent(new URL(formPage.url()).search.slice(1)), () => "nothing: the form was not sent");
        if (sent !== expected) fail(`the Next.js form with JavaScript ${javaScriptEnabled ? "on" : "off"} sent ${sent}, not ${expected}`);
        else console.log(`  Next.js App Router: a form with JavaScript ${javaScriptEnabled ? "on" : "off"} sends its Select and slider values, once each`);
        await context.close();
      }
      if (errors.length > 0) fail(`the Next.js page reported errors in the browser: ${errors.join("; ")}`);
      else console.log("  Next.js App Router: the server-rendered page hydrates without an error");
    } catch (error) {
      fail(`the Next.js page did not load: ${error instanceof Error ? error.message : String(error)}\n${output.join("").slice(-800)}`);
    } finally {
      await browser.close();
      stop();
    }
  }

  // 4c. `require()` from a script file: `node -e` would not do, because its global `exports` hides the crash this looks for.
  writeFileSync(
    join(app, "require.cjs"),
    `try {
  const { createElement } = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const { Button } = require("@dbm-system/components");
  const { PlusIcon } = require("@dbm-system/icons");
  if (!renderToStaticMarkup(createElement(Button, { leadingIcon: PlusIcon }, "Add")).includes("<svg")) throw new Error("the Button was drawn without its icon");
} catch (error) {
  // Only the message: Node's own report also prints the failing line, which is megabytes long in a minified file.
  console.error(error.message.split("\\n")[0]);
  process.exit(1);
}
`,
  );
  const required = spawnSync("node", ["require.cjs"], { cwd: app, encoding: "utf8" });
  writeFileSync(join(app, "require-path.cjs"), `const { Button } = require("@dbm-system/components/Button");\nif (Button !== require("@dbm-system/components").Button) throw new Error("two copies of Button");\n`);
  writeFileSync(join(app, "import-path.mjs"), `import { Button } from "@dbm-system/components/Button";\nimport { Button as main } from "@dbm-system/components";\nif (Button !== main) throw new Error("two copies of Button");\n`);
  for (const script of ["require-path.cjs", "import-path.mjs"]) {
    const loaded = spawnSync("node", [script], { cwd: app, encoding: "utf8" });
    if (loaded.status !== 0) fail(`a component's own path does not load (${script}): ${loaded.stderr.trim().split("\n").find((line) => line.includes("Error")) ?? ""}`);
    else console.log(`  a component's own path is the same component as the main entry's (${script})`);
  }
  if (required.status !== 0) fail(`a CommonJS script that requires the packages failed: ${required.stderr.trim().slice(0, 400)}`);
  else console.log("  require() loads the components and the icons");
  // The types, where TypeScript follows Node's own rules: a relative import without a file extension finds nothing there.
  writeFileSync(
    join(app, "types.tsx"),
    `import { Button } from "@dbm-system/components";
import { Button as ButtonByPath, type ButtonProps } from "@dbm-system/components/Button";
import { TooltipProvider } from "@dbm-system/components/Tooltip";
import { pythonLanguage } from "@dbm-system/components/CodeBlock/languages";
import { PlusIcon, type Icon, type IconProps, type IconWeight } from "@dbm-system/icons";

const icon: Icon = PlusIcon;
const weight: IconWeight = "bold";
const props: IconProps = { size: 16, weight };
export const good = <Button leadingIcon={icon}><PlusIcon {...props} /></Button>;
// @ts-expect-error: a weight that does not exist, which passes only when the icon has no type
export const bad = <PlusIcon weight="heavy" />;
const buttonProps: ButtonProps = { size: "sm" };
export const byPath = <TooltipProvider><ButtonByPath {...buttonProps}>{pythonLanguage ? "Save" : null}</ButtonByPath></TooltipProvider>;
// @ts-expect-error: a size that does not exist, which passes only when the path has no types
export const badByPath = <ButtonByPath size="huge" />;
`,
  );
  for (const [module, resolution] of [["nodenext", "nodenext"], ["esnext", "bundler"]]) {
    const typed = spawnSync("node", [join(app, "node_modules", "typescript", "bin", "tsc"), "--noEmit", "--strict", "--skipLibCheck", "--jsx", "react-jsx", "--target", "es2022", "--module", module, "--moduleResolution", resolution, "types.tsx"], { cwd: app, encoding: "utf8" });
    if (typed.status !== 0) fail(`the packages' types fail under moduleResolution "${resolution}":\n${typed.stdout.slice(0, 600)}`);
    else console.log(`  the types resolve under moduleResolution "${resolution}"`);
  }

  // The strictest settings an app can have: the package's own type files are checked too, and an optional prop does not take `undefined` unless
  // its type says so. A link of one's own needs no address with `asChild`, and still needs one without.
  writeFileSync(
    join(app, "types-strict.tsx"),
    `import { Breadcrumb, BreadcrumbLink, Link, NavbarBrand } from "@dbm-system/components";
import { NavbarLink } from "@dbm-system/components/Navbar";
import "@dbm-system/icons";

const RouterLink = ({ to }: { to: string }) => <a href={to}>Orders</a>;
export const good = [
  <Link key="1" asChild><RouterLink to="/orders" /></Link>,
  <Breadcrumb.Link key="2" asChild><RouterLink to="/orders" /></Breadcrumb.Link>,
  <BreadcrumbLink key="3" href="/orders">Orders</BreadcrumbLink>,
  <NavbarBrand key="4" href="/">dbM</NavbarBrand>,
  <NavbarLink key="5" href="/orders">Orders</NavbarLink>,
];
// @ts-expect-error: no address, and nothing inside to hold one
export const bad = <Link>Orders</Link>;
`,
  );
  const strict = spawnSync("node", [join(app, "node_modules", "typescript", "bin", "tsc"), "--noEmit", "--strict", "--exactOptionalPropertyTypes", "--noUncheckedIndexedAccess", "--skipLibCheck", "false", "--types", "react", "--jsx", "react-jsx", "--target", "es2022", "--module", "esnext", "--moduleResolution", "bundler", "types-strict.tsx"], { cwd: app, encoding: "utf8" });
  if (strict.status !== 0) fail(`the packages' types fail with \`exactOptionalPropertyTypes\` and library checking on:\n${strict.stdout.slice(0, 1200)}`);
  else console.log("  the types pass with `exactOptionalPropertyTypes` and library checking on");

  // 4d. Astro, from the guide: its React integration (which `astro add react` writes) and its page.
  const astroApp = join(app, "astro-app");
  mkdirSync(join(astroApp, "src", "pages"), { recursive: true });
  writeFileSync(join(astroApp, "package.json"), JSON.stringify({ name: "astro-app", private: true, type: "module" }));
  writeFileSync(join(astroApp, "astro.config.mjs"), `import { defineConfig } from "astro/config";\nimport react from "@astrojs/react";\nexport default defineConfig({ integrations: [react()] });\n`);
  guideCode("Frameworks", "pnpm astro add react");
  writeFileSync(join(astroApp, "src", "pages", "index.astro"), guideCode("Frameworks", "client:load"));
  const astro = spawnSync("node", [join(app, "node_modules", "astro", "bin", "astro.mjs"), "build"], { cwd: astroApp, env: { ...process.env, ASTRO_TELEMETRY_DISABLED: "1" }, encoding: "utf8" });
  if (astro.status !== 0) fail(`the Astro build failed:\n${astro.stdout}${astro.stderr}`.slice(0, 2000));
  else if (!/<button[^>]*class="[^"]*Button_root/.test(readFileSync(join(astroApp, "dist", "index.html"), "utf8"))) fail("the Astro page was built without the Button");
  else {
    console.log("  Astro: the guide's page builds with the Button in its HTML");
    const scripts = join(astroApp, "dist", "_astro");
    const astroKb = Math.round(readdirSync(scripts).filter((path) => path.endsWith(".js")).reduce((total, path) => total + statSync(join(scripts, path)).size, 0) / 1000);
    if (astroKb > ASTRO_CLIENT_LIMIT_KB) fail(`the guide's Astro page has ${astroKb} KB of browser code, over the ${ASTRO_CLIENT_LIMIT_KB} KB limit: it carries the whole library`);
    else console.log(`  Astro: ${astroKb} KB of browser code, React included`);
  }

  // 4e. A consumer's unit tests, from the guide.
  const testApp = join(app, "test-app");
  mkdirSync(join(testApp, "src"), { recursive: true });
  writeFileSync(join(testApp, "package.json"), JSON.stringify({ name: "test-app", private: true, type: "module" }));
  writeFileSync(join(testApp, "vitest.config.ts"), guideCode("Testing", "setupFiles"));
  writeFileSync(join(testApp, "src", "test-setup.ts"), guideCode("Testing", "class Observer"));
  writeFileSync(join(testApp, "src", "guide.test.tsx"), guideCode("Testing", "chooses a plan"));
  writeFileSync(
    join(testApp, "src", "more.test.tsx"),
    `import { Affix, Checkbox, Slider, Switch, ThemeProvider } from "@dbm-system/components";
import { render } from "@testing-library/react";
import { it } from "vitest";

it("renders a form", () => void render(<form><Checkbox>Accept</Checkbox><Switch>On</Switch></form>));
it("renders a Slider", () => void render(<Slider aria-label="Volume" />));
it("renders a ThemeProvider", () => void render(<ThemeProvider mode="system">Hi</ThemeProvider>));
it("renders an Affix", () => void render(<Affix>Help</Affix>));
`,
  );
  const tested = spawnSync("node", [join(app, "node_modules", "vitest", "vitest.mjs"), "run"], { cwd: testApp, env: { ...process.env, NODE_ENV: "test", CI: "1" }, encoding: "utf8" });
  if (tested.status !== 0) fail(`the Testing guide's setup and sample fail:\n${tested.stdout}${tested.stderr}`.slice(0, 2500));
  else console.log("  the Testing guide's setup and sample test pass in jsdom");

  // 6. The MCP server, started from the app the way an agent's tooling starts it: it must read the packages installed there.
  execFileSync("node", [join(root, "packages", "mcp", "scripts", "check-installed.mjs"), app], { stdio: "pipe", encoding: "utf8" });
  console.log("  the MCP server reads the installed packages and answers a tool call");

  // 5. Load it.
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    await page.goto(pathToFileURL(join(app, "out", "index.html")).href);
    await page.waitForSelector("button");
    await page.addStyleTag({ content: "*,*::before,*::after{transition:none!important}" });
    const seen = await page.evaluate(() => {
      const root = document.documentElement;
      const colour = (token) => {
        const probe = document.createElement("span");
        probe.style.color = `var(${token})`;
        document.body.append(probe);
        const value = getComputedStyle(probe).color;
        probe.remove();
        return value;
      };
      const button = document.querySelector("button");
      const read = (theme) => {
        root.dataset.theme = theme;
        return { buttonBackground: getComputedStyle(button).backgroundColor, brand: colour("--dbm-bg-brand"), surface: colour("--dbm-bg-surface"), text: colour("--dbm-text-primary"), page: getComputedStyle(document.body).backgroundColor, pageText: getComputedStyle(document.body).color, margin: getComputedStyle(document.body).marginTop, scheme: getComputedStyle(root).colorScheme, padding: getComputedStyle(button).paddingLeft };
      };
      return { light: read("purple-light"), dark: read("purple-dark") };
    });
    if (errors.length > 0) fail(`the page reported errors: ${errors.join("; ")}`);
    for (const theme of ["light", "dark"]) {
      const { buttonBackground, brand, padding } = seen[theme];
      if (!brand || brand === "rgba(0, 0, 0, 0)") fail(`${theme}: the theme's --dbm-bg-brand did not resolve to a colour`);
      if (buttonBackground !== brand) fail(`${theme}: the button is ${buttonBackground}, not the theme's brand colour ${brand}`);
      const { page: painted, pageText, surface, text, margin, scheme } = seen[theme];
      if (painted !== surface || pageText !== text) fail(`${theme}: the page is ${pageText} on ${painted}, not the theme's ${text} on ${surface}, so base.css did not apply`);
      if (margin !== "0px") fail(`${theme}: the page keeps a ${margin} margin`);
      if ((scheme === "dark") !== (theme === "dark")) fail(`${theme}: the browser's own controls are drawn for color-scheme "${scheme}"`);
      if (padding === "0px") fail(`${theme}: the button has no padding, so the component CSS did not apply`);
    }
    if (seen.light.surface === seen.dark.surface) fail(`changing data-theme did not change the page colours (the surface is ${seen.light.surface} in both)`);
    console.log(`  page loaded: button ${seen.light.buttonBackground} in light, ${seen.dark.buttonBackground} in dark`);

    // An app's own rule for the page wins over base.css, whatever the import order.
    await page.addStyleTag({ content: "body{background-color:rgb(1, 2, 3)}" });
    await page.evaluate(() => document.head.prepend(document.head.lastElementChild));
    if ((await page.evaluate(() => getComputedStyle(document.body).backgroundColor)) !== "rgb(1, 2, 3)") fail("base.css wins over the app's own rule for body");

    // 5a. The quick start with the system set to dark.
    for (const [name, most] of [["start", 2], ["start-script", 1]]) {
      const start = await browser.newPage({ colorScheme: "dark" });
      await start.goto(pathToFileURL(join(app, "out", `${name}.html`)).href);
      await start.waitForSelector("button");
      await start.waitForTimeout(600);
      const colours = await start.evaluate(() => window.colours);
      if (colours.length > most) fail(`${name}: the page went through ${colours.length} colours on load, not ${most} at most: the first theme fades in (${colours.slice(0, 4).join(", ")})`);
      if (colours.at(-1) !== seen.dark.surface) fail(`${name}: the page is ${colours.at(-1)} with the system set to dark, not ${seen.dark.surface}`);
      const titles = await start.getByRole("heading", { level: 1 }).count();
      if (titles !== 1) fail(`the quick start's page has ${titles} level 1 headings, not 1`);
      await start.close();
    }
    console.log("  the quick start has its heading, and turns dark with the system without a fade");

    // 5c. A brand of your own, from the guide.
    writeFileSync(join(app, "out", "brand.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>My brand</title><link rel="stylesheet" href="brand.css"></head><body><div id="root"></div><script src="brand.js"></script></body></html>`);
    const harbor = guideCode("CustomTheme", "/* harbor.css */");
    const brandColours = [...harbor.matchAll(/--dbm-bg-brand: #(\w\w)(\w\w)(\w\w);/g)].map(([, ...hex]) => `rgb(${hex.map((part) => Number.parseInt(part, 16)).join(", ")})`);
    for (const [index, mode] of ["light", "dark"].entries()) {
      const brandPage = await browser.newPage({ colorScheme: mode });
      await brandPage.goto(pathToFileURL(join(app, "out", "brand.html")).href);
      await brandPage.waitForSelector("button");
      await brandPage.waitForTimeout(400);
      const drawn = await brandPage.evaluate(() => ({ theme: document.documentElement.dataset.theme, button: getComputedStyle(document.querySelector("button")).backgroundColor, page: getComputedStyle(document.body).backgroundColor, scheme: getComputedStyle(document.documentElement).colorScheme }));
      if (drawn.theme !== `harbor-${mode}`) fail(`custom brand: the theme is ${drawn.theme}, not harbor-${mode}`);
      if (drawn.button !== brandColours[index]) fail(`custom brand, ${mode}: the button is ${drawn.button}, not the guide's ${brandColours[index]}`);
      if (drawn.page !== seen[mode].surface) fail(`custom brand, ${mode}: the page is ${drawn.page}, not the default ${seen[mode].surface}`);
      if (drawn.scheme !== mode) fail(`custom brand, ${mode}: color-scheme is ${drawn.scheme}`);
      await brandPage.close();
    }
    console.log("  the guide's own brand reaches the button in light and dark, on the defaults for the rest");

    // 5d. Tailwind. Each case is the stylesheets a page links, in order; the package files are the ones the guide's import lines name.
    const tailwindGuide = guideCode("Frameworks", "styles.layer.css");
    const packageSheets = [...tailwindGuide.matchAll(/import "([^"]+)";/g)].map(([, path]) => installed.resolve(path));
    const classes = "bg-red-500 px-20 gap-10 hidden mb-6 bg-(--dbm-bg-brand)";
    writeFileSync(join(app, "classes.html"), `<p class="${classes}"></p>`);
    writeFileSync(join(app, "tailwind4.src.css"), `@import "tailwindcss" source(none);\n@source "./classes.html";\n`);
    writeFileSync(join(app, "tailwind3.src.css"), "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n");
    const bin = (name, path) => join(app, "node_modules", ...name.split("/"), path);
    execFileSync("node", [bin("@tailwindcss/cli", "dist/index.mjs"), "-i", "tailwind4.src.css", "-o", "out/tailwind4.css"], { cwd: app, stdio: "pipe" });
    execFileSync("node", [bin("tailwindcss3", "lib/cli.js"), "-i", "tailwind3.src.css", "-o", "out/tailwind3.css", "--content", "./classes.html"], { cwd: app, stdio: "pipe" });
    await build({
      stdin: {
        contents: `import { createRoot } from "react-dom/client"; import { Badge, Button, Card, Heading, Stack } from "@dbm-system/components";
createRoot(document.getElementById("root")).render(<><Button id="plain">Plain</Button><Button id="classed" className="bg-red-500 px-20">Classed</Button><Stack id="stack" className="gap-10"><i /></Stack><Heading id="heading" level={1} className="mb-6">Title</Heading><Badge id="badge" className="hidden">New</Badge><Card><Card.Body id="card">Text</Card.Body></Card></>);`,
        resolveDir: app,
        loader: "jsx",
      },
      bundle: true, format: "iife", platform: "browser", jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' }, outfile: join(app, "out", "tailwind.js"), logLevel: "silent",
    });
    const tailwind4 = join(app, "out", "tailwind4.css");
    const plainSheets = packageSheets.map((path) => path.replace("layer.css", "index.css"));
    const readTailwind = async (sheets) => {
      const tailwindPage = await browser.newPage();
      writeFileSync(join(app, "out", "tailwind.html"), `<!doctype html><html lang="en" data-theme="purple-light"><head><meta charset="utf-8">${sheets.map((path) => `<link rel="stylesheet" href="${pathToFileURL(path).href}">`).join("")}</head><body class="bg-red-500"><div id="root"></div><script src="tailwind.js"></script></body></html>`);
      await tailwindPage.goto(pathToFileURL(join(app, "out", "tailwind.html")).href);
      await tailwindPage.waitForSelector("#plain");
      const drawn = await tailwindPage.evaluate(() => {
        const read = (selector, ...names) => names.map((name) => getComputedStyle(document.querySelector(selector))[name]).join(" ");
        const probe = document.body.appendChild(document.createElement("p"));
        probe.className = "bg-red-500";
        const red = getComputedStyle(probe).backgroundColor;
        return {
          plain: `${read("#plain", "backgroundColor", "paddingLeft", "borderTopLeftRadius", "height")}, card ${read("#card", "paddingLeft")}`,
          classed: `${read("#classed", "backgroundColor") === red ? "red" : read("#classed", "backgroundColor")} ${read("#classed", "paddingLeft")}, gap ${read("#stack", "rowGap")}, margin ${read("#heading", "marginBottom")}, badge ${read("#badge", "display")}, page ${read("body", "backgroundColor") === red ? "red" : read("body", "backgroundColor")}`,
        };
      });
      await tailwindPage.close();
      return drawn;
    };
    const own = (await readTailwind(plainSheets)).plain;
    const won = "red 80px, gap 40px, margin 24px, badge none, page red";
    for (const [name, sheets] of [
      ["Tailwind 4, imported after the components", [...packageSheets, tailwind4]],
      ["Tailwind 4, imported before the components", [tailwind4, ...packageSheets]],
      ["Tailwind 3 after styles.css", [...plainSheets, join(app, "out", "tailwind3.css")]],
    ]) {
      const drawn = await readTailwind(sheets);
      if (drawn.classed !== won) fail(`${name}: classes on components give "${drawn.classed}", not "${won}"`);
      if (drawn.plain !== own) fail(`${name}: a component with no class is "${drawn.plain}", not its own "${own}"`);
      if (drawn.classed === won && drawn.plain === own) console.log(`  ${name}: classes win, and components without one keep their look`);
    }

    // 5e. A strict content security policy, from a server, since a file has no `'self'`.
    const guidePolicy = guideCode("Frameworks", "style-src-attr").trim();
    const guideNonce = (await transform(guideCode("Frameworks", "csp-nonce"), { loader: "ts" })).code;
    writeFileSync(join(app, "nonce.js"), guideNonce);
    const viewer = `import { createRoot } from "react-dom/client"; import { Button, Dialog, ScrollArea, Select } from "@dbm-system/components";
createRoot(document.getElementById("root")).render(<><Dialog><Dialog.Trigger asChild><Button>Open</Button></Dialog.Trigger><Dialog.Content><Dialog.Header><Dialog.Title>Policy</Dialog.Title></Dialog.Header><Dialog.Body><Select aria-label="Plan" defaultValue="a"><Select.Option value="a">A</Select.Option></Select></Dialog.Body></Dialog.Content></Dialog><ScrollArea maxHeight="100px"><p style={{ height: 400 }}>Long</p></ScrollArea><div style={{ height: 3000 }}>Tall</div></>);`;
    const policyOptions = { bundle: true, format: "iife", platform: "browser", jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' }, logLevel: "silent" };
    await build({ ...policyOptions, stdin: { contents: viewer, resolveDir: app, loader: "jsx" }, outfile: join(app, "out", "policy.js") });
    await build({ ...policyOptions, stdin: { contents: `import "./nonce.js";${viewer}`, resolveDir: app, loader: "jsx" }, outfile: join(app, "out", "policy-nonce.js") });
    // The webpack form the guide gives in prose: webpack replaces the bare name.
    await build({ ...policyOptions, format: "esm", external: ["react", "react-dom", "react-dom/client", "react/jsx-runtime", "@dbm-system/components"], stdin: { contents: viewer, resolveDir: app, loader: "jsx" }, outfile: join(app, "policy-view.js") });
    writeFileSync(join(app, "policy-webpack.js"), `__webpack_nonce__ = document.querySelector('meta[name="csp-nonce"]').content;\nimport "./policy-view.js";\n`);
    const policyStats = await new Promise((resolve, reject) => webpack({ mode: "production", context: app, entry: "./policy-webpack.js", output: { path: join(app, "out"), filename: "policy-webpack.js" }, performance: { hints: false } }, (error, result) => (error ? reject(error) : resolve(result))));
    if (policyStats.hasErrors()) fail(`the webpack build of the policy page failed: ${policyStats.toString({ all: false, errors: true })}`);
    const sheet = packageSheets.map((path) => readFileSync(path.replace("layer.css", "index.css"), "utf8")).join("\n");
    const policyScripts = ["policy", "policy-nonce", "policy-webpack"];
    const policyServer = createHttpServer((request, response) => {
      const { pathname, searchParams } = new URL(request.url, "http://localhost");
      if (pathname.endsWith(".js")) return response.setHeader("content-type", "text/javascript").end(readFileSync(join(app, "out", pathname.slice(1))));
      if (pathname.endsWith(".css")) return response.setHeader("content-type", "text/css").end(sheet);
      const script = policyScripts.find((name) => name === searchParams.get("script"));
      if (!script) return response.writeHead(404).end();
      response.setHeader("content-type", "text/html");
      response.setHeader("content-security-policy", script === "policy" ? "default-src 'none'; script-src 'self'; style-src 'self'" : guidePolicy.replace("NONCE", "abc123"));
      response.end(`<!doctype html><html lang="en" data-theme="purple-light"><head><meta charset="utf-8"><link rel="icon" href="data:,"><meta name="csp-nonce" content="abc123"><link rel="stylesheet" href="page.css"></head><body><div id="root"></div><script src="${script}.js"></script></body></html>`);
    });
    await new Promise((resolve) => policyServer.listen(0, "127.0.0.1", resolve));
    try {
      for (const script of policyScripts) {
        const strict = await browser.newPage();
        const strictErrors = [];
        strict.on("pageerror", (error) => strictErrors.push(error.message));
        await strict.addInitScript(() => {
          window.blocked = [];
          document.addEventListener("securitypolicyviolation", (event) => event.effectiveDirective.startsWith("style") && window.blocked.push(event.effectiveDirective));
        });
        await strict.goto(`http://127.0.0.1:${policyServer.address().port}/?script=${script}`);
        const open = strict.getByRole("button", { name: "Open" });
        await open.click();
        await strict.getByRole("dialog").waitFor();
        await strict.keyboard.press("PageDown");
        await strict.waitForTimeout(400);
        const behind = await strict.evaluate(() => window.scrollY);
        if (behind !== 0) fail(`${script}: the page scrolls ${behind}px behind an open dialog under a strict policy`);
        const bar = await strict.evaluate(() => getComputedStyle(document.querySelector("[data-radix-scroll-area-viewport]")).scrollbarWidth);
        if (bar !== "none") fail(`${script}: ScrollArea shows the browser's scrollbar as well as its own under a strict policy`);
        // The list, which adds the other style, then both closed: the page scrolls again.
        await strict.getByRole("combobox").click();
        await strict.getByRole("option", { name: "A" }).waitFor();
        await strict.keyboard.press("Escape");
        await strict.getByRole("option", { name: "A" }).waitFor({ state: "hidden" });
        await strict.keyboard.press("Escape");
        await strict.getByRole("dialog").waitFor({ state: "hidden" });
        // Radix lets the page go just after the dialog has left it.
        await strict.waitForFunction(() => !document.body.hasAttribute("data-scroll-locked"));
        await strict.keyboard.press("PageDown");
        const scrolls = await strict.waitForFunction(() => window.scrollY > 0, null, { timeout: 3000 }).then(() => true, () => false);
        if (!scrolls) fail(`${script}: the page does not scroll again after the dialog closes`);
        const blocked = await strict.evaluate(() => window.blocked);
        if (script === "policy" && blocked.length === 0) fail("the strict policy blocked nothing, so this check proves nothing: does Radix still add styles?");
        if (script !== "policy" && blocked.length > 0) fail(`${script}: the guide's own policy blocks ${blocked.length} styles (${[...new Set(blocked)].join(", ")})`);
        if (strictErrors.length > 0) fail(`${script}: the page failed under the policy: ${strictErrors.join("; ")}`);
        await strict.close();
      }
      console.log("  a strict content security policy: a dialog holds the page still, and the guide's policy blocks nothing");
    } finally {
      policyServer.close();
      policyServer.closeAllConnections();
    }

    // 5b. Pickers in a dialog. Each step reports on its own, so one failure does not hide the next; each starts from a fresh page.
    const openDialog = async () => {
      const dialogPage = await browser.newPage();
      dialogPage.setDefaultTimeout(5000);
      await dialogPage.goto(pathToFileURL(join(app, "out", "dialog.html")).href);
      await dialogPage.getByRole("button", { name: "Add customer" }).click();
      const dialog = dialogPage.getByRole("dialog", { name: "New customer", includeHidden: true });
      await dialog.waitFor();
      return { dialogPage, dialog };
    };
    const steps = {
      "choosing a Combobox option with the mouse": async ({ dialogPage, dialog }) => {
        await dialog.getByRole("combobox", { name: "Country" }).click();
        await dialogPage.getByRole("option", { name: "Mexico" }).click();
        await dialogPage.waitForFunction(() => document.querySelector("input[role=combobox]")?.value === "Mexico");
      },
      "choosing a Select option with the keyboard": async ({ dialogPage, dialog }) => {
        await dialog.getByRole("combobox", { name: "Plan" }).focus();
        await dialogPage.keyboard.press("Enter");
        const team = dialogPage.getByRole("option", { name: "Team" });
        await team.waitFor();
        // The list takes focus once it has opened, and an arrow key pressed before that goes to the button.
        await dialogPage.waitForFunction(() => document.activeElement?.closest("[role=listbox]"));
        await dialogPage.keyboard.press("End");
        // Radix moves the focus in a timer after the key, so an Enter pressed at once would choose the option before it.
        await dialogPage.waitForFunction(() => document.activeElement?.textContent === "Team");
        await dialogPage.keyboard.press("Enter");
        await team.waitFor({ state: "hidden" });
        await dialog.getByRole("combobox", { name: "Plan" }).filter({ hasText: "Team" }).waitFor();
      },
      ...Object.fromEntries(
        [["Country", "Mexico"], ["Plan", "Team"]].map(([field, option]) => [
          `Escape in the ${field} list, which closes only the list`,
          async ({ dialogPage, dialog }) => {
            await dialog.getByRole("combobox", { name: field }).click();
            const shown = dialogPage.getByRole("option", { name: option });
            await shown.waitFor();
            await dialogPage.keyboard.press("Escape");
            await shown.waitFor({ state: "hidden" });
            // A dialog that closes with the list fades out first, so give it time to go before saying it stayed.
            await dialogPage.waitForTimeout(600);
            if (!(await dialog.isVisible())) throw new Error("the dialog closed too");
          },
        ]),
      ),
    };
    const before = failures.length;
    await Promise.all(
      Object.entries(steps).map(async ([name, step]) => {
        try {
          const opened = await openDialog();
          await step(opened);
          await opened.dialogPage.close();
        } catch (error) {
          fail(`in a Dialog, ${name} did not work: ${String(error instanceof Error ? error.message : error).split("\n")[0]}`);
        }
      }),
    );
    if (failures.length === before) console.log("  pickers in a dialog: chosen with the mouse and the keyboard, and Escape closes only the list");
  } finally {
    await browser.close();
  }
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
} finally {
  rmSync(work, { recursive: true, force: true });
}

if (failures.length > 0) {
  console.error(failures.map((message) => `  FAIL  ${message}`).join("\n"));
  console.error("\ncheck-fresh-app: failed");
  process.exit(1);
}
console.log("check-fresh-app: the packed packages install into a fresh app and style a component from the theme's tokens");
