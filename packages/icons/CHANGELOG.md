# @dbm-system/icons

## 0.6.0

### Patch Changes

- 02eabcb: Each package ships its `CHANGELOG.md`, so you, or an agent doing an upgrade, can read what changed and how to migrate without leaving the project.
- 2f82e41: Lighter pages in Next.js and Astro, and a smaller package.
  
  - **New: every component has a path of its own**, such as `@dbm-system/components/Button`. Use it in a Next.js server file and for an Astro component with a `client:` directive. There the main import made a page download components it did not use: a Next.js page with one `Button` could carry 121 KB of gzipped JavaScript and now carries 4 KB, and Astro sent the whole library. Everywhere else keep `import { Button } from "@dbm-system/components"`, which is unchanged. The Frameworks guide has a table of which to use.
  - **The package is 18 MB on disk instead of 25 MB.** It no longer ships source maps for the CommonJS file and the stylesheet.
  - **`Select` warns in development when it opens with more than 500 options.** It draws them all, which is slow on a phone. Use `Combobox` for more than about 100.
  - The docs state the stylesheet's size: about 67 KB gzipped, whichever components you use.
  - The Icons guide and the icons README say how much a Next.js page downloads when server files use many icons, and how to keep it small.
- c059bf2: Icons work everywhere the components do. A Next.js server file can import an icon, render it and pass it as a prop (`<Button leadingIcon={PlusIcon}>`), `require()` loads both packages in Node instead of crashing, and TypeScript finds every icon under `nodenext` and `node16`. Every name is still there, and app bundles don't grow. The installed package is larger (about 8 MB), because its CommonJS file now includes Phosphor. If you re-exported icons from a `"use client"` file to work around this, you can import them directly again.

## 0.5.0

No changes in this release.

## 0.4.1

No changes in this release.

## 0.4.0

No changes in this release.

## 0.3.2

No changes in this release.

## 0.3.1

No changes in this release.

## 0.3.0

No changes in this release.

## 0.2.3

No changes in this release.

## 0.2.2

No changes in this release.

## 0.2.1

No changes in this release.

## 0.2.0

No changes in this release.

## 0.1.2

No changes in this release.

## 0.1.1

### Patch Changes

- de93e6b: No functional changes. This is the first release published through the automated release workflow, so it carries an npm provenance attestation that links each package to the commit and workflow run that built it (0.1.0 was published by hand and has none).

## 0.1.0

### Minor Changes

- cc3cd65: First release of the DBM System.

  - `@dbm-system/components`: 123 accessible React components (atoms, molecules, organisms and the AppShell and PageShell templates), each with full TypeScript types, a stylesheet and a machine-readable manifest (`@dbm-system/components/manifest/index.json`), and an `AGENTS.md` at the package root for AI coding agents.
  - `@dbm-system/tokens`: the design tokens as CSS (four self-contained themes, purple and emerald in light and dark), typed constants, and a token index (`@dbm-system/tokens/tokens.json`).
  - `@dbm-system/icons`: the Phosphor icon set, typed.
  - `@dbm-system/utils`: the helpers the components are built on; an app does not install it.

  The API is before 1.0: a breaking change bumps the minor version and says how to migrate in its changeset.
