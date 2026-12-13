# 0268 — `NavigationMenu` measures its own room with `presentation="auto"`, over wrapping the row or switching by screen width alone

**Status:** Accepted · **Date:** 2026-12-12

## Context
A horizontal `NavigationMenu` with more items than room pushes its page sideways (WCAG 1.4.10). A width map (`{ base: "stacked", md: "mega" }`) switches by screen width, which knows neither how many items there are nor how narrow the menu's own column is.

## Decision
`presentation="auto"` draws the row while it fits the menu's own width and the stacked form when it does not. It is opt-in; the default stays `mega`.

- The menu takes the width its parent gives it. The row is measured before paint; the width it needed is kept while stacked, and a change of the items or `size` measures again.
- While stacked, an unseen row of empty boxes as wide as the items keeps a parent sized to fit the menu from shrinking to the stacked list and never giving the room back. While a row, the list may wrap, so such a parent can shrink at all; a server's render wraps rather than overflows.
- It applies to a horizontal menu only, and not among a `Navbar`'s links, which fold into the bar's own menu.

## Alternatives considered
- **Wrapping the row.** Tried: with a mouse, the way from a trigger on an upper line to its panel crosses other triggers, so the panel closed or another opened, and the indicator pointed at the wrong item.
- **Scrolling the row.** A scroll box clips the panels below it, and items are out of sight.
- **A width map only.** It stays, but depends on the reader choosing a breakpoint.
- **Making `auto` the default.** It would change existing menus, `TableOfContents`' scrolling row among them. It can be reconsidered once used.

## Consequences
A server renders the row, so a narrow screen changes form on hydration. A stacked menu in a header takes height; `Navbar` with its menu button remains the choice for a site header.

## Related
`component-reviews/NavigationMenu.md`; [ADR-0159](0159-navigationmenu-wraps-radix-navigation-menu-pinned-at-1-2-22-on-the-shared-layer-stack-as-a-disclosure-navigation-with-one-shared-panel-area-over-a-hand-rolled-menu-role-menu-or-a-panel-under-each-item-only.md), [ADR-0160](0160-navigationmenu-is-drawn-stacked-in-the-navbars-menu-panel-and-follows-the-bar-through-a-small-internal-context-over-writing-two-lists-its-own-drawer-or-reading-navbars-private-context.md).
