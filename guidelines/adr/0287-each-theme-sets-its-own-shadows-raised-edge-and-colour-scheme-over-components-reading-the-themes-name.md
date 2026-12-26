# 0287 — Each theme sets its own shadows, raised edge and colour scheme, over components reading the theme's name

**Status:** Accepted · **Date:** 2026-12-25

## Context
Shadows had a light and a dark scale and no semantic token, so 21 component stylesheets and `base.css` chose between them with `[data-theme$="-dark"]`. A dark theme with any other name got light shadows, no edge on an elevated `Card` and light scrollbars, with no error. The same selector matched a `ThemeProvider`'s own wrapper, so a light theme inside a dark one drew dark shadows. Separately, a theme written before a semantic token existed left that token unset, and the declaration that used it fell back to an inherited value: a link in a selected row lost its colour.

## Decision
- **Semantic tokens `shadow.xs` to `shadow.xl`, `border.raised` and `color-scheme`** are set by every theme. Components use only these; the light and dark scales are what they point at. `border.raised` is transparent in light and `gray.800` in dark.
- **No component stylesheet reads the theme's name.** `themeSelectors.test.ts` fails on a selector with `data-theme`, and on `--dbm-shadow-light-*` or `--dbm-shadow-dark-*`.
- **A semantic token added after this ships with a fallback** in `theme-fallbacks.json`. The build writes it to `primitives.css` with no specificity, so any theme's value wins and a theme that lacks it gets something close. `check-css` fails on a new token without one. The dark fallback is chosen by the `-dark` ending, the only place left that reads it, since a theme without the token says nothing else.

## Alternatives considered
- **Document that a dark theme's name must end in `-dark`.** No code, but a mistake is silent and nesting stays wrong. Rejected.
- **A `data-mode` attribute beside `data-theme`.** Every app that sets `data-theme` by hand would have to add it. Rejected.
- **CSS `light-dark()`.** It needs `color-scheme` set first, takes colours only and not a shadow, and is newer than the supported browsers. Rejected.
- **A fallback inside each `var()`.** It would be repeated at every use and could not differ between light and dark. Rejected.

## Consequences
- The four shipped themes look the same as before.
- A new semantic token needs a value in four themes and a fallback.
- Figma gets `border/raised`; shadows stay effect styles, which cannot switch with a variable mode.
