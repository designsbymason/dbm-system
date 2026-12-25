# 0283 — A modal overlay takes focus itself, before its first control, over focusing the control alone or announcing by live region

**Status:** Accepted · **Date:** 2026-12-25

## Context
An overlay moved focus straight to its first control or `initialFocus`. When a keyboard shortcut opened it and that control was a text field, VoiceOver in Safari read nothing at all. The audit reported it for `CommandPalette` (finding 043); an ordinary `Dialog` with a field did the same.

## Decision
- `Dialog`, `AlertDialog` and `Drawer`, and so what is drawn with them, focus their panel as they open and then, in the same step, the control that is to have focus (`internal/overlay/focusPanelFirst`).
- Focus ends where it did before. An app that takes focus over in `onOpenAutoFocus` is left alone.

## Alternatives considered
Each was heard with VoiceOver in Safari, opened with Command+K.
- **Wait before focusing the field.** Rejected: the dialog's name was cut off by the field's, and letters typed in the wait would be lost.
- **A live region inside the dialog.** Rejected: it read only its own words, leaving out that this is a dialog, and is more to keep in step.
- **Change `aria-activedescendant` as the field takes focus.** Rejected: it works, but only for a combobox.
- **Fix `CommandPalette` alone.** Rejected: any dialog that opens on a field has the fault.

## Consequences
- The page sees one more `focusin`, on the panel, each time one of these opens.
- `ImageViewer` already focuses its panel. `Popover` and what floats like it are not modal and are not changed.

## Related
[ADR-0067](./0067-overlays-return-focus-to-the-element-that-opened-them-when-they-have-no-trigger-and-a-closing-scrim-lets-presses-through.md), [ADR-0282](./0282-commandpalette-points-at-a-command-only-once-the-person-moves-or-types-over-pointing-at-the-first-one-as-it-opens.md).
