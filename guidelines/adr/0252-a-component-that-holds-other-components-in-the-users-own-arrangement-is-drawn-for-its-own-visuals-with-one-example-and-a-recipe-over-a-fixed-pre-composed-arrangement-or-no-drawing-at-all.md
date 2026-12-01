# 0252 — A component that holds other components in the user's own arrangement is drawn for its own visuals, with one example and a recipe, over a fixed pre-composed arrangement or no drawing at all

**Status:** Accepted · **Date:** 2026-11-30

## Context
`Toolbar` was drawn as 24 variants, each a bar already holding three icon buttons, a toggle group and a button, every item exposed ([01-plan.md](../figma/01-plan.md) §6 item 14). That rule fits a component with a fixed anatomy (`ButtonGroup`, `ToggleGroup`, `Card`, `Dialog`): the parts are the same for every user, so the pre-composed variants are what a designer uses. A toolbar is different. Its children are chosen by the user, so most designers will build another arrangement, and the example repeats what its parts already draw and changes whenever they do. What the toolbar owns is smaller: the separator, the gap and padding per size, the surface, how its look, size and disabled reach its items, and how it behaves when it is too narrow. Many remaining molecules and organisms are of this kind (`Menubar`, `NavigationMenu`, `Navbar`, `Sidebar`, `EditorTabs`, `TableToolbar`, `Form`, `DataTable`, `Tree`, `Timeline`).

## Decision
A component is an **open container** when its code takes any of several parts as children and the user decides which and in what order (the manifest lists the parts, and `children` is not a fixed set). It is not one when its anatomy is fixed (`Card`'s header, body and footer slots, an `Alert`, a `Tabs` list), however many parts it has. For an open container, in this order:

1. **No visuals of its own beyond the arrangement:** it is not drawn and is a recipe from drawn parts ([ADR-0250](./0250-five-molecules-are-not-drawn-and-are-recipes-built-from-drawn-parts-or-a-plain-frame-over-drawing-them-as-components.md)).
2. **Visuals of its own** (a surface, separators, a rail, a header, spacing that steps with a size): it is drawn for those only. The variant properties are the container's own (its size, orientation, surface, collapsed or expanded) and the content is **one canonical example**, the smallest that shows each part once, pre-composed and exposed when the container hands props to its items ([01-plan.md](../figma/01-plan.md) §6 item 14). The content is never multiplied into variants, so a second example, or an item that only differs in its label or icon, is not drawn.
3. **Its own parts are drawn as small public parts** so that a custom arrangement reuses them instead of redrawing them: a `Toolbar` separator, a navigation section heading. A part that is only an example's detail stays inside the example.
4. **The spec frame gets an "Open container" block** ([02-component-rules.md](../figma/02-component-rules.md) §4): what the container sets on its items, what the example is, how to build another arrangement, and the code's parts each mapped to a drawn set or a recipe.

A fixed-anatomy component is drawn in full as before.

## Alternatives considered
- **Draw every container pre-composed and in full (the Toolbar build).** Rejected for open containers: it costs variants and maintenance for an arrangement few designers keep, and the example is not what they need.
- **A slot for the content.** Rejected as the only answer: a slot stops following the container's size, look and disabled once an item is edited (found on `ToggleGroup`), so the example stays pre-composed; a slot is for content the container does not style.
- **A recipe for every open container.** Rejected: a container with a surface, separators or a rail has visuals nothing else draws, and an agent needs its mapping.
- **A property for the number and kind of items.** Rejected: the code has none, and the matrix grows with every kind.

## Consequences
- Fewer variants and less to maintain for the next open containers; each plan (`/plan-figma-component`) applies the test and says which of the three treatments the component gets, with the manifest's parts.
- `Toolbar` stays as drawn, with follow-ups to bring it into line: a separator part, the "Open container" block and recipes for `Toolbar.Item`, `Toolbar.Group` and `Toolbar.Spacer`.
- The Components page's not-drawn table gains the open containers that are recipes only, and the count of 91 drawable components changes only if one is moved to it, which the plan for that component would record.

## Related
[02-component-rules.md](../figma/02-component-rules.md) §1, §4 and §5, [01-plan.md](../figma/01-plan.md) §6 item 14, [ADR-0250](./0250-five-molecules-are-not-drawn-and-are-recipes-built-from-drawn-parts-or-a-plain-frame-over-drawing-them-as-components.md), [ADR-0251](./0251-icon-is-one-component-over-a-single-glyph-set-with-the-glyph-and-weight-on-a-hidden-set-and-the-size-and-tone-on-the-wrapper-over-a-component-set-for-every-glyph.md), [components/Toolbar.md](../figma/components/Toolbar.md).
