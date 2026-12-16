---
"@dbm-system/components": patch
---

Fixes for short screens, narrow screens, dialogs and disabled fieldsets:

- `Popover.Content` is no taller than the room beside its trigger and scrolls inside (with no pointer arrow while it does), so the `TimePicker` and `TimeRangePicker` panels stay on a short screen.
- In a `Dialog`, `Escape` on typed text no longer closes the dialog: `TagsInput`, `SearchInput`, `EditableText` and `MultiSelect` clear or cancel first, and `DatePicker` (with `DateRangePicker`) puts a part-typed date back. The next press closes the dialog.
- A `fieldset` turned disabled closes the open list or panel of `Combobox`, `MultiSelect`, `Select`, `TimePicker` and `TimeRangePicker`, and the time pickers look disabled.
- `Combobox` goes back to its starting value when its form is reset.
- A long word no longer widens the page in a `DescriptionList` term, or in a `Heading` or `Text` that is alone in a row. They now have `max-inline-size: 100%`; a class of yours still wins.
- `Tree` keeps room for names in deep rows on a narrow screen, and its arrow and check box are 24px targets at `xs`.
- `ToggleGroup` breaks fewer words: a narrow spaced row takes more lines first, and full-width items have less side padding.
