---
"@dbm-system/components": minor
---

`Switch`:

- The track, thumb, state and error ring now show in forced colours.
- A `loading` switch keeps keyboard focus: it is marked `aria-disabled` and ignores presses, instead of being natively disabled. A test or selector that relied on `:disabled` while loading needs `aria-disabled`, and a loading switch's value is now submitted with its form.
- The `xs` size takes presses across 24px.
- A long unbroken label wraps instead of widening the page.
