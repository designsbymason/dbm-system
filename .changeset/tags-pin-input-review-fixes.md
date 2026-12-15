---
"@dbm-system/components": patch
---

`TagsInput`: a read-only field no longer accepts pasted tags; "+N more" and "Show less" keep focus; a disabled
`fieldset` dims the field; a long refused value's message wraps; `overflow="collapse"` no longer logs a `Tag`
warning; clearing is announced as "All tags removed" (new `labels.cleared`); the limit message says "1 tag".
`MultiSelect`, which shares its styles, also dims in a disabled `fieldset` and wraps a long message.

`PinInput`: a whole code pasted anywhere replaces what is there; a press released outside the field no longer
makes the next Tab select every cell; a short `required` or converted code now fails form validation (new
`labels.incomplete`); a disabled `fieldset` dims the field; a code too long for a narrow screen wraps.
