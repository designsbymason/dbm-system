---
"@dbm-system/components": patch
---

- `Switch`, `Checkbox`, `Radio`, `Tabs.Trigger` and `ToggleGroup.Item` keep their checked or selected look when wrapped in a `Tooltip` or another element that sets `data-state`.
- `ToggleGroup`: a long label wraps inside a full-width, vertical or spaced group instead of spilling out, and a disabled `asChild` link no longer navigates.
- `Select`: new `labels={{ clear }}` to name the clear button; the button has a 24px hit area at every size and gives way to the caret inside a disabled `fieldset`; a form reset restores `defaultValue`, leaves a controlled value alone without calling `onValueChange`, and does nothing when cancelled.
