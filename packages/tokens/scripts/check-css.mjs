#!/usr/bin/env node
/**
 * Checks the CSS the tokens build ships (ADR-0175, ADR-0207), after `pnpm build`:
 *   1. every bundle (`<brand>-<mode>.bundled.css`) holds exactly the declarations of the primitives, the component tokens and its
 *      theme, in that order, so it cannot drift from the separate files it is made from;
 *   2. every bundle is self-contained: each `var(--dbm-…)` in it names a custom property the bundle defines;
 *   3. no token description is left: each file has its one generated-file header comment and no other;
 *   4. the token index (`build/tokens.json`, ADR-0210) lists exactly the custom properties the CSS defines, a semantic one with a value for each theme,
 *      and no purpose carries a date or is longer than a sentence;
 *   5. a theme written outside this repository keeps working when tokens are added (ADR-0287): every semantic token that is not in
 *      `theme-baseline.json` (what such a theme set before) has a fallback in primitives.css, with no specificity, and a fallback
 *      refers only to tokens that are in the baseline or are not a theme's;
 *   6. custom-theme.css, the base of a brand of your own (ADR-0288), holds the shared files and a default for every semantic token,
 *      equal to Purple's in light and in dark, at a specificity between the fallbacks and a theme;
 *   7. no value is empty or `[object Object]`, and the four themes define the same semantic tokens.
 * Exits non-zero on the first kind of problem it finds, listing them.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const cssDir = join(dirname(fileURLToPath(import.meta.url)), "..", "build", "css");
const THEMES = ["purple-light", "purple-dark", "emerald-light", "emerald-dark"];
const read = (file) => readFileSync(join(cssDir, file), "utf8");

/** The `selector { name: value; … }` blocks of a file as `[selector, name, value]` rows, comments left out. */
function declarations(css) {
  const rows = [];
  for (const [, selector, block] of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    for (const declaration of block.split(";")) {
      const text = declaration.trim();
      if (!text) continue;
      const colon = text.indexOf(":");
      rows.push([selector.trim().replace(/\s+/g, " "), text.slice(0, colon).trim(), text.slice(colon + 1).trim().replace(/\s+/g, " ")]);
    }
  }
  return rows;
}

const problems = [];
const fail = (file, message) => problems.push(`${file}: ${message}`);
const files = ["primitives.css", "component-tokens.css", "custom-theme.css", ...THEMES.flatMap((theme) => [`${theme}.css`, `${theme}.bundled.css`])];

for (const file of files) {
  const css = read(file);
  const comments = css.match(/\/\*/g)?.length ?? 0;
  if (comments !== 1) fail(file, `has ${comments} comments; only the generated-file header may stay (token descriptions are dropped, ADR-0207)`);
  for (const [selector, name, value] of declarations(css)) {
    if (value === "" || value.includes("[object Object]")) fail(file, `${selector} { ${name}: "${value}" }`);
  }
}

for (const theme of THEMES) {
  const bundle = declarations(read(`${theme}.bundled.css`));
  const parts = [...declarations(read("primitives.css")), ...declarations(read("component-tokens.css")), ...declarations(read(`${theme}.css`))];
  if (JSON.stringify(bundle) !== JSON.stringify(parts)) fail(`${theme}.bundled.css`, "is not the primitives, the component tokens and the theme file, in that order");
  const defined = new Set(bundle.map(([, name]) => name));
  const missing = new Set();
  for (const [, , value] of bundle) for (const [, reference] of value.matchAll(/var\((--dbm-[a-z0-9-]+)/g)) if (!defined.has(reference)) missing.add(reference);
  if (missing.size > 0) fail(`${theme}.bundled.css`, `uses ${[...missing].slice(0, 5).join(", ")}${missing.size > 5 ? ` and ${missing.size - 5} more` : ""}, which it does not define`);
}

const names = (theme) => new Set(declarations(read(`${theme}.css`)).map(([, name]) => name));
const reference = names(THEMES[0]);
for (const theme of THEMES.slice(1)) {
  const own = names(theme);
  const lacking = [...reference].filter((name) => !own.has(name));
  const extra = [...own].filter((name) => !reference.has(name));
  if (lacking.length + extra.length > 0) fail(`${theme}.css`, `does not define the same semantic tokens as ${THEMES[0]} (lacks ${lacking.length}, adds ${extra.length})`);
}

// Fallbacks for a theme that does not know a token yet.
const FALLBACK = ":where(:root)";
const FALLBACK_DARK = ':where(:root[data-theme$="-dark"])';
const baseline = new Set(JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "theme-baseline.json"), "utf8")));
const primitiveRows = declarations(read("primitives.css"));
const fallbacks = primitiveRows.filter(([selector]) => selector !== ":root");
for (const [selector, name, value] of fallbacks) {
  if (selector !== FALLBACK && selector !== FALLBACK_DARK) fail("primitives.css", `has a rule for ${selector}`);
  if (!reference.has(name)) fail("primitives.css", `has a fallback for ${name}, which is not a theme token`);
  for (const [, used] of value.matchAll(/var\((--dbm-[a-z0-9-]+)/g)) if (reference.has(used) && !baseline.has(used)) fail("primitives.css", `the fallback for ${name} uses ${used}, which an older theme does not set`);
}
const covered = new Set(fallbacks.filter(([selector]) => selector === FALLBACK).map(([, name]) => name));
for (const name of reference) {
  if (!baseline.has(name) && !covered.has(name)) fail("primitives.css", `${name} has no fallback, so a theme written before it was added lacks it: add one to src/theme-fallbacks.json`);
}
for (const name of baseline) {
  if (!reference.has(name)) fail("theme-baseline.json", `${name} is no longer a theme token; a removal or rename is breaking, so say so in the changeset and take it out here`);
}

// The base of a custom brand.
const customRows = declarations(read("custom-theme.css"));
const custom = (selector) => JSON.stringify(customRows.filter(([own, name]) => own === selector && reference.has(name)).map(([, name, value]) => [name, value]));
const theme = (name) => JSON.stringify(declarations(read(`${name}.css`)).map(([, token, value]) => [token, value]));
if (custom(":root") !== theme("purple-light")) fail("custom-theme.css", "its light defaults are not every token of purple-light");
if (custom(':root:where([data-theme$="-dark"])') !== theme("purple-dark")) fail("custom-theme.css", "its dark defaults are not every token of purple-dark");
const sharedRows = JSON.stringify([...primitiveRows, ...declarations(read("component-tokens.css"))]);
if (JSON.stringify(customRows.slice(0, JSON.parse(sharedRows).length)) !== sharedRows) fail("custom-theme.css", "does not start with the primitives and the component tokens");

// The token index against the CSS: the same names, the same values, per theme for the semantic tokens.
const index = JSON.parse(readFileSync(join(cssDir, "..", "tokens.json"), "utf8"));
const byName = new Map(index.tokens.map((token) => [token.name, token]));
if (byName.size !== index.tokens.length) fail("tokens.json", "lists a token twice");
const shared = new Map(primitiveRows.filter(([selector]) => selector === ":root").concat(declarations(read("component-tokens.css"))).map(([, name, value]) => [name, value]));
for (const [name, value] of shared) {
  const entry = byName.get(name);
  if (!entry) fail("tokens.json", `lacks ${name}`);
  else if (entry.layer === "semantic") fail("tokens.json", `${name} has the wrong layer`);
}
for (const theme of THEMES) {
  for (const [, name] of declarations(read(`${theme}.css`))) {
    const entry = byName.get(name);
    if (!entry) fail("tokens.json", `lacks ${name}`);
    else if (entry.layer !== "semantic" || !entry.values?.[theme]) fail("tokens.json", `${name} has no value for ${theme}`);
  }
}
const cssTotal = shared.size + names(THEMES[0]).size;
if (index.tokens.length !== cssTotal) fail("tokens.json", `lists ${index.tokens.length} tokens; the CSS defines ${cssTotal}`);
for (const token of index.tokens) {
  if (token.purpose && (/\b20\d\d-\d\d-\d\d\b/.test(token.purpose) || token.purpose.length > 200)) fail("tokens.json", `${token.name} has a purpose that is dated or too long`);
}

if (problems.length > 0) {
  console.error(problems.map((problem) => `  FAIL  ${problem}`).join("\n"));
  console.error("\ncheck-css: failed");
  process.exit(1);
}
console.log(`check-css: ${files.length} files, ${THEMES.length} bundles self-contained and equal to their parts, no descriptions left, ${covered.size} fallbacks, ${index.tokens.length} tokens in the index`);
