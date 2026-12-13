---
"@dbm-system/components": minor
---

`Button` and `IconButton`:

- A loading button keeps keyboard focus: it is marked `aria-disabled` and ignores presses, instead of being natively disabled. A test or selector that relied on `:disabled` while loading needs `aria-disabled`. `Form.Submit` keeps focus while it saves, and a loading `Toolbar` item stays in the arrow-key order.
- A middle click no longer opens a disabled or loading `asChild` link.

`Button` also:

- Loading no longer changes its size. A button with a `loadingText` is now always as wide as the wider of its two labels, so it may be wider at rest than before.
- A long label wraps instead of overflowing.
- Every variant has an outline in forced colours.
