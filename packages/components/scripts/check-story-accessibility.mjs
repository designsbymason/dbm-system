#!/usr/bin/env node
/**
 * The story accessibility check: every story of the built Storybook, in each theme, run through axe-core in Chromium against WCAG 2.2 A
 * and AA. `pnpm test:storybook` scans the stories too, but only in the default theme and without the `target-size` rule. This one covers
 * both, and ignores a story's own `a11y` setting: what may fail is listed in `EXCEPTIONS` below, by story, rule and element.
 *
 *   node scripts/check-story-accessibility.mjs [--theme purple-dark]   the scan (all four themes without `--theme`)
 *   node scripts/check-story-accessibility.mjs --reflow                no story scrolls sideways at 320px (WCAG 1.4.10)
 *   node scripts/check-story-accessibility.mjs --only <id part>        only the stories whose id holds it
 *
 * Needs `storybook-static/` (`pnpm build-storybook`). Not covered: hover and focus states, non-text contrast, Docs pages.
 */
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { availableParallelism } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { serveFolder } from "../../../apps/docs/scripts/lib/static-server.mjs";

/* eslint-disable no-console -- a CLI check's report */
/* global window, document -- used inside the functions Chromium runs */

const THEMES = ["purple-light", "purple-dark", "emerald-light", "emerald-dark"];
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

/**
 * What may fail. `match` is a piece of the offending element's HTML, so a new failure elsewhere in the same story still fails. An entry
 * that no longer matches anything fails too: remove it.
 */
const DISABLED = "disabled text is exempt from the contrast rule (WCAG 1.4.3)";
const EXCEPTIONS = [
  { id: "atoms-inputs-fielderror--disabled", rule: "color-contrast", match: "_disabled_", reason: DISABLED },
  { id: "atoms-inputs-fieldhelpertext--disabled", rule: "color-contrast", match: "_disabled_", reason: DISABLED },
  { id: "atoms-inputs-fieldlabel--disabled", rule: "color-contrast", match: "_disabled_", reason: DISABLED },
  { id: "molecules-inputs-formfield--states", rule: "color-contrast", match: "_disabled_", reason: DISABLED },
  { id: "organisms-inputs-form--disabled", rule: "color-contrast", match: "_disabled_", reason: DISABLED },
  { id: "atoms-typography-text--all-colors", rule: "color-contrast", match: "_colorDisabled_", reason: DISABLED },
  {
    id: "organisms-navigation-navigationmenu--router-links",
    rule: "aria-hidden-focus",
    match: 'aria-hidden="true" tabindex="0"',
    reason: "Radix's hidden focus proxy for an open panel",
  },
];
/** These stories set their own theme, so the one asked for does not apply. */
const SETS_OWN_THEME = /^atoms-utility-themeprovider--/;

const args = process.argv.slice(2);
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined);
const reflow = args.includes("--reflow");
const theme = option("--theme");
const only = option("--only");
if (theme !== undefined && !THEMES.includes(theme)) {
  console.error(`check-story-accessibility: --theme is one of ${THEMES.join(", ")}`);
  process.exit(1);
}

const root = fileURLToPath(new URL("../storybook-static", import.meta.url));
if (!existsSync(join(root, "index.json"))) {
  console.error("check-story-accessibility: storybook-static/ does not exist; run `pnpm build-storybook` first");
  process.exit(1);
}
const stories = Object.values(JSON.parse(readFileSync(join(root, "index.json"), "utf8")).entries).filter(
  (entry) => entry.type === "story" && entry.tags.includes("dev") && /^(Components|Templates)\//.test(entry.title) && (only === undefined || entry.id.includes(only)),
);
if (stories.length === 0) {
  console.error("check-story-accessibility: no story to check");
  process.exit(1);
}
// axe-core's own file, to add to each page.
const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

const themes = reflow ? ["purple-light"] : theme ? [theme] : THEMES;
const queue = themes.flatMap((name) => stories.map((story) => ({ id: story.id, theme: name })));
const total = queue.length;
const failures = [];
const used = new Set();
const started = Date.now();

const { origin, close } = await serveFolder(root);
const browser = await chromium.launch();

async function open(page, job) {
  const [brand, mode] = job.theme.split("-");
  await page.goto(`${origin}/iframe.html?id=${job.id}&viewMode=story&globals=brand:${brand};mode:${mode}`, { waitUntil: "load" });
  // The story has rendered and its `play` function has ended. One that never gets there is checked as it stands.
  await page
    .waitForFunction(() => ["completed", "afterEach", "finished", "errored", "aborted"].includes(window.__STORYBOOK_PREVIEW__?.currentRender?.phase), null, { timeout: 15_000 })
    .catch(() => {});
  await page.waitForTimeout(350);
  const state = await page.evaluate(() => ({ error: document.body.classList.contains("sb-show-errordisplay"), theme: document.documentElement.dataset.theme }));
  if (state.error) throw new Error("drew Storybook's error screen");
  if (!SETS_OWN_THEME.test(job.id) && state.theme !== job.theme) throw new Error(`drew in the theme ${state.theme}`);
}

async function scan(page) {
  await page.addScriptTag({ path: axePath });
  for (let attempt = 0; ; attempt += 1) {
    try {
      return await page.evaluate(async (tags) => {
        const result = await window.axe.run(document, { runOnly: { type: "tag", values: tags } });
        return result.violations.flatMap((violation) =>
          violation.nodes.map((node) => ({ rule: violation.id, html: node.html, why: (node.any[0] ?? node.all[0] ?? node.none[0])?.message ?? violation.help })),
        );
      }, TAGS);
    } catch (error) {
      // Storybook's own accessibility addon may be running axe on the page.
      if (attempt >= 8 || !/already running/i.test(error.message)) throw error;
      await page.waitForTimeout(500);
    }
  }
}

async function check(page, job) {
  await open(page, job);
  if (reflow) {
    const over = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth);
    return over > 1 ? [`scrolls ${over}px sideways at 320px`] : [];
  }
  const found = [];
  for (const node of await scan(page)) {
    const exception = EXCEPTIONS.find((entry) => entry.id === job.id && entry.rule === node.rule && node.html.includes(entry.match));
    if (exception) used.add(exception);
    else found.push(`${node.rule}: ${node.why.replace(/\s+/g, " ").slice(0, 200)} — ${node.html.slice(0, 120)}`);
  }
  return found;
}

try {
  await Promise.all(
    Array.from({ length: Math.min(8, availableParallelism() * 2) }, async () => {
      const context = await browser.newContext({ reducedMotion: "reduce", viewport: reflow ? { width: 320, height: 640 } : { width: 1280, height: 900 } });
      let page = await context.newPage();
      for (let job = queue.shift(); job; job = queue.shift()) {
        // A story that fails is opened a second time, so one caught mid-change on a busy machine does not fail the build.
        for (let attempt = 0; attempt < 2; attempt += 1) {
          let found;
          try {
            found = await check(page, job);
          } catch (error) {
            found = [error.message.split("\n")[0]];
            await page.close().catch(() => {});
            page = await context.newPage();
          }
          if (found.length === 0) break;
          if (attempt === 1) failures.push(...found.map((line) => `${job.id} (${job.theme}): ${line}`));
        }
      }
      await context.close();
    }),
  );
} finally {
  await browser.close();
  close();
}

if (!reflow && only === undefined) {
  for (const entry of EXCEPTIONS) {
    if (!used.has(entry)) failures.push(`the exception for ${entry.id} (${entry.rule}) matches nothing any more: remove it`);
  }
}

const what = reflow ? "at 320px" : `in ${themes.join(", ")}`;
if (failures.length > 0) {
  console.error(`check-story-accessibility: ${failures.length} problem(s) ${what}\n${failures.sort().map((line) => `  ${line}`).join("\n")}`);
  process.exit(1);
}
console.log(`check-story-accessibility: ${total} story checks ${what} passed (${((Date.now() - started) / 1000).toFixed(0)} s)`);
