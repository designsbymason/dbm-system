# 0276 — The page styles ship as an optional stylesheet with no specificity, over adding them to the component stylesheet or only documenting them

**Status:** Accepted · **Date:** 2026-12-25

## Context
The component stylesheet draws components and never touches the page. In a dark theme that leaves the browser's white page behind near-white text: a heading placed on the page measured 1.04:1 (audit finding 017). The browser's 8px margin and serif font stay too. No setup guide said so.

## Decision
- `@dbm-system/components/base.css` styles the page: no margin, and the theme's background (`bg.surface`), text colour and primary font on `body`. An app imports it once, beside `styles.css` ([ADR-0175](./0175-a-consumer-imports-an-explicit-stylesheet-and-one-bundled-theme-file-and-supplies-the-fonts-over-implicit-css-or-shipped-fonts.md)). Every setup guide does.
- It is optional. `styles.css` does not change, so an app that updates sees no difference until it adds the import.
- Every rule sits in `:where()`, which has no specificity, so whatever the app writes for `body` or `:root` wins in any import order. *(Corrected 2026-12-26: not when the app's rule is in a cascade layer, as Tailwind 4's are, so the rules are now in a layer too, [ADR-0289](./0289-the-layered-stylesheet-is-a-second-file-in-tailwinds-components-layer-over-making-it-the-default-or-a-layer-of-its-own.md).)*
- It sets `color-scheme: dark` for a dark theme, so the browser's scrollbars and native controls follow. It reads the theme's own `color-scheme` token, so a dark theme can have any name ([ADR-0287](./0287-each-theme-sets-its-own-shadows-raised-edge-and-colour-scheme-over-components-reading-the-themes-name.md)).
- `check-fresh-app` holds the page's colours, margin and `color-scheme` in light and dark, and that an app's own rule wins.

## Alternatives considered
- **Put the rules in `styles.css`.** Rejected: it would repaint the page of every app that already imports it, including one that uses a few components inside its own design.
- **Only document the rules to copy.** Rejected as the only answer: a required step that fails silently in light and badly in dark is better as an import. The guide still shows the rules, for an app that styles its own page.
- **Set `color-scheme` in the theme files.** Rejected: it would change the native controls of every existing app on an update.

## Consequences
- A new app has one more import.
- The package has a second stylesheet in its `exports`, kept out of the build's removal of per-component CSS and required in the tarball by `check-publish`.

## Related
`03-token-system-spec.md` (Files delivered and Open questions); the Installation, Quick start, Frameworks and Theming pages.
