# LabelsProvider

**Tier:** Atom · **Category:** Utility · **Finalized:** not yet

Built for audit finding 049 ([ADR-0285](../adr/0285-a-labels-provider-sets-every-components-words-once-over-exported-defaults-or-ready-made-translations.md)), approved 2026-12-25.

## Built
- `LabelsProvider` (context only, no element) with `labels` (`ComponentLabels`, an entry per component) and `formatNumber`; types and JSDoc.
- Every component with a `labels` or `formatNumber` prop reads it, and so do `ProgressBar`, `ProgressCircle` and the calendar inside the date fields. With no provider nothing changes.
- Stories in English (other words, not another language: `07` §7), snippets, Docs page, and the guide "Translate your app".

## Verified
- A source test finds each labels type and each `formatNumber`, and fails for one that does not read the provider.
- A page of a table with its toolbar and footer, two date fields, a search field, an alert and a dialog, translated from one object with no `labels` props: no English is left, at rest or with each panel open. Without the provider the same test finds the English.
- Own props win label by label, an `undefined` label does not count, an inner provider replaces the outer one, and the words are in the server's HTML.

## Not verified
- A screen reader reading a translated page.

## Not covered
`FileUpload`'s automatic names for file types (`acceptLabels`) and `Indicators`' dot names, which are props of another shape. The guide lists them.
