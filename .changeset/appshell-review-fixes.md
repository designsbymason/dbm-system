---
"@dbm-system/components": patch
---

AppShell fixes:

- A controlled `collapsed` the app doesn't take at once no longer swallows later presses.
- `persistKey` stores only what is uncontrolled, as documented.
- A stored or passed sidebar width is kept within `minWidth` and `maxWidth`, and a limit in a unit other than `rem` or `px` warns in development.
- `onSidebarWidthChange` is called only when the width changes.
- The resize handle's target no longer covers the sidebar's scrollbar.
- A double press that resets the width now says so (new `resizeReset` label).
- `useAppShell().asideOpen` stays `false` with `asideCollapseBelow="never"`.
