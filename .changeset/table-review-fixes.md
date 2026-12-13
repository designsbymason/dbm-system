---
"@dbm-system/components": patch
---

Fixes to `Table` (and so to `DataTable`):

- Pinned columns that would take more than 60% of the table's width now scroll with the rest, so the columns between them can be read on a narrow screen. In `DataTable`, the selection, expand and actions columns count towards it.
- A control focused from the keyboard is scrolled out from behind a pinned column.
- Links and focus rings in a coloured (`tone`) header or caption take the header's text colour instead of being nearly invisible.
- A pinned header of two or more rows keeps them one under another.
