# 0281 — An overlay with nothing to return focus to gives it to the page, over doing nothing or guessing an element

**Status:** Accepted · **Date:** 2026-12-25

## Context
[ADR-0067](./0067-overlays-return-focus-to-the-element-that-opened-them-when-they-have-no-trigger-and-a-closing-scrim-lets-presses-through.md) returns focus to what opened an overlay, and does nothing when there was no such element. For a `Tour` or a `Dialog` that opens with the page, Safari is then left with its starting point for Tab inside the removed panel, and Tab stops working (audit finding 044).

## Decision
- When there is no element to return to, or it is gone, and focus has fallen to the page, `useReturnFocus` focuses `body` for a moment: it gets `tabindex="-1"`, is focused without scrolling, and the attribute is removed.
- Tab then starts from the top of the page, in every browser.
- Everything else in ADR-0067 stands. An app that prevents the default in `onCloseAutoFocus` keeps its own choice.

## Alternatives considered
- **Focus `<main>` or the first heading, as the finding suggests.** Rejected: the component would have to guess what page it is in, and a screen reader would read a heading nobody asked for.
- **Leave it to the app.** Rejected: the result is a page that looks right and can't be used with a keyboard.

## Consequences
- Applies to `Dialog`, `AlertDialog`, `ConfirmDialog`, `Drawer` and `Tour`.
- In Safari a button does not take focus when it is clicked, so an overlay opened by a click there with no trigger part also starts again from the top of the page.

## Related
[ADR-0067](./0067-overlays-return-focus-to-the-element-that-opened-them-when-they-have-no-trigger-and-a-closing-scrim-lets-presses-through.md).
