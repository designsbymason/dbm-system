---
"@dbm-system/components": patch
---

Fixes to `DataTable`, `Table` and `ContextMenu`:

- Choosing an action in a row's own menu no longer also fires `DataTable`'s `onRowClick`.
- `ContextMenu.Trigger` ignores a right-click, long press or open key in a panel portaled from inside its area (a row's menu, a dialog), so a second menu no longer opens over it.
- A column heading that is an icon is named by its `headerLabel`.
- Keyboard focus is never left hidden under a pinned header: `Table` with `stickyHeader` scrolls the focused control out from under it.
- `DataTable` draws missing `data` or `columns` as empty, with a development warning, instead of crashing.
- A column's resize handle says its width in pixels to a screen reader, through the new `labels.resizeValue`.
