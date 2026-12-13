# 0270 — A loading `Switch` is `aria-disabled` and ignores presses, over being natively disabled

**Status:** Accepted · **Date:** 2026-12-13

## Context
`loading` set the native `disabled` attribute. A switch usually starts loading because it was just pressed, and a focused control that turns natively disabled loses focus to the page, so a keyboard or screen reader user is left at the top.

## Decision
While `loading`, `Switch` sets `aria-disabled` and `aria-busy`, prevents and stops the click, and does not call `onClick` or `onClickCapture`. Only the `disabled` prop sets the native attribute.

## Alternatives considered
- **Keep native `disabled` and move focus back afterwards.** Focus still leaves while the request runs, and returning it can take it from wherever the person went.

## Consequences
A loading switch stays in the `Tab` order. A test or selector that relied on `:disabled` for it must use `aria-disabled`. In a form, the switch's value is now submitted while it loads. `Button`'s `isLoading` still uses native `disabled` (logged in `open-items.md`).

## Related
`component-reviews/Switch.md`.
