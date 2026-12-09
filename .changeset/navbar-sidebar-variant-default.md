---
"@dbm-system/components": patch
---

The component manifest, and so the MCP server and `AGENTS.md`, now give `Navbar` and `Sidebar` their real `variant` default, `outlined`. It read `ghost` before, because the default of the `variant` on `Navbar.MenuButton`, `Sidebar.Toggle` and `Sidebar.MenuButton` was taken for the bar's and the column's. Nothing changes in how the components look or behave.
