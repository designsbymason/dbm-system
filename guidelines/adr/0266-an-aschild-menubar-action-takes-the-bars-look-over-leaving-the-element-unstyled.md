# 0266 — An `asChild` `Menubar.Action` takes the bar's look, over leaving the element unstyled

**Status:** Accepted · **Date:** 2026-12-12

## Context
`Menubar.Action` with `asChild` put neither the trigger look nor its `icon` and `trailing` pieces on the element given. A plain link kept the browser's own colour, 1.5:1 on the dark themes (WCAG 1.4.3), and every caller had to style it by hand to match the bar.

## Decision
The slotted element gets the trigger class, with no underline, and the pieces are drawn inside it with Radix `Slottable`, as [ADR-0218](0218-an-aschild-component-draws-its-own-icons-spinner-and-caption-inside-the-slotted-element-with-radix-slottable-over-dropping-them-or-asking-the-consumer-to-put-them-in-the-child.md) has it elsewhere. An element given with nothing to add keeps its own content.

`Menubar.Trigger` with `asChild` stays unstyled, since it is usually given a styled component. Both now draw a `disabledReason` inside the element, where before `aria-describedby` named an element that did not exist.

## Alternatives considered
- **Styling the link in the story and snippet only.** Every caller's link would still need it, and `icon` would still be lost.
- **Giving `Menubar.Trigger` the look too.** It would add the bar's styles over the caller's styled button.

## Consequences
An element that already had its own styling now has the trigger class as well.

## Related
`component-reviews/Menubar.md`; `Menubar.Action`, `Menubar.Trigger`.
