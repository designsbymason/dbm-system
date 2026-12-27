---
description: Run exactly the steps CI runs, one after another, on the working tree and report per step (read-only; never commits or pushes)
argument-hint: (optional: "quick" for lint, types, guidelines and unit tests only; a step name to run just that step)
---

Run the local equivalent of the CI pipeline on the current working tree. Option, if any: $ARGUMENTS

This is a verify step: change no files, commit nothing and push nothing. Run the steps **one after another, never together**: the real-browser Storybook suite shares the machine with everything else, and the flakes in my memory notes come from overlap. The source of truth is `.github/workflows/ci.yml`: read it first, and if it has a step this list lacks, run that step too and say the list is stale.

From the repo root, in this order (each stops the run on a failure you can't explain; a failure is reported with its output, never summarised away):

1. `pnpm audit` (the accepted advisories are in `guidelines/02-tech-stack-and-structure.md` §3.1; anything else is a finding)
2. `pnpm check-changeset` (a change to a published package has a changeset; RELEASING.md step 1), `pnpm check-radix-single-copy` (the lockfile holds one version of each shared Radix package, and no published package asks for one by a range; `02` §3.2 step 4), then `pnpm check-action-pins` and `pnpm test:scripts` (every action in the workflows is named by its full commit, `02` §3.2 step 3)
3. `pnpm lint` (ESLint, then both type checks)
4. `pnpm build`
5. `pnpm check-publish` (packs each public package, then publint, @arethetypeswrong/cli, a look at the packed package.json, the `"use client"` marker on the components and icons packages' entries, every icon name and the consumer guide's imports and install line; needs the build)
6. `pnpm check-manifest` (generates the component manifest and fails on a schema problem or anything undocumented, on a stale generated list in `AGENTS.md` or `CLAUDE.md` (`pnpm sync-agents` rewrites them), or on a name `AGENTS.md` uses that does not exist; needs the build), then `pnpm check-figma-map` (the map from each drawn Figma component to the code matches the built manifest, its status table is current and the coverage rule holds; needs the build)
   Then `pnpm --filter @dbm-system/components check-manifest-code` (every example and listed value in the built manifest typechecks, and every type it names is defined).
7. `pnpm --filter @dbm-system/components check-component-bundle-size`
8. `pnpm --filter @dbm-system/components check-foundations-token-coverage`
9. `pnpm --filter @dbm-system/components check-logo` (the Storybook logo files match the tokens)
10. `pnpm --filter @dbm-system/components check-guidelines` (report the warning count)
11. `pnpm --filter @dbm-system/components build-storybook`, then `pnpm --filter @dbm-system/components check-storybook-bundle-size` (report the size against its budget)
12. `pnpm test` (unit). CI then runs `packages/mcp/scripts/smoke.mjs` on Node 22.0.0, the lowest version the server supports; run it here only when that version is installed, and say so when it is not
13. `pnpm --filter @dbm-system/components test:storybook` (real browser: stories, `play` functions, axe), then `pnpm --filter @dbm-system/components check-story-accessibility` (axe on the built Storybook from step 11, all four themes with `target-size`; several minutes) and the same with `--reflow` (no story scrolls sideways at 320px)
14. `pnpm --filter @dbm-system/components test:visual` (run it from `packages/components`, as CI does; the root has no such script; the Playwright visual-regression suite, and `browsers.spec.ts` in Chromium, Firefox and WebKit; those two need `pnpm exec playwright install firefox webkit` once, so without them say so and run `--project=chromium`; it needs the Storybook dev server, so start it with `preview_start` if it is not running, and report a snapshot difference with the story it is on, never update snapshots)
15. `pnpm check-fresh-app` (packs the four public libraries and the MCP server, installs them into an empty app with pnpm, bundles a `Button` with the stylesheet and a bundled theme with esbuild and with webpack, builds a Next.js App Router app (Turbopack and webpack) whose server page imports the components and icons and hydrates it, loads both with `require()`, type-checks an icon under `nodenext`, requires one version of each Radix package, uses two pickers inside a dialog, and checks the pages in Chromium; needs the network and Playwright's Chromium, as `browser-tests` has)

The docs site's own gates (the link, count, privacy, license, CSS, brand-asset, home page, Docs page and agent-files checks and the accessibility scan) are in `pages.yml`, not `ci.yml`, so they are not in this list; `/build` runs the agent-files, license, CSS and brand-asset checks on a fresh assembly.

After the steps, run `pnpm figma-nudge` and report what it prints (it only prints, and never fails): the drawn Figma components or tokens this working tree touched, each with the command to run.

With `quick`, run only 3, 10 and 12. With a step name, run just that step.

For a failure: say whether it is a known flake (the flake rows in `guidelines/open-items.md`, my memory notes and the "Post-Finalization" entries in `guidelines/component-reviews/`) and rerun that one test or folder alone to see; a failure on code the working tree changed, or one that repeats alone, is not a flake until shown. Reproduce before proposing a fix, and propose it without applying it.

Reply with a table of step, result and anything that needs me (warning counts, sizes against budgets, flakes rerun and how they ended), and say what was not run and why. Then wait for my instruction.
