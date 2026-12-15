---
"@dbm-system/components": patch
---

ColorPicker:

- A `disabled` `fieldset` now switches the whole field off: it looks disabled, an open panel closes, and an inline picker's area and sliders are locked.
- The floating panel is held to the room on the screen and scrolls, and keyboard focus on the area brings the whole area into view.
- A value typed into a hex or channel field is committed (`onValueCommit`, recent colors) on Enter or on leaving the field, no longer on every keystroke.
- `transparent` is no longer read as black when `alpha` is off; it is treated as not a color.
- Escape on typed text puts the color back without closing a surrounding dialog.
- A key step on the hue or opacity slider reports `onValueChange` once.
- The format switch's names stay on one line.
- An app's own `setCustomValidity` message is no longer erased.
- A read-only area is announced as read only, and keyboard focus on the chosen swatch shows in forced colours.
