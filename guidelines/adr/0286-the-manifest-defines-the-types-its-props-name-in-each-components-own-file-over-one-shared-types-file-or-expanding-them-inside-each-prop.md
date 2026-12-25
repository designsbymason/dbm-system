# 0286 — The manifest defines the types its props name in each component's own file, over one shared types file or expanding them inside each prop

**Status:** Accepted · **Date:** 2026-12-25 · Extends [ADR-0205](./0205-manifest-version-1-describes-components-and-their-parts-then-hooks-and-functions-records-the-native-props-a-component-inherits-by-name-and-fails-on-an-undocumented-prop-over-listing-every-native-prop.md) and [ADR-0206](./0206-the-manifest-is-also-shipped-as-an-index-and-one-file-per-component-beside-the-whole-file-over-the-single-file-alone-or-waiting-for-an-mcp-server.md)

## Context
A prop's `type` in the manifest is text. About 120 of those texts named an object or a union (`DataTableColumn<TRow>[]`, `TourStep[]`, `DialogLabels`) that the manifest did not describe, so an agent could read that `DataTable` takes `columns` and not what a column is. Values inside `Responsive<…>` were not listed, a list of numbers read the same as a list of text (`"2"` for `level={2}`), and nothing in the data connects "snackbar" with `Toast`. The examples were never compiled, and nine did not parse as written.

## Decision
- **Each entry has a `types` list:** every type the package declares that its props, or its own types, name. A type is described in exactly one way: `properties` (each field, like a prop), `values`, `type` (the text, for a function or another shape), `propsOf` (it is the props of that component or part) or `definedIn` (another entry's file writes it out). `definedIn` is used only for a type reached through another type and declared in another component's folder, which keeps an entry that names every component's words, such as `LabelsProvider`, small.
- **`valueType: "number"`** marks a prop whose `values` are numbers. `values` stay text, so a reader of the old shape still works. Values inside `Responsive<…>` are listed.
- **`keywords`**, other words people use for a component, are written by hand in the catalog, beside its tier and category, and go to its entry and the index. The MCP server searches them and holds none of its own, since it is never a second source ([ADR-0229](./0229-the-mcp-server-is-built-now-as-a-read-only-server-over-stdio-that-reads-the-shipped-files-over-waiting-for-a-stable-api-a-hosted-server-or-a-server-that-can-write.md)).
- **All of it is additive,** so `schemaVersion` stays 1.
- **It is enforced.** An undescribed type or field fails the build, as an undocumented prop does. `check-manifest-code` typechecks every example and every listed value against the built package, and fails when a type is named and not defined.

## Alternatives considered
- **One `types.json` for the package.** Each type once, but an agent that needs `DataTable` would then read a second, large file. Rejected.
- **Expand each type inside the prop's `type` text.** No new field, but no room for a description or a default, and a type used by several props is repeated. Rejected.
- **`values` as real numbers.** Clearer, but it changes a field's type for every reader, so it would need `schemaVersion` 2. Rejected.
- **A list of synonyms in the MCP server.** An agent that reads the files would not have them, and the list would be in a different place from the component. Rejected.

## Consequences
- The files grow: the split folder by about a fifth, the largest component file to about 53 KB, the index to about 38 KB.
- A type a public prop names needs JSDoc on itself and on each field.
- A new component can add `keywords` in its catalog entry; they are lower case and don't repeat its name.
