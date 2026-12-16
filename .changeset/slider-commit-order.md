---
"@dbm-system/components": patch
---

`Slider` and `RangeSlider` now call `onValueChange` before `onValueCommit` on a key step, as they already did for a drag.
