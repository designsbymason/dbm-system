---
"@dbm-system/components": patch
---

`Menubar` fixes:

- With `overflow="menu"` the first trigger is no longer faded on a bar that is not scrolled.
- An item moved into "More" keeps what it had: an `asChild` link is the item itself (Enter and a click follow it), and handlers, `aria-label`, disabled reasons and trailing content are kept, including for a trigger wrapped in your own component.
- `controller.open` and `hotkeys` no longer open a disabled trigger's menu.
- "More" stays while its menu is open, and hands its focus to the first returning item when everything fits again.
- The bar re-fits when an item's content or the bar's `surface` changes.
- An `asChild` trigger draws its `icon` and `trailing` content.
