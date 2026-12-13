---
"@dbm-system/components": patch
---

Splitter fixes:

- A handle picked up by a click or tap lands where the next one says, even if the page or a box was scrolled in between. The same applies to `DataTable` column resizing.
- A handle's 24px target no longer covers the scrollbar of the pane before it, and stays inside the splitter beside a pane collapsed to nothing.
- A pane's `style` can no longer replace the size the splitter gives it.
- `onLayoutCommit` is called only when a gesture changed the layout.
- A `defaultLayout` of the wrong length, and a size in a unit other than `%`, `px` or `rem`, now warn in development. Such a size is ignored (an `em` was read as pixels).
