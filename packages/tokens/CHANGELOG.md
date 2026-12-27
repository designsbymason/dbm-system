# @dbm-system/tokens

## 0.6.0

### Minor Changes

- 2f5644f: **Breaking:** the token `--dbm-bg-canvas` is renamed `--dbm-bg-preview`. It is the fill behind a component demo, and its old name read like the page's background, which is `--dbm-bg-surface`.
  
  To upgrade, search your code for `--dbm-bg-canvas`. Where it colours a page, use `--dbm-bg-surface`. Anywhere else, use `--dbm-bg-preview`, which has the same values.
  
  Also in this release:
  
  - New: `@dbm-system/components/base.css`, optional styles for the page itself (no margin, and the theme's background, text colour and font). Without them a dark theme leaves the page white. Import it beside `styles.css`; any rule of yours for `body` wins over it.
  - `ThemeProvider` with `mode="system"` no longer fades from light to dark when the page loads. The guides now show a small script that avoids the flash of light altogether.
  - `tokens.json` says what `--dbm-bg-surface` and `--dbm-bg-preview` are for.
  - The setup guides are corrected for Next.js, Astro and right-to-left pages, and a new guide covers unit tests in jsdom.
- 94e93de: A brand of your own, in one CSS file.
  
  - **New: `@dbm-system/tokens/css/custom-theme.css`** holds the shared tokens and a default for every theme token, light and dark. Import it and set only what differs, about a dozen tokens. The new guide, "Create your own theme", has an example and the contrast to check.
  - **`ThemeProvider` takes any `brand` name** and still suggests `purple` and `emerald`. In TypeScript, `useTheme().brand` can now be any string: code that passes it to something typed `"purple" | "emerald"` needs a check.
  - **A dark theme can have any name.** Shadows, the edge of an elevated `Card` and the browser's scrollbars depended on a name ending in `-dark`. Each theme now sets them: `--dbm-shadow-xs` to `--dbm-shadow-xl`, `--dbm-border-raised` and `--dbm-color-scheme`. The shipped themes look the same. A dark theme of your own whose name does not end in `-dark` needs these tokens added.
  - **A theme copied from an older version keeps working.** A theme token it does not know has a fallback, so a link in a selected table row keeps its colour.
  - **Nested `ThemeProvider`s show the innermost theme**, whichever mounts or changes first, and hand back the outer one's current theme.
  - **`CodeBlock` uses the mono font token**, as `Code` and `Kbd` do.
  - A theme may set the font families and corner radii; the guide lists which.

### Patch Changes

- 02eabcb: Each package ships its `CHANGELOG.md`, so you, or an agent doing an upgrade, can read what changed and how to migrate without leaving the project.

## 0.5.0

### Minor Changes

- 19b7d28: Link, coloured and tertiary text in a hovered or selected `Table` row, or a hovered or pressed interactive `Card`, now takes a stronger colour, so it keeps a contrast of at least 4.5:1. Six new tokens, `text.link-strong`, `brand-strong`, `danger-strong`, `warning-strong`, `success-strong` and `info-strong`, are there for your own highlight styles.

### Patch Changes

- a6a5e3b: `bg.canvas` is now `gray.50` in the light themes (was `gray.100`) and `gray.800` in the dark themes (was `gray.700`), so text, icons, focus rings and control edges placed on it meet WCAG 2.2 AA contrast. The canvas is now closer to the surface colour, and matches `bg.neutral-subtle`. The notes that said to keep brand, link or tertiary text off the canvas are gone.
- cdbb06e: An unchecked `Switch` and the inactive dots of `Indicators` (and `Carousel`) now meet WCAG 2.2 AA non-text contrast. `bg.track-strong` moves to gray.500 in light and gray.400 in dark, and the off `Switch` rests on it, with `bg.neutral` on hover.

## 0.4.1

No changes in this release.

## 0.4.0

No changes in this release.

## 0.3.2

### Patch Changes

- 34a8fb8: `Avatar`: the initials of a hovered interactive `colorful` avatar in the `danger`, `warning` or `info` family now hold 4.5:1 on their hover fill in the light themes (they were 4.44:1, 4.2:1 and 4.15:1), using the `text.danger-hover`, `text.warning-hover` and `text.info-hover` tokens `Tag` already uses. Only those three hover states change, in the light themes; the dark themes, the brand and success families and every resting state are as they were. The three tokens' descriptions now name the avatar as well as the tag.

## 0.3.1

### Patch Changes

- 0ac4528: `Tag`: the label of a hovered `subtle` or `outlined` tag in the `info`, `warning` or `danger` tone now holds 4.5:1 on its hover fill in the light themes (it was 4.15:1, 4.2:1 and 4.44:1), using three new semantic tokens, `text.info-hover`, `text.warning-hover` and `text.danger-hover`, one step darker than the status text colours. Only those six hover states change, in the light themes; the dark themes use the same colour as before, and every other component and state is as it was.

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
