# 0285 — A `LabelsProvider` sets every component's words once, over exported defaults or ready-made translations

**Status:** Accepted · **Date:** 2026-12-25

## Context
[ADR-0021](./0021-labels-object-and-optional-formatnumber-over-an-implicit-intl-default.md) gave each component a `labels` prop and `formatNumber`. More than 60 sets of labels later, translating an app meant passing them at every use, and a missed one is a name that only a screen reader user hears in English (audit finding 049).

## Decision
- `LabelsProvider` takes `labels`, an object with an entry per component, and `formatNumber`. It draws no element.
- An entry is named after its labels type without "Labels": `Dialog` holds `DialogLabels`, `DataTablePagination` holds `DataTablePaginationLabels`. `ComponentLabels` is the exported type of the object.
- Order, label by label: the component's own prop, the provider's, English. An `undefined` one does not count.
- The nearest provider replaces the ones around it, as `DirectionProvider` does, so `<LabelsProvider>` alone keeps part of a page in English.
- Every component reads it through `useProvidedLabels` and `useFormatNumber` in `internal/`. `LabelsProvider.coverage.test.ts` fails for a labels type or a `formatNumber` that does not.
- ADR-0021 stands: nothing is localized unless the app says so.

## Alternatives considered
- **Export each component's English defaults.** Rejected: the app still passes them at every use, and each default becomes public API.
- **Ship translations.** Rejected: someone has to write and check each language and update it with every new label, and there is nobody to do it.
- **Merge nested providers.** Rejected: an English part of a translated page would have to spell out every label. An app that wants to merge spreads the outer object.
- **A `locale` prop.** Rejected for the reasons in ADR-0021.

## Consequences
- A new component with words adds an entry to `ComponentLabels`, and the test says so when it is forgotten.
- Labels hold functions, so in the Next.js App Router the object is created in a client file.
- `ProgressBar`, `ProgressCircle` and `Stat.Trend` write their default percent or sign with the provider's `formatNumber`. Their own formatter replaces the whole text, as before.
- `FileUpload`'s automatic names for file types (`acceptLabels`) and `Indicators`' dot names are props of another shape and are not covered. Neither is the one prop of `CloseButton`, `BackToTop`, `Tag` and `Table.Body` when they are used on their own; the coverage test lists them and fails for any other English default outside a labels object.

## Related
[ADR-0021](./0021-labels-object-and-optional-formatnumber-over-an-implicit-intl-default.md), [ADR-0177](./0177-an-optional-direction-provider-sets-the-text-direction-for-a-subtree-over-reading-the-page-direction-automatically.md), `05-component-api-conventions.md` §3.
