---
"@dbm-system/components": patch
---

Pickers work inside a `Dialog` or a `Drawer` again in a new install. Since 17 December 2026 a new install got two versions of some shared Radix packages, so `Combobox`, `MultiSelect`, `DatePicker`, `ColorPicker` and `Popover` could not be used there, `Select` could not be used with the keyboard, and Escape closed the whole dialog. Every Radix dependency is now an exact version. If you pinned `@radix-ui` packages in your own `overrides` to work around this, you can remove them.
