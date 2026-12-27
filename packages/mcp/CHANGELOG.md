# @dbm-system/mcp

## 0.6.0

### Minor Changes

- 02eabcb: The manifest tells an agent more, and the MCP server finds more. Nothing was removed or renamed.
  
  - Each component's file defines the types its props name, in `types`: every field of `DataTableColumn`, `TourStep` or `DialogLabels`, with its type, default and description.
  - Allowed values inside `Responsive<…>` are listed. `"valueType": "number"` says the listed values are numbers, so `level` takes `2` and not `"2"`.
  - `keywords` holds other words for a component. A search for "snackbar", "modal", "chip" or "data grid", or a plural, finds the right one, and a search that finds nothing says what to do next.
  - `dbm_get_component` takes `type`, and a part's full name such as `Navbar.Link`. `dbm_get_tokens` takes a token as `color.bg.brand`. A category, group or component that does not exist is an error that lists the valid ones, not an empty list.
  - Every example compiles, and a check keeps it so.
  - `Tour`'s entry in the Figma map names values and props that exist.
  - The descriptions of `Slider`'s `id` and `data-testid` say they are on the thumb, and those of `Button`'s and `IconButton`'s `variant` say `tertiary` is the quietest.

### Patch Changes

- 02eabcb: Each package ships its `CHANGELOG.md`, so you, or an agent doing an upgrade, can read what changed and how to migrate without leaving the project.
- 02eabcb: The server runs on Node 22 or later, not only on Node 24. It is tested on 22.0.0 on every change.
- 6e2600b: Parts work in Next.js server files, and types that fit more apps.
  
  - **New: every part has a name of its own**, such as `CardHeader` for `Card.Header`. Use it in a Next.js server file, where `Card.Header` fails with "Element type is invalid". Everywhere else both names work and are the same component. The Frameworks guide has an example.
  - **A component with parts looks the same from a server file as from a client file.** `Navbar`, `Splitter`, `Stepper`, `Timeline`, `Carousel` and others look for their own parts, and could not find them there.
  - **`Link` and `Breadcrumb.Link` need no `href` with `asChild`**, since the router's link inside holds the address: `<Link asChild><RouterLink to="/docs">Docs</RouterLink></Link>`. Without `asChild`, `href` is still required.
  - **The types pass with `exactOptionalPropertyTypes` and library checking on.** `AppShell`, `PageShell` and `PageHeader` failed.
  - The component manifest gives each part's own name, and the MCP server finds a part by either name.

## 0.5.0

No changes in this release.

## 0.4.1

### Patch Changes

- c97fd85: The components package now ships the Figma library's map as `@dbm-system/components/figma-map.json`: for each component drawn in Figma, which Figma property and value is which prop and value, what is not drawn and the recipe for it. The MCP server serves it with a new `dbm_get_figma_map` tool, so an agent building from a design made with the library reads it from the installed package. A component that is not in the map is not drawn.

## 0.4.0

No changes in this release.

## 0.3.2

No changes in this release.

## 0.3.1

No changes in this release.

## 0.3.0

No changes in this release.

## 0.2.3

No changes in this release.

## 0.2.2

### Patch Changes

- 3b9a03b: The MCP server now finds your project when a client starts it in another folder. Set `DBM_SYSTEM_PROJECT_DIR` to your project's root, or pass `--project <folder>`; it also reads `CLAUDE_PROJECT_DIR`, which Claude Code sets. When an answer comes from the copy bundled with the server and not from your project, the result now carries a `note` that says so and how to fix it.
