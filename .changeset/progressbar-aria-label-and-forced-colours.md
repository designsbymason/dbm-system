---
"@dbm-system/components": patch
---

`ProgressBar` takes a plain `aria-label` as its name (it was dropped, leaving the bar unnamed), and in forced colours the track has an edge and the fill is drawn in the selection colour instead of disappearing.
