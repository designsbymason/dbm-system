---
"@dbm-system/components": patch
---

`ToggleGroup` with `orientation="auto"` measures its row again when a font finishes loading, and its docs say the parent must be able to be narrower than the row (a block, a `minmax(0, 1fr)` grid track, a flex item with `min-width: 0`), or the row always fits and the page scrolls sideways.
