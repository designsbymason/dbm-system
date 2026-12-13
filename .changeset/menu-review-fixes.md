---
"@dbm-system/components": patch
---

`Menu`, `ContextMenu` and `Menubar`:

- A disabled or pending link item (`asChild`) is no longer followed.
- A radio item that is disabled with a reason, or pending, no longer changes the group's value.
- `aria-label` on a `Menu.Content`, `Menubar.Content` or a `SubContent` now names the panel.
- `SubTrigger` takes `description`, `trailing` and `disabledReason`.
