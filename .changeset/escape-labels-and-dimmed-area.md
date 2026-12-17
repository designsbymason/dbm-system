---
"@dbm-system/components": patch
---

- `SearchInput`: `Escape` no longer clears a read-only field.
- `PasswordInput` takes `labels` with `show` and `hide`, to translate the toggle's names.
- `TimePicker` and `TimeRangePicker`: in a `Dialog`, `Escape` on a part-typed time puts it back before it closes the dialog.
- `ColorPicker`: a disabled inline picker's color area is dimmed.
- `SearchInput` takes `labels`, to translate the clear button's name.
