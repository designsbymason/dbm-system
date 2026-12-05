# 0256 — Medium, semibold and underlined body text are shared Body roles in Figma, over a text style per component

**Status:** Accepted · **Date:** 2026-12-05

## Context
The Figma library added a text style whenever a component's text matched no general role, and named it after the component: `Components/FieldLabel`, `Components/AlertTitle`, `Components/BreadcrumbPage`, `Components/Link` and nine more. Twelve of those folders hold the same three looks: Nunito at the normal line height (the Body line height) in medium weight, in semibold, or regular with an underline. A designer reaching for semibold body text had to know which component's style to borrow, and a new component needing it added another folder of identical values (128 text styles). Renaming every style after its token values was tried and reverted on the same day, because the names were hard for designers to follow.

## Decision
The three looks are general roles in the `Body` folder, in the same sizes, and the regular text moves into it as `Body/Regular` (the maintainer's grouping), so the panel shows one Body folder with four groups:
- **`Body/Regular`** (xs to lg): running text.
- **`Body/Medium`** (xs to lg): a field label, a stat's trend number, a description list term.
- **`Body/Strong`** (xs to lg, semibold): an alert title, a breadcrumb's current page, a field group legend, a table header cell, a table toolbar's selection count, a selected list item, a hover card's name, a table of contents title.
- **`Body/Link`** (sm to lg, underlined): a link.

The component styles they replace were merged into them (every layer repointed, the old styles deleted; no value changed), leaving 108 text styles. A style that matches no general role still lives under `Components/<Name>`, at the maintainer's choice; the control text that was still component styles became its own role the same day ([ADR-0257](./0257-control-text-is-a-general-role-in-four-groups-in-figma-over-a-text-style-per-control.md)).

## Alternatives considered
- **Keep a style per component and only group the folders.** Rejected: it keeps 12 folders of identical values, and a designer still picks among them by component name.
- **Name styles after their token values** (family, line height, weight). Tried and reverted: accurate, but hard for a designer to read.
- **Separate top-level roles named `Body Medium`, `Body Strong` and `Body Link` next to `Body`.** Built first, then regrouped by the maintainer into one Body folder, which keeps the four looks of body text together in the panel.
- **Fold the medium and semibold looks into `Label`.** Rejected: Label is semibold at the snug line height, which these texts do not use in the code.

## Consequences
- A component whose text is body text in medium, semibold or underlined uses these roles; a new component style needs a look no role covers.
- The roles are general, so they are shown on the Foundations type scale (35 general text styles).
- The components' own records keep the history: each one that used a merged style notes the change.

## Related
[01-plan.md](../figma/01-plan.md) §5, [04-naming-and-structure.md](../figma/04-naming-and-structure.md), `scripts/figma-sync.mjs` (the roles), the component files of Alert, Breadcrumb, DescriptionList, FieldGroup, FieldLabel, HoverCard, Link, ListItem, Stat, Table, TableOfContents and TableToolbar
