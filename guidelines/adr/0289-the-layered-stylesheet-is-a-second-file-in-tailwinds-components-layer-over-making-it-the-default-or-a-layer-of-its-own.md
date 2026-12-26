# 0289 — The layered stylesheet is a second file in Tailwind's `components` layer, over making it the default or a layer of its own

**Status:** Accepted · **Date:** 2026-12-26 · Builds on [ADR-0175](./0175-a-consumer-imports-an-explicit-stylesheet-and-one-bundled-theme-file-and-supplies-the-fonts-over-implicit-css-or-shipped-fonts.md), amends [ADR-0276](./0276-the-page-styles-ship-as-an-optional-stylesheet-with-no-specificity-over-adding-them-to-the-component-stylesheet-or-only-documenting-them.md)

## Context
Tailwind 4 puts its classes in cascade layers, and CSS in no layer always wins over CSS in one. `styles.css` is in none, so `<Button className="bg-red-500">` did nothing, in any import order (audit finding 047). Tailwind 3 has no real layers: its classes win by coming later.

## Decision
- **`@dbm-system/components/styles.layer.css`** is the same stylesheet inside `@layer components.dbm`, after the line `@layer theme, base, components, utilities;`. An app on Tailwind 4 imports it in place of `styles.css`. The import order makes no difference.
- **`styles.css` does not change and stays the default**, now and at 1.0.
- **`base.css` is in `@layer base.dbm`**, so a utility class on `<body>` wins too. It had not been released.
- The build writes the layered file from the other one, and stops if the stylesheet ever holds a rule that can't be moved into a layer.
- `check-fresh-app` builds Tailwind 4 in both orders and Tailwind 3, and requires a class to win and a component without one to keep its look.

## Alternatives considered
- **Layered as the default.** Measured: under Tailwind 3's reset, buttons lose their colour and padding, and under a reset such as `* { padding: 0 }` buttons and cards lose their padding. It would break working apps to fix one tool.
- **A layer named `dbm`.** Its place depends on who names it first. Imported before Tailwind without an order line, it falls below Tailwind's reset and the components lose their look; imported after, the classes still lose.
- **Only document how to wrap `styles.css` in a layer.** The app has to get the order line right, and fails silently when it doesn't.

## Consequences
- Two stylesheets to choose from, and importing both puts the old problem back. The guides and `AGENTS.md` say so.
- With the layered file, an app's CSS in no layer wins over the components, a reset included.
- The few `!important` rules in the stylesheet (print, forced states) win over a utility's own `!important` in the layered file.

## Related
The Frameworks guide ("Tailwind and your own CSS"), the FAQ, `packages/components/AGENTS.md`, `packages/components/scripts/dist-files.mjs`.
