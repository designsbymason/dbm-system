---
"@dbm-system/components": patch
---

A menu item that is a router link (`asChild`, its handler calls `preventDefault`) now runs `onSelect` and closes the menu, in `Menu`, `ContextMenu` and `Menubar`. It used to leave the menu open over the new page.
