# 0255 — A pre-composed component with dozens of nested instances exposes none and says to select them, over exposing every child

**Status:** Accepted · **Date:** 2026-12-03

## Context
A component whose props reach its children is drawn pre-composed: each variant holds its child instances already set, and each child is exposed (`isExposedInstance`) so its label, icons and state can be set on an instance of the parent ([01-plan.md](../figma/01-plan.md) §6 item 14). Every exposed child becomes its own section of Figma's properties panel. With a handful of children that is a short list (Tabs' five tabs, TableOfContents' six entries). Calendar holds 42 days, two month buttons, two caption fields and two footer buttons: exposed, 47 sections buried the calendar's own properties.

## Decision
A pre-composed component exposes its nested instances only while there are a handful of them. **One with dozens exposes none.** Its spec frame's Properties table and its description say to select a child inside the instance (double-click, or Cmd/Ctrl-click), where Figma shows that child's own properties. Calendar is the first, at the maintainer's direction.

## Alternatives considered
- **Expose every child (the rule until now).** Rejected for a large set: the panel becomes a long list of identical sections.
- **Expose some children (the header buttons and fields) and not the days.** Rejected: it splits one way of editing into two, and the buttons are as easy to select as the days.
- **Replace the days with a slot.** Rejected: an edited slot stops following the parent's variants (ToggleGroup), and the days follow `mode` and `rounded`.

## Consequences
- Nothing is lost: a child that is not exposed is still edited by selecting it inside the instance, and its overrides are kept.
- The map records the children as an `exposed` property with a note that they are not exposed, so the props they set stay mapped.
- The other pre-composed sets keep their exposed children.

## Related
[01-plan.md](../figma/01-plan.md) §6 item 14, [02-component-rules.md](../figma/02-component-rules.md) §2, [Calendar.md](../figma/components/Calendar.md)
