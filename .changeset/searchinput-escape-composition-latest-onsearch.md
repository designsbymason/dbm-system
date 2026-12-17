---
"@dbm-system/components": patch
---

`SearchInput`: Escape no longer clears the field while an input method is composing text, a debounced search calls the `onSearch` of the latest render instead of the one from the keystroke, and a `keydown` handler you pass runs first and can cancel Enter.
