---
"@dbm-system/components": patch
---

The time and date pickers read what you type correctly.

- **`TimePicker` and `TimeRangePicker` no longer lose a digit.** Typing `130` in a 12-hour field gives 01:30; it gave 01:00.
- **All four read digits written with an input method once.** Composing `12` could give 11 in the first segment and more digits in the next.
- **`DatePicker` and `DateRangePicker` clear a segment when a phone keyboard deletes it without a key press, or with Cut.** They ignored both.
- **Date segments are at least 24 by 24 pixels**, as time segments are, so a date field is a few pixels wider at sizes `xs` to `md`.
- **`DateRangePicker`'s dash** dims with a disabled pair and goes with the end date where the pair wraps. With `showPicker={false}` there is no empty status region.
- **Escape closes `TimeRangePicker`'s shared panel from the end time too.** With `openOnFocus` and a half-typed end time, it stayed open.
