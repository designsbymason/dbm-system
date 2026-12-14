---
"@dbm-system/components": patch
---

TimeRangePicker: a read-only or disabled range can no longer be changed through the shared picker, and a read-only one has no picker button; an invalid `step` or `secondStep` with `sharedPicker` no longer freezes the page; a form reset restores `defaultValue`; values held by the shared picker are reported before `onBlur`.
