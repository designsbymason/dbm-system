# 0284 — Components mirror from one direction variable set by `dir`, over the `:dir()` selector

**Status:** Accepted · **Date:** 2026-12-25

## Context
A transform, a gradient or a clip has no start and end, so 17 stylesheets flipped them with `:dir(rtl)`. The CSS tool that Vite 8 and Next.js 16 use rewrites that selector for older browsers into a list of languages (`:lang(ar)`, `:lang(he)` and more). In those apps mirroring then followed `lang` and not `dir`: in an English page with `dir="rtl"`, a `Switch`'s thumb sat outside its track (audit finding 026). We can't control how an app builds its CSS.

## Decision
- `global.css` sets one inherited variable, `--_dbm-dir`: `1`, and `-1` inside the nearest `[dir="rtl"]`. An inner `dir="ltr"` sets it back.
- A component multiplies by it: `scaleX(var(--_dbm-dir))`, `calc(90deg * var(--_dbm-dir))`. One rule draws both directions.
- No component stylesheet uses `:dir()`, `:lang()` or `[dir]`. `directionSelectors.test.ts` fails on one, and `check-fresh-app` measures a right-to-left English page built by Next.js.
- The underscore marks it as private: it is not a token, and an app should not read or set it.

## Alternatives considered
- **`[dir="rtl"] .part` in each component.** Rejected: it matches any ancestor, so a left-to-right area inside a right-to-left page stays mirrored, and it raises specificity.
- **Ask apps to change their build targets.** Rejected: it is easy to miss, and nothing fails when it is missed.
- **Ship CSS that is already rewritten.** Rejected: the rewrite is the fault.
- **A class or attribute from React.** Rejected: many of these parts follow the page and have no `dir` of their own to read.

## Consequences
- The CSS is 7 KB smaller, before compression.
- `dir="auto"` says nothing about the direction it finds, so a part inside it keeps the direction around it. `Breadcrumb`, which takes `auto`, reads the result and sets the variable itself. The right-to-left guide says so for an app's own wrappers.
- A computed transform reads as an identity matrix in left-to-right, not `none`.

## Related
[ADR-0009](./0009-rtl-mirroring-is-a-per-component-judgment-call.md), [ADR-0177](./0177-an-optional-direction-provider-sets-the-text-direction-for-a-subtree-over-reading-the-page-direction-automatically.md), `06-engineering-standards.md` §7.
