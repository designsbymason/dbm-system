---
"@dbm-system/components": patch
---

Toast fixes: Escape closes the newest toast again while "Clear all" is showing, including inside a dialog; a toast dismissed while it is still waiting its turn now gets its `onOpenChange` and `onOpenChangeComplete` calls; the toasts' region has the system's focus ring; and the component manifest no longer gives `Toast` a `duration` default, which is the provider's.
