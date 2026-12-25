---
"@dbm-system/components": minor
"@dbm-system/mcp": minor
---

The manifest tells an agent more, and the MCP server finds more. Nothing was removed or renamed.

- Each component's file defines the types its props name, in `types`: every field of `DataTableColumn`, `TourStep` or `DialogLabels`, with its type, default and description.
- Allowed values inside `Responsive<…>` are listed. `"valueType": "number"` says the listed values are numbers, so `level` takes `2` and not `"2"`.
- `keywords` holds other words for a component. A search for "snackbar", "modal", "chip" or "data grid", or a plural, finds the right one, and a search that finds nothing says what to do next.
- `dbm_get_component` takes `type`, and a part's full name such as `Navbar.Link`. `dbm_get_tokens` takes a token as `color.bg.brand`. A category, group or component that does not exist is an error that lists the valid ones, not an empty list.
- Every example compiles, and a check keeps it so.
- `Tour`'s entry in the Figma map names values and props that exist.
- The descriptions of `Slider`'s `id` and `data-testid` say they are on the thumb, and those of `Button`'s and `IconButton`'s `variant` say `tertiary` is the quietest.
