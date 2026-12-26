# 0293 — A boolean that is not HTML says `is` or `has`, so `loading` becomes `isLoading` and a list that failed is `hasLoadError`, over keeping both names

**Status:** Accepted · **Date:** 2026-12-26

## Context
The convention has always been `isLoading` and `hasError` for a boolean HTML does not have (`05-component-api-conventions.md`). `Button` and most fields follow it. Ten components and the toast options had `loading`, and three had `error`, so the right name could not be guessed, and in plain JavaScript a wrong one does nothing and says nothing (consumer audit finding 031).

## Decision
- **`loading` is now `isLoading`** on `Switch`, `Combobox`, `MultiSelect`, `CommandPalette`, `DataTable`, `Table.Body`, `TableToolbar.Summary`, `Timeline`, `Toast`, `Tree` and the options of `toast()` and `update()`.
- **`error` is now `hasLoadError`** on `Combobox`, `MultiSelect` and `CommandPalette`. It is not `hasError`, which the first two already have: that is an invalid field, and this is a list that could not be fetched.
- **The old names are gone, not kept as aliases.** TypeScript refuses them, and in development a component given one says the new name in the console, once.
- **Not renamed:** `loading` on `Image` and `Avatar` (the native attribute), `toast.promise({ loading, success, error })` and `labels.loading` (each names a text, not a state), and `loadingRows`, `loadingCount`, `loadingIds` and `loadingLabel`.

It is a breaking change, released as a minor version before 1.0, with the table of names in its changelog entry.

## Alternatives considered
- **Keep both names until 1.0.** No app breaks now, but every type, manifest entry and doc carries both, and an agent keeps finding the old one.
- **Rename the others to `loading`.** `Button` and every field would break instead, and the convention would have an exception.
- **`isError` or `hasError` for the list.** `hasError` is taken, with another meaning, on two of the three.

## Consequences
- An app that uses one of these props changes its name. The behaviour and the look are the same.
- In Figma the property is `isLoading` on `Toast`, `Combobox`, `MultiSelect`, `Timeline` and `Tree` from version 1.2.0. A `state` value stays `loading`, as on `Button`.

## Related
`packages/components/src/internal/renamedProps.ts`, `packages/components/src/renamedProps.test.tsx`, `guidelines/figma/component-map.json`. ADR-0144, ADR-0292.
