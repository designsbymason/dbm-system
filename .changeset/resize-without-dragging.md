---
"@dbm-system/components": patch
---

Resizing and panning no longer need a drag (WCAG 2.2, 2.5.7). Click or tap a `Splitter` handle, a `DataTable` column handle or the `AppShell` sidebar handle to pick it up, then click or tap where it should go; Escape cancels. `labels` gains `resizePicked`, `resizePlaced` and `resizeCancelled` on all three. In a zoomed `ImageViewer`, a single tap brings that point to the middle, and no longer hides the controls while zoomed.
