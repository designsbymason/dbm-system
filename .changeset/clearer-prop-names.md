---
"@dbm-system/components": minor
---

**Breaking: `loading` is now `isLoading`, and `error` on a list is now `hasLoadError`.** Every component now uses the same word for the same thing. Only the names change: the behaviour and the look are the same.

| Where | Before | After |
|---|---|---|
| `Switch`, `Combobox`, `MultiSelect`, `CommandPalette`, `DataTable`, `Table.Body`, `TableToolbar.Summary`, `Timeline`, `Toast`, `Tree` | `loading` | `isLoading` |
| `toast({ ... })` and `update(id, { ... })` | `loading: true` | `isLoading: true` |
| `Combobox`, `MultiSelect`, `CommandPalette` | `error` | `hasLoadError` |

**To upgrade:** run your type check and rename what it reports. In a JavaScript app, look in the browser console: in development each component given an old name says the new one.

**Leave these as they are:** `loading` on `Image` and `Avatar`, `toast.promise({ loading, success, error })`, `labels.loading` and `labels.error`, and `loadingRows`, `loadingCount`, `loadingIds` and `loadingLabel`. `hasError` still marks a field as invalid.
