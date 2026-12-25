# 0282 — `CommandPalette` points at a command only once the person moves or types, over pointing at the first one as it opens

**Status:** Accepted · **Date:** 2026-12-25

## Context
[ADR-0132](./0132-commandpalette-is-a-prop-driven-dialog-over-a-commands-array-that-owns-its-hotkey-and-a-controller-over-a-compound-of-parts-a-registry-provider-or-a-combobox-in-a-popover.md) points at the highlighted row with `aria-activedescendant` at all times. The first row is highlighted as the palette opens, so the field took focus already pointing at a row, and VoiceOver in Safari then said nothing at all (audit finding 043).

## Decision
- The attribute is left off until the person types, moves with a key, or moves the pointer over a command.
- The first command is still highlighted from the start, and Enter still runs it.

## Alternatives considered
- **Set it as the field takes focus and remove it at once, or focus the dialog first and the field a moment later.** Rejected: both also make VoiceOver speak after a mouse click, which an ordinary dialog does not do either, but the first leans on a quirk and the second loses what is typed in that moment.
- **Highlight nothing at first.** Rejected: Enter on the first command is how a palette is used.

## Consequences
- VoiceOver reads the palette's name when it opens from the keyboard, and each command once the person moves.
- `Combobox` is not changed: its field has focus before its list opens.

## Related
[ADR-0132](./0132-commandpalette-is-a-prop-driven-dialog-over-a-commands-array-that-owns-its-hotkey-and-a-controller-over-a-compound-of-parts-a-registry-provider-or-a-combobox-in-a-popover.md), [ADR-0077](./0077-combobox-floats-its-list-with-a-radix-popover-anchor-and-no-trigger-over-popover-popper-and-a-dismissable-layer-or-a-bare-portal.md).
