# 0292 — Every part has a name of its own, and a parent recognises it through one helper, over dotted names only or a server build

**Status:** Accepted · **Date:** 2026-12-26

## Context
A part hangs off its component (`Card.Header`). In a Next.js server file that fails with "Element type is invalid", because React replaces a client component with a reference that has no properties, so ADR-0227 told a server file to become a client file (consumer audit finding 011).

Exporting the parts by name is not enough. A parent often looks at its children to find a part (`child.type === NavbarBrand`), and in a server file `child.type` is the reference and not the component. With names alone, 10 of 17 components compared were drawn wrongly with no error: `Navbar` left out half its bar, `Splitter` and `Stepper` most of theirs, and `Carousel` made slides of its own buttons.

## Decision
- **Every part is exported by the component's name and its own together** (`CardHeader`), from the main entry and from the component's path. It is the same object as `Card.Header`, which stays and is the form the docs show. The names are public API.
- **One helper reads what an element is made of** (`elementType`, `isElementOf` and `elementName` in `src/internal/partType.ts`), and every parent uses it. It follows the reference with the two fields React's own renderer reads, since React has no public way. It leaves an app's own `React.lazy` component alone.
- **The manifest says so for an agent**: `importName` on each part, and a `serverFiles` line on each component that has parts.
- **Checks:** `partNames.test.ts` fails on a part with no name of its own and on a direct comparison of `.type` in the source. `check-fresh-app` draws the 17 components in a server file and in a client file, with Turbopack and webpack, and requires the same HTML.

This replaces "a file that reads a part needs `"use client"`" in ADR-0227. A server file still cannot pass a function or call a hook.

## Alternatives considered
- **Dotted names only, with better guidance.** Each page made of a `Card` or a `Navbar` needs a client file, and an agent writes the failing form first.
- **Names, with the parts marked by a static field.** A reference has no fields to read, so nothing is gained.
- **A separate server build whose parts are plain components.** A second copy of every component to keep, for the same result.
- **Parents that take their parts as props.** Changes the API of about 17 components.

## Consequences
- About 210 more names in the main entry. Unused ones cost nothing in an app.
- The helper depends on two private fields of React. If a release changes them, the page is drawn as before this change, and the check fails.
- A part whose code is still loading suspends its parent, as drawing it would.

## Related
`packages/components/src/internal/partType.ts`, `packages/components/src/partNames.test.ts`, `scripts/fresh-app-parts.mjs`, `packages/manifest/src/generate.ts`. ADR-0013, ADR-0227, ADR-0291.
