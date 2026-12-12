---
"@dbm-system/components": minor
---

`Menubar.Action` with `asChild` now draws the element you give it like the other buttons in the bar, with its `icon` and `trailing` content; before, a link kept the browser's own colour (too low a contrast in dark themes). An element with its own styling gets the bar's on top. A `disabledReason` on an `asChild` `Menubar.Action` or `Menubar.Trigger` is now read as its description. A `disabled` `asChild` action no longer follows its link when clicked.
