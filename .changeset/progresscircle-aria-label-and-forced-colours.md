---
"@dbm-system/components": patch
---

`ProgressCircle` takes a plain `aria-label` as its name (it was dropped, leaving the ring unnamed), and in forced colours the ring is drawn in system colours instead of keeping its theme colours. `ProgressBar`'s value label now reserves room for `100%`, so the bar no longer resizes as the value gains a digit.
