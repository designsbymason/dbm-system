---
"@dbm-system/components": patch
---

`RatingInput`: a form reset now restores an uncontrolled rating (and reports it through `onValueChange`), and no longer leaves a controlled one submitting a different value from the one drawn. A disabled read-only rating is not submitted. The default text alternative reads an average to one decimal. A long value name wraps.

`Icon`: in forced colours a `tone` now gives way to the surrounding system text colour, so coloured icons keep their contrast.
