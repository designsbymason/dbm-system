---
"@dbm-system/components": patch
---

Field fixes. In forced colors, `ToggleGroup` marks the pressed item, and `Select` marks the highlighted and disabled
options. A form reset now restores `TagsInput`, `PinInput`, `DatePicker`, `DateRangePicker` and `ColorPicker`, and `Input` and `Textarea`
update their character count, clear button and height with it. `Textarea`'s clear button is disabled while the field
is disabled or read-only, and a read-only `DatePicker` has no calendar button, as its docs say. Long values no longer
spill out of `Select` or run under `ColorPicker`'s clear button, and in very narrow boxes `DatePicker` wraps its buttons
and `PinInput` moves its reveal button to the next line.
