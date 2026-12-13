---
"@dbm-system/components": minor
---

`Indicators`:

- `dots` and `bars` now show in forced colours.
- Right to left (the new typed `dir` prop, or a `DirectionProvider`), ArrowLeft is the next dot, and `Carousel`'s indicators follow the carousel's direction. `dir` now takes only `"ltr"` or `"rtl"`, and `Carousel.Indicators` no longer takes it.
- Arrow, Home and End keys held with Alt, Control or Command are left to the browser.
- `aria-labelledby` is documented.
- The documentation now says that every step is a 24 by 24 px target, and that `className` and `style` go on the group of dots.
