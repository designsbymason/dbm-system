# 0278 — `AppShell` puts its sidebar column in a named region, over an `<aside>` or leaving it outside the landmarks

**Status:** Accepted · **Date:** 2026-12-25

## Context
[ADR-0107](./0107-sidebar-is-a-plain-box-with-a-landmark-per-nav-its-content-scrolls-natively-and-its-width-is-a-length-with-one-token-over-an-aside-a-scroll-area-or-a-size-scale.md) makes `Sidebar` a plain box whose only landmarks are its navigations. In an `AppShell` that leaves what sits around them, a workspace name in the header or an account name in the footer, outside every landmark, so a person who moves by landmark never meets it and axe reports `region` (audit finding 034).

## Decision
- `AppShell.Sidebar` is `role="region"`, named "Sidebar" by `labels.region`. `aria-label` or `aria-labelledby` replaces the name.
- While the sidebar is in its phone panel the column is empty, and takes neither the role nor the name.
- `Sidebar` on its own is unchanged: it does not know what page it is in.

## Alternatives considered
- **An `<aside>`, as the finding suggests.** Rejected for the reason ADR-0107 gives: `complementary` means content that supports the page's main content, and this column holds the page's primary navigation.
- **A region on `Sidebar` itself.** Rejected: a sidebar inside a card, a dialog or a page with its own landmarks would add one nobody asked for.
- **Leave it and document it.** Rejected: every app built on the shell would fail the same check.

## Consequences
- A screen reader lists one more landmark in an app that uses the shell, with the navigations inside it.
- A test that looks for the shell's regions by role finds this one too.

## Related
[ADR-0107](./0107-sidebar-is-a-plain-box-with-a-landmark-per-nav-its-content-scrolls-natively-and-its-width-is-a-length-with-one-token-over-an-aside-a-scroll-area-or-a-size-scale.md), [ADR-0179](./0179-templates-ship-as-composable-shells-in-the-components-package-with-story-only-example-pages-over-shipping-finished-pages-or-keeping-all-templates-storybook-only.md); `04-component-inventory.md` (Templates).
