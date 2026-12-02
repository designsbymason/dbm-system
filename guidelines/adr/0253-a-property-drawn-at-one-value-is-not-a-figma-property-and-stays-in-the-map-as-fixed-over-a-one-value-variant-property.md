# 0253 — A property drawn at one value is not a Figma property and stays in the map as `fixed`, over a one-value variant property

**Status:** Accepted · **Date:** 2026-12-02

## Context
The coverage rule ([ADR-0242](./0242-a-component-set-draws-a-core-of-values-with-every-state-at-every-drawn-size-and-documents-the-rest-over-drawing-every-combination-of-every-value.md)) lets a component's plan narrow a property to one drawn value and leave the rest as recipes. Ten drawn components had come out that way: `tone` on Button, IconButton, CloseButton, ButtonGroup and Breadcrumb, `variant` on EmptyState and Pagination, and `size` on Card, Accordion and DescriptionList (and on `Accordion/Item` and `DescriptionList/Item`). Each kept a variant property with that one value, so the instance panel showed a choice with nothing to choose, and every variant name carried it (`tone=brand, …`). The property was kept because the map's `undrawn` values hang off it, so `pnpm check-figma-map` can confirm that the drawn and undrawn values add up to every value the code's type allows.

## Decision
A property drawn at only one value is **not a Figma property**. Its value is taken out of every variant name, so the set no longer has it, and the spec frame's Properties row says `<value> only (not a Figma property)`, with the other values in its "In code, not drawn" section as before.

In [component-map.json](../figma/component-map.json) it stays, as `kind: "fixed"`: the same shape as a variant property (`default`, the one drawn value under `values`, and `undrawn` with a recipe for each other value), so the checker runs the same coverage and default checks and fails a fixed property with more than one drawn value. The map's `note` says it is not a Figma property.

## Alternatives considered
- **Keep a one-value variant property (the rule until now).** Rejected at the maintainer's direction: it adds a property with no choice to every instance and a fixed part to every variant name, for what the map can carry on its own.
- **Drop it and list the prop as not modelled.** Rejected: the recipes for the undrawn values would live only in the spec frame, and the checker would no longer notice a value the code adds.
- **Draw a second value so the property has a choice.** Rejected: it is the narrowing each plan chose against, and it adds variants for a recipe.

## Consequences
- The twelve sets were renamed in place on 2026-12-02; node ids, nested instances, interactions and Code Connect are unchanged (tried on a clone of CloseButton first). Their variant counts are unchanged.
- A future plan that narrows a property to one value does not make it a Figma property; the map writes it as `fixed`.
- An instance no longer says which tone, look or size it is drawn at; the set's description, the spec frame and the map do.

## Related
[02-component-rules.md](../figma/02-component-rules.md) §2 and §3, [ADR-0242](./0242-a-component-set-draws-a-core-of-values-with-every-state-at-every-drawn-size-and-documents-the-rest-over-drawing-every-combination-of-every-value.md), [ADR-0240](./0240-a-machine-readable-map-from-each-drawn-figma-component-to-the-code-is-checked-against-the-manifest-over-the-spec-frame-alone-or-waiting-for-code-connect.md)
