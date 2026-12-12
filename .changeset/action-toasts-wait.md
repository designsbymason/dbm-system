---
"@dbm-system/components": minor
---

A `Toast` with an action now stays until the action is used or it is dismissed, instead of closing after the provider's `duration` (WCAG 2.2, 2.2.1). Give the toast a `duration` of its own to time it. Such a toast always has a dismiss button. If your code commits work when an undo toast closes with the reason `timeout`, that no longer happens by default: handle the other reasons, or give the toast a `duration`. Also fixed: changing an open toast to `duration: null` now stops it closing.
