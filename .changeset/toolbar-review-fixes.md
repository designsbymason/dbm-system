---
"@dbm-system/components": patch
---

`Toolbar` fixes:

- A scrolling bar with `align="center"` or `"end"` can be scrolled to its first items again; they were cut off out of reach.
- `overflow="menu"`: a group holding a `Toolbar.Item`, a plain element or a `pinned` item now stays on the bar. Before, the first two disappeared and the pinned one moved into the menu.
- `overflow="menu"`: an uncontrolled toggle (`defaultPressed`) shows its checked state in the menu, and a link drawn with `asChild` is listed by its text, with no link nested in the menu item.
- `overflow="menu"`: focus on the "more" button moves to the last item, not the page, when everything fits again.
- `overflow="wrap"`: a `Toolbar.Group` wraps its own items instead of spilling past the container. An attached group and a toggle group stay in one piece.
