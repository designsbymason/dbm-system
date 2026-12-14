---
"@dbm-system/components": patch
---

`Stat`: long trend text wraps inside the stat; `fitValue` refits when the value's text gets wider on its own, such as when a web font loads; a `Stat.Trend` value that isn't a finite number draws nothing, and the default format no longer shows binary-arithmetic noise; `announce` says the label first; a `ghost` stat no longer draws a box in forced colours.
