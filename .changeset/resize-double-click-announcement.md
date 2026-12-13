---
"@dbm-system/components": patch
---

A double click on a `Splitter` handle or a `DataTable` column resize handle now tells a screen reader what it did (pane collapsed or expanded, sizes or column width reset) in place of "Resize cancelled". New labels: `paneCollapsed`, `paneExpanded` and `sizesReset` on `Splitter`, `resizeReset` on `DataTable`.
