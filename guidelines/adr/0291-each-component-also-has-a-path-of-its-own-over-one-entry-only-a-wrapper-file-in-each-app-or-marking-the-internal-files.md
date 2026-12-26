# 0291 — Each component also has a path of its own, over one entry only, a wrapper file in each app, or marking the internal files

**Status:** Accepted · **Date:** 2026-12-26

## Context
The package had one entry, and ADR-0219 and ADR-0227 both turned down a path per component because it would change how every consumer imports. Neither measured what one entry costs a page in the two frameworks that load a component by the file it comes from (consumer audit findings 053 and 019).

- **Next.js App Router.** Every component a server file imports from the entry belongs to the one file that carries `"use client"`, so each such page downloads all that the app's server files use. A page with one `Button` went from 3 KB to 121 KB gzipped once another page used `DataTable`, `DatePicker` and `CommandPalette`, with Turbopack and with webpack.
- **Astro.** A component with a `client:` directive is loaded as a module of its own, which for one entry is the whole library: 1,134 KB for one `Button`, and 8 KB from a file that holds only it.

A server-page import is the first thing an agent writes in Next.js, which is the reason ADR-0227 gave for marking the entry.

## Decision
- **`@dbm-system/components/<Name>` is public for every `export * from "./tier/Name"` line in `src/index.ts`**, through one `"./*"` pattern in `exports`. The name is the component's folder, and the path holds what that folder exports: the component, its types, hooks and helpers. A new component gets its path with no step of its own.
- **It is an addition.** The main import is unchanged and stays the one the docs show, except in a Next.js server file and for an Astro component with a `client:` directive. The Frameworks guide has the rule in one table, and `AGENTS.md` in one line.
- **There is one copy of the code.** The ES file is the entry ADR-0219 already built, now marked `"use client"`. The CommonJS file and the types are a few lines that take their names from the main entry. Context reaches across the two imports.
- **The stylesheet stays one file** (ADR-0175).
- **The package ships no source map for the CommonJS file or the stylesheet.** The ES modules keep theirs. The two were 6.8 MB of 25.1 MB (audit finding 024).
- **Checks:** `check-publish` holds each path's three forms to the same names, every component and helper in the manifest to its path, and the package to a size limit. `check-fresh-app` builds the guide's own Next.js page beside a heavy one, and its Astro page, with a limit on each.

This replaces "the package has one entry" and "only the public entries are the two index files" in ADR-0227, and the rejection of paths in ADR-0219. The rest of both stands.

## Alternatives considered
- **One entry, and a guide that tells the app to write a file per component.** The same page sizes, but each app does the work for each component, and an agent has to know to do it.
- **Mark the component files and leave the entry unmarked.** Needs no change of import. Turbopack then splits the page (11 KB), but webpack ships the whole library to every page (1,161 KB), which is worse than before.
- **Paths instead of the main import.** Breaks every app for a gain that two frameworks need.
- **A path per icon.** The icons have the same fault, but about 1,500 icons would add thousands of files, and a page with a hundred icons elsewhere carries 86 KB. The guide shows a client file for that case.
- **A stylesheet per component.** Ten common components would need about 11 KB of CSS in place of 67 KB. Left for later: a missing import leaves a component unstyled with no error, and only 13 components were compared, at rest.
- **Drop every source map.** Saves another 5.5 MB. Kept, since they let someone debug into a component's source.

## Consequences
- There are two ways to import a component, and an agent can pick the heavier one. Nothing breaks if it does.
- A component's folder name is public API. Renaming a folder is a breaking change.
- The tarball holds 1,074 files (710 before) and 18.3 MB (25.1 MB before).
- A server file still can't read a part, pass a function or call a hook (ADR-0227).

## Related
`packages/components/tsup.config.ts`, `packages/components/scripts/dist-files.mjs`, `packages/components/src/guides/Frameworks.mdx`, `scripts/check-publish.mjs`, `scripts/check-fresh-app.mjs`. ADR-0175, ADR-0219, ADR-0227, ADR-0274.
