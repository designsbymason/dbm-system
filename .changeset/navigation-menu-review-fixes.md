---
"@dbm-system/components": patch
---

`NavigationMenu` fixes. A current link in a panel is now marked with `currentType="location"` too (so is a sub-section in `TableOfContents`' row). Split and stacked triggers pass `onFocus` and the pointer handlers on and call `onIntent`, and a split trigger's caret keeps its own `delayDuration`. A `panelSize="full"` panel under its own item no longer runs off the screen, and a vertical menu's centred or end panel no longer covers the triggers. `currentPath` now matches an `asChild` link's own `href`, a group's heading link and a linked featured block. A split caret whose label is not plain text is named from the text inside it.

A group's heading is drawn in capitals, as `Menu` and `Sidebar` headings are.
