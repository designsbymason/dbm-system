---
"@dbm-system/components": patch
---

`Input` and `Textarea` review fixes.

- An auto-resizing `Textarea` that appears hidden (a tab, a closed panel) is no longer 0px high, and it refits when its width or `size` changes. `EditableText` gets this too.
- After an uncontrolled `onClear` empties the field through its `ref`, the clear button, the count and the height follow.
- Pressing text inside a popover in an `Input`'s `prefix` or `suffix` no longer moves focus to the input and closes it.
- A controlled field that refuses an edit no longer counts it.
- `value={0}` shows the clear button (also in `NumberInput`), and a `null` value is drawn as an empty field instead of throwing.
- A read-only field draws no clear button, where it drew a disabled one that looked enabled.
- New `labels={{ clear }}` on both, and `clear` in `NumberInput`'s `labels`.
- With `showCount`, the count is part of the field's description.
- The clear button's hit area is at least 24px. `Textarea`'s button has its own column, so it covers neither the scrollbar nor the text, its focus ring is no longer clipped, and a one-row resizable box with it is a little taller, to keep it off the resize handle.
- An `Input` shrinks inside a narrow row, long `prefix` or `suffix` text is cut short with an ellipsis, a disabled `fieldset` greys the box, and decorative slot icons follow forced colours.
