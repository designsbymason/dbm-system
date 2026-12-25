# 0274 — The icons package is generated from Phosphor as a client entry, its own types and a bundled CommonJS file, over re-exporting it or dropping CommonJS

**Status:** Accepted · **Date:** 2026-12-24

## Context
`@dbm-system/icons` was one line, `export * from "@phosphor-icons/react"`, so a consumer got three faults of Phosphor 2.1.10 (its latest release) through it:

- **An icon in a Next.js server file stopped the build.** Phosphor's entry calls `createContext` and has no `"use client"`. ADR-0227 marked the components package and left the icons unmarked, because the components import them from inside their own client graph. It did not consider an app that imports an icon itself, which `<Button leadingIcon={PlusIcon}>` on a server page does.
- **`require()` crashed**, for the icons and for the components, which require them. Phosphor's CommonJS file ends in `.js` in a `"type": "module"` package, so Node reads it as an ES module.
- **TypeScript found no icon under `nodenext` or `node16`.** Phosphor's types import each other without file extensions, which those settings do not follow. publint and `@arethetypeswrong/cli` report neither of the last two.

## Decision
`packages/icons/scripts/build.mjs` generates the package from the installed Phosphor:

- **`index.js`** starts with `"use client"` and re-exports every name one by one.
- **`index.cjs`** is Phosphor's ES modules bundled into one minified file, React left out, also marked. Phosphor's licence ships beside it.
- **`index.d.ts` and `index.d.cts`** are the shared types, written by hand in `src/types.d.ts`, and one declaration per icon with its picture or its deprecation.
- **Phosphor is one exact version.** An ES module that names an export the installed Phosphor lacks does not load at all, so a range would let another version break every app that imports any icon.
- The names are the ones `export *` gave, the deprecated ones without `Icon` included.
- The build fails on an export it cannot type. `check-publish` compares the names in both entries and the types with Phosphor's. `check-fresh-app` uses icons on a Next.js server page with a limit on its browser code, runs `require()` from a script file, and type-checks under `nodenext` and `bundler`.

This replaces the last point of ADR-0227's Decision for the icons package. `@dbm-system/utils` stays unmarked, since an app does not import it.

## Alternatives considered
- **Mark the entry and keep `export *`.** Works, but Next.js then ships every icon: 5,525 KB of browser code with Turbopack for a page with two icons, against 583 KB.
- **Phosphor's server-safe icons (`/ssr`).** Plain functions, so a server file still could not pass one as a prop, and they ignore `IconContext`.
- **Drop CommonJS.** The package would stay far smaller, but `require()` in Jest works today and would stop.
- **Leave it to the app** (a client file that re-exports the icons it uses). An agent writes the server-page import first, and the error names neither package.
- **Wait for a fix in Phosphor.** Not in our hands, and the client marker would still be missing.

## Consequences
- An icon works in a server file, as an element and as a prop. `IconContext.Provider` and `SSR.PlusIcon` read a part, so they still need a client file, as any part does.
- An app's bundle does not change (one byte in a test app). The CommonJS file and the types make the package about 8 MB on disk, up from about 24 KB.
- An app that installs a different version of Phosphor itself has two copies, and an `IconContext` from one does not reach the other's icons. Importing from `@dbm-system/icons` alone avoids it.
- `IconBase` and the shared types are written by hand, so a Phosphor update that changes a prop needs `src/types.d.ts` updated too.
- A Phosphor update is a deliberate version bump, and a name it removes is a breaking change of ours.

## Related
ADR-0227 (the components entry), ADR-0219 (the components build), ADR-0273 (exact versions for Radix). `02-tech-stack-and-structure.md` §3.2, `05-component-api-conventions.md` §5, `packages/icons/README.md`.
