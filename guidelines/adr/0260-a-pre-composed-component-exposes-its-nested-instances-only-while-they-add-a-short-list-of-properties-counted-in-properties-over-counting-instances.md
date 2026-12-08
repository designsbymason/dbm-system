# 0260 — A pre-composed component exposes its nested instances only while they add a short list of properties, counted in properties, over counting instances

**Status:** Accepted · **Date:** 2026-12-07 · Narrows [ADR-0255](./0255-a-pre-composed-component-with-dozens-of-nested-instances-exposes-none-and-says-to-select-them-over-exposing-every-child.md)

## Context
ADR-0255 exposes a pre-composed component's children only while there are "a handful", and names Tabs' five tabs as the short case. It counts instances. What fills the properties panel is the properties each exposed instance adds: Figma lists all of an instance's properties and cannot show some of them. Tabs' five tabs each carry about ten properties (label, state, selected, the icon, the close action, and in EditorTabs the unsaved dot and status), so five tabs are 50 or more rows above the parent's own properties. Adding the four tab booleans that EditorTabs needs to the shared `.Tabs.Trigger` made Tabs' panel longer with properties it does not use.

## Decision
A pre-composed component exposes a nested instance only while all its exposed instances together add about fifteen properties or fewer. Above that it exposes none, and its spec frame and description say to select a child inside the instance (double-click, or Cmd/Ctrl-click). The count is of properties, not instances. Tabs and EditorTabs expose none of their five tabs; each tab's Icon and Status stay exposed on the tab, so the glyph is chosen where the tab's own properties are.

## Alternatives considered
- **Keep the tabs exposed.** Rejected: a long panel in both, and irrelevant properties in Tabs.
- **Expose only the first tab.** Rejected: it splits one way of editing into two (ADR-0255 rejected the same).
- **Two trigger sets, one for each component.** Rejected: it was the earlier design, and it kept two tabs to maintain.

## Consequences
- Nothing is lost: a tab is edited by selecting it inside the instance, and its overrides are kept.
- The map keeps the `exposed` property with a note that the tabs are not exposed, so the props they set stay mapped.
- ButtonGroup, ToggleGroup, Breadcrumb and the other sets with a few small children keep exposing them.

## Related
[01-plan.md](../figma/01-plan.md) §6 item 14, [02-component-rules.md](../figma/02-component-rules.md) §2, [Tabs.md](../figma/components/Tabs.md), [EditorTabs.md](../figma/components/EditorTabs.md)
