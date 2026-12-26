# 0288 — A custom brand builds on a shipped base stylesheet, over copying a whole theme file

**Status:** Accepted · **Date:** 2026-12-25 · Builds on [ADR-0287](./0287-each-theme-sets-its-own-shadows-raised-edge-and-colour-scheme-over-components-reading-the-themes-name.md)

## Context
A brand of one's own meant copying a theme file of about 130 tokens and changing about a dozen. The copy goes out of date with every release that adds or retunes a token, `ThemeProvider` rejected the brand's name in TypeScript, and nothing said which tokens carry a brand or which contrast to check.

## Decision
- **`@dbm-system/tokens/css/custom-theme.css`** holds the shared tokens and a default for every semantic token, light and dark (Purple's values). A brand is a second file with only what differs, under `:root[data-theme="<brand>-light"]` and `-dark`.
- **Specificity decides, not import order:** the fallbacks of ADR-0287 have none, the base has one step, a theme has two.
- **`brand` takes any name** and still suggests `purple` and `emerald` (the type `BrandName`).
- **`<brand>-light` and `<brand>-dark` stay the naming rule** for `ThemeProvider` and the base. A theme that sets every token itself may have any name.
- **A theme may set font families, the radius steps (except `none` and `full`), the shadows, and the `Heading` trim offsets that go with a font.** Those keep their names and get no semantic layer.
- The guide "Create your own theme" gives the token list, an example and the contrast table. A test measures the example against that table and `check-fresh-app` builds it from the packed packages.

## Alternatives considered
- **A complete theme file to copy.** What people did already, with the upkeep left to them. Rejected.
- **A function or command that generates a theme from one colour.** Convenient, but it has to choose shades and promise contrast, and it is another public API. Not now.
- **Semantic font and radius tokens.** A second name for each with the same value, and every component to change. Not until a shipped theme needs them.
- **A generic parameter or module augmentation for `brand`.** Checks the name, for more setup than a mistyped name is worth. Rejected.

## Consequences
- A mistyped brand is not a type error: the page shows the base's Purple.
- A token the brand leaves out is Purple's, so the guide's list has to grow when a brand token is added; the test compares it with the shipped brands.
- `useTheme().brand` is a wider type, so code that passes it to a `"purple" | "emerald"` parameter needs a check.
