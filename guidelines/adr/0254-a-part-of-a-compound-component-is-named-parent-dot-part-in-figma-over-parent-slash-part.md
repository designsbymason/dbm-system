# 0254 — A part of a compound component is named `Parent.Part` in Figma, over `Parent/Part`

**Status:** Accepted · **Date:** 2026-12-02

## Context
A part of a compound component was its own Figma component named `Parent/Part` ([01-plan.md](../figma/01-plan.md) §4): `Toolbar/Separator`, `Accordion/Item`, `DescriptionList/Item`, the four `TableToolbar` parts, `Table/Row` and `Table/Cell`, and six hidden parts with a leading period (`.ToggleGroup/Item`, `.Slider/Thumb`, `.Select/Option`, `.RatingInput/Star`, `.PinInput/Cell`, `.NumberInput/Stepper`). Figma reads a slash in a component's name as a folder, so in a published library's assets panel `TableToolbar/ActiveFilters` shows as a folder named `TableToolbar` holding `ActiveFilters`. The maintainer, looking at the published panel, found that a part listed on its own there does not read as belonging to its parent, and that the parts sat apart from the other components.

## Decision
A part is named **`Parent.Part`**, the name it has in code (`TableToolbar.ActiveFilters`, `Accordion.Item`). A hidden part keeps its leading period (`.Select.Option`). Its Code Connect name is the same string, so the component, the code and the mapping use one name.

The sixteen sets were renamed in place on 2026-12-02. In the file, the spec frames' texts, the set descriptions, the layer names of their instances and the "Matrix labels" frames were updated to match.

## Alternatives considered
- **Keep `Parent/Part` (the rule until now).** Rejected at the maintainer's direction: the slash's folder hides which component a part belongs to in the assets panel.
- **`ParentPart` with no separator** (`TableToolbarActiveFilters`). Rejected: it is not the code's name, and a long name is harder to read.
- **Put each parent and its parts in a folder (`TableToolbar/TableToolbar`, `TableToolbar/ActiveFilters`).** Rejected: it renames every component that has parts, and the parent would be listed under its own name twice.

## Consequences
- Node ids, published keys, nested instances, slot preferred values and Code Connect mappings are unchanged by the rename. This was checked on `Toolbar.Separator` first, then on the TableToolbar, Table, DescriptionList and Accordion parts.
- A published part's name changes in a consuming file once the library update is accepted. The instances there keep working.
- Storybook titles keep their own path form (`Components/Table/Row`); that is the sidebar's tree, not a Figma name.
- [ADR-0252](./0252-a-component-that-holds-other-components-in-the-users-own-arrangement-is-drawn-for-its-own-visuals-with-one-example-and-a-recipe-over-a-fixed-pre-composed-arrangement-or-no-drawing-at-all.md) and [ADR-0253](./0253-a-property-drawn-at-one-value-is-not-a-figma-property-and-stays-in-the-map-as-fixed-over-a-one-value-variant-property.md) name parts in the old form, as they were when written.

## Related
[01-plan.md](../figma/01-plan.md) §4, [02-component-rules.md](../figma/02-component-rules.md) §4, [07-community-and-code-connect.md](../figma/07-community-and-code-connect.md)
