# 0264 — A resize handle is picked up and placed by taps, over adding step buttons

**Status:** Accepted · **Date:** 2026-12-12

## Context
WCAG 2.5.7 asks for a single-pointer way, without dragging, to do anything a drag does; keys do not count. `Splitter`'s handles, `DataTable`'s column handles and `AppShell`'s sidebar handle could only be dragged, and a zoomed `ImageViewer` could only be panned by dragging past what two double taps reach.

## Decision
A click or tap on a resize handle (a press that travels 4px or less) picks it up, and the next click or tap places it. That press is taken at the window, so nothing under it is activated; Escape or a tap on the handle puts it back; each step is announced. It is built once, in `internal/separator`. A zoomed `ImageViewer` image centres the point of a single tap; where a tap also toggles the controls, it shows hidden ones first and does not hide them while zoomed.

## Alternatives considered
Narrower and wider buttons beside each handle and pan arrows on the image: easier to discover, but they add controls to every table header and splitter.

## Consequences
Picking up is not obvious until tried, so the Docs pages say it. A new resize handle uses `startSeparatorDrag` with its pick-up callbacks and carries the three labels. While zoomed, a tap cannot hide the image viewer's controls.

## Related
`06-engineering-standards.md` §9; `Splitter`, `DataTable`, `AppShell`, `ImageViewer`.
