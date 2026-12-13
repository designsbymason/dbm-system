# 0271 — A loading `Button` and `IconButton` are `aria-disabled` and ignore presses, over being natively disabled

**Status:** Accepted · **Date:** 2026-12-13

## Context
`isLoading` set the native `disabled` attribute. A button usually starts loading because it was just pressed, and a focused control that turns natively disabled loses focus to the page (seen in a browser). `Switch` had the same fault ([ADR-0270](./0270-a-loading-switch-is-aria-disabled-and-ignores-presses-over-being-natively-disabled.md)).

## Decision
While `isLoading`, `Button` and `IconButton` set `aria-disabled` and `aria-busy`, not `disabled`. A click or middle click is prevented and stopped before any handler, so no form is submitted; a pointer press and the keys that open an announced menu are claimed. Only `disabled`, the button's own or its group's, sets the native attribute. An `asChild` element is handled the same way for both.

`Form.Submit` follows: while its own submit runs it is loading and not natively disabled. A loading `Toolbar` item stays in the arrow-key order.

## Alternatives considered
- **Keep native `disabled` and move focus back afterwards.** Focus still leaves while the request runs.
- **Also stop `keydown` and `pointerdown`.** A tooltip, a popover's outside press and a toolbar's arrow keys all listen for them.

## Consequences
A loading button stays in the `Tab` order. A test or selector that relied on `:disabled` must use `aria-disabled`. A caller's `onPointerDownCapture`, `onKeyDownCapture` and click handlers don't run while loading; bubble-phase pointer and key handlers still do, with the event's default prevented.

## Related
`component-reviews/Button.md`, ADR-0270.
