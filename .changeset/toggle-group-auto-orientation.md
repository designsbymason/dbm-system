---
"@dbm-system/components": patch
---

`ToggleGroup` takes `orientation="auto"`: a row while its items fit in the width the parent gives the group, a column when they do not, and a row again when they do. A server draws a row, and the parent needs a width of its own. The other values are unchanged.
