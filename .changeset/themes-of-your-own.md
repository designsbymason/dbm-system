---
"@dbm-system/components": minor
"@dbm-system/tokens": minor
---

A brand of your own, in one CSS file.

- **New: `@dbm-system/tokens/css/custom-theme.css`** holds the shared tokens and a default for every theme token, light and dark. Import it and set only what differs, about a dozen tokens. The new guide, "Create your own theme", has an example and the contrast to check.
- **`ThemeProvider` takes any `brand` name** and still suggests `purple` and `emerald`. In TypeScript, `useTheme().brand` can now be any string: code that passes it to something typed `"purple" | "emerald"` needs a check.
- **A dark theme can have any name.** Shadows, the edge of an elevated `Card` and the browser's scrollbars depended on a name ending in `-dark`. Each theme now sets them: `--dbm-shadow-xs` to `--dbm-shadow-xl`, `--dbm-border-raised` and `--dbm-color-scheme`. The shipped themes look the same. A dark theme of your own whose name does not end in `-dark` needs these tokens added.
- **A theme copied from an older version keeps working.** A theme token it does not know has a fallback, so a link in a selected table row keeps its colour.
- **Nested `ThemeProvider`s show the innermost theme**, whichever mounts or changes first, and hand back the outer one's current theme.
- **`CodeBlock` uses the mono font token**, as `Code` and `Kbd` do.
- A theme may set the font families and corner radii; the guide lists which.
