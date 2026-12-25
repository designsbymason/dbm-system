---
"@dbm-system/components": minor
"@dbm-system/tokens": minor
---

**Breaking:** the token `--dbm-bg-canvas` is renamed `--dbm-bg-preview`. It is the fill behind a component demo, and its old name read like the page's background, which is `--dbm-bg-surface`.

To upgrade, search your code for `--dbm-bg-canvas`. Where it colours a page, use `--dbm-bg-surface`. Anywhere else, use `--dbm-bg-preview`, which has the same values.

Also in this release:

- New: `@dbm-system/components/base.css`, optional styles for the page itself (no margin, and the theme's background, text colour and font). Without them a dark theme leaves the page white. Import it beside `styles.css`; any rule of yours for `body` wins over it.
- `ThemeProvider` with `mode="system"` no longer fades from light to dark when the page loads. The guides now show a small script that avoids the flash of light altogether.
- `tokens.json` says what `--dbm-bg-surface` and `--dbm-bg-preview` are for.
- The setup guides are corrected for Next.js, Astro and right-to-left pages, and a new guide covers unit tests in jsdom.
