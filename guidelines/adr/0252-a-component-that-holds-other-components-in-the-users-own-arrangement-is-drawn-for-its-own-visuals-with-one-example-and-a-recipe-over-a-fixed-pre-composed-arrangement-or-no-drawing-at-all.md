# 0252 — A component that holds other components in the user's own arrangement is drawn for its own visuals, with one example and a recipe, over a fixed pre-composed arrangement or no drawing at all

**Status:** Accepted · **Date:** 2026-11-30 (revised the same day, before it was pushed, from a pre-composed example to slots and starter examples)

## Context
`Toolbar` was first drawn as 24 variants, each a bar already holding three icon buttons, a toggle group and a button, every item exposed ([01-plan.md](../figma/01-plan.md) §6 item 14). That rule fits a component with a fixed anatomy (`ButtonGroup`, `ToggleGroup`, `Card`, `Dialog`): the parts are the same for every user, so the pre-composed variants are what a designer uses. A toolbar is different. Its children are chosen by the user, so most designers build another arrangement, and the example repeats what its parts already draw and changes whenever they do. What the toolbar owns is smaller: a direction, a gap, the divider between groups, and (in code) how its look, size and disabled reach its items. Many remaining molecules and organisms are of this kind (`Menubar`, `NavigationMenu`, `Navbar`, `Sidebar`, `EditorTabs`, `TableToolbar`, `Form`, `DataTable`, `Tree`, `Timeline`).

## Decision
A component is an **open container** when its code takes any of several parts as children and the user decides which and in what order (the manifest lists the parts, and `children` is not a fixed set). It is not one when its anatomy is fixed (`Card`'s header, body and footer slots, an `Alert`, a `Tabs` list), however many parts it has. For an open container, in this order:

1. **No visuals of its own beyond the arrangement:** it is not drawn and is a recipe from drawn parts ([ADR-0250](./0250-five-molecules-are-not-drawn-and-are-recipes-built-from-drawn-parts-or-a-plain-frame-over-drawing-them-as-components.md)).
2. **Visuals of its own** (separators, a rail, a header, a surface, spacing that steps with a size): it is drawn for those only, with **slots for the content**. The variant properties are the container's own structure (its orientation, a count of sections, collapsed or expanded) and each section is a slot that offers the usual parts as preferred values; the content is never multiplied into variants. A container that has a surface or sizes of its own may draw them, or leave them as recipes at the maintainer's direction. The default content is one example, and the spec frame has a few **starter examples** to copy.
3. **Its own parts are drawn as small public parts** so that a custom arrangement reuses them instead of redrawing them: a `Toolbar` separator, a navigation section heading. A part that is only an example's detail stays inside the example.
4. **The spec frame gets an "Open container" block** ([02-component-rules.md](../figma/02-component-rules.md) §5): what the container controls (in Figma, only its direction, its gap and its dividers) and what its items keep, what the examples are, how to build another arrangement, and the code's parts each mapped to a drawn set or a recipe. What the code's container hands its items (a `variant`, a `size`, `disabled`) is a recipe saying what to set on each item.

A fixed-anatomy component is drawn in full as before, and a container that hands props to a **fixed** set of items (`ButtonGroup`, `ToggleGroup`) stays pre-composed ([01-plan.md](../figma/01-plan.md) §6 item 14).

## Alternatives considered
- **Draw every container pre-composed and in full (the first Toolbar build).** Rejected for open containers: it costs variants and maintenance for an arrangement few designers keep, and the example is not what they need.
- **Pre-composed content as the only example, with the bar's props reaching the items.** Rejected: it is the first build; a slot cannot follow the container's properties, but a user who chooses the items sets their own look and size, and a recipe says how.
- **A recipe for every open container.** Rejected: a container with separators, a rail or a header has visuals nothing else draws, and an agent needs its mapping to `children`.
- **A variant per arrangement or per item kind.** Rejected: the code has no such property, and the matrix grows with every kind.

## Consequences
- Fewer variants and less to maintain for the next open containers; each plan (`/plan-figma-component`) applies the test and says which treatment the component gets, with the manifest's parts.
- `Toolbar` is drawn as 6 variants (orientation and one to three sections, ghost and `md`), with slots, a `Toolbar/Separator` part, an "Open container" block and four starter examples; its first build of 24 variants was replaced the same day.
- A property that has no code equivalent (`sections`) is allowed where the code groups children (a `Toolbar.Group` and a `Toolbar.Separator`), as `items` is on `ToggleGroup`, and the map says so.
- The Components page's not-drawn table gains the open containers that are recipes only, and the count of 91 drawable components changes only if one is moved to it, which the plan for that component would record.

## Related
[02-component-rules.md](../figma/02-component-rules.md) §1, §4 and §5, [01-plan.md](../figma/01-plan.md) §6 item 14, [ADR-0250](./0250-five-molecules-are-not-drawn-and-are-recipes-built-from-drawn-parts-or-a-plain-frame-over-drawing-them-as-components.md), [ADR-0251](./0251-icon-is-one-component-over-a-single-glyph-set-with-the-glyph-and-weight-on-a-hidden-set-and-the-size-and-tone-on-the-wrapper-over-a-component-set-for-every-glyph.md), [components/Toolbar.md](../figma/components/Toolbar.md).
