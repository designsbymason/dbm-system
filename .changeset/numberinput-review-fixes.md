---
"@dbm-system/components": patch
---

`NumberInput`:

- What you type is no longer rewritten while you type it. "1.0" followed by "5" became 15, "007" became 7 and "1e3" became 1000.
- The stepper keeps the value's decimals: 1.25 with a step of 0.5 gives 1.75, not 1.8.
- A form reset puts an uncontrolled field back to its `defaultValue`.
- On an empty field, increase now lands on `min` and decrease on `max`, where the first press used to go one step past it.
- New `labels` prop (`increase`, `decrease`) to translate or name the stepper buttons.
- The stepper's focus ring has rounded corners.
