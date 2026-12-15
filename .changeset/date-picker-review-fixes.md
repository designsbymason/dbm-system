---
"@dbm-system/components": patch
---

`DatePicker` and `DateRangePicker` fixes. In a disabled `fieldset` the fields look disabled and an open calendar closes.
The calendar panel is no taller than the room beside the field, and scrolls on a short screen. A whole date written as the
value is (`2026-10-03`) and pasted or autofilled at once now fills the field with that date, whatever the field's order.
Choosing by month, a change of year is announced. On `DateRangePicker`, a read-only pair has no calendar button, a form
reset or a clear no longer moves focus to the start when `autoFocus` is set, and with `commitOn` the held range is
reported before `onBlur`.
