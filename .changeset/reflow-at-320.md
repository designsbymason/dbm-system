---
"@dbm-system/components": patch
---

Fixes for reflow at 320px (WCAG 2.2, 1.4.10). A horizontal `Stepper` and a `Tree` no longer widen the page with their visually hidden text. A `Grid` `minChildWidth` wider than the grid now gives one column at the grid's width instead of overflowing. A long word in `DescriptionList` details breaks instead of sticking out. A `Stat.Trend` with no room beside its value drops below it (with `fitValue` the value still shrinks to one line).
