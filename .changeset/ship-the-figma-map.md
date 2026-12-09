---
"@dbm-system/components": patch
"@dbm-system/mcp": patch
---

The components package now ships the Figma library's map as `@dbm-system/components/figma-map.json`: for each component drawn in Figma, which Figma property and value is which prop and value, what is not drawn and the recipe for it. The MCP server serves it with a new `dbm_get_figma_map` tool, so an agent building from a design made with the library reads it from the installed package. A component that is not in the map is not drawn.
