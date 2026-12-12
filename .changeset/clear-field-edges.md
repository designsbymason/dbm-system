---
"@dbm-system/components": patch
---

The edges of form controls now meet WCAG 2.2 AA non-text contrast. `Input`, `Textarea`, `Select`, `TagsInput`, `PinInput`, `TimePicker`, `DatePicker`, `ColorPicker` and everything built on them draw `border.neutral-strong` at rest and `border.strong` on hover, and the outlined and solid `ToggleGroup` items draw `border.neutral-strong`. The fields look heavier than before.
