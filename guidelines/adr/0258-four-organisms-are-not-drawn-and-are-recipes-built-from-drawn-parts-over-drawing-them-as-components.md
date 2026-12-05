# 0258 — Four organisms are not drawn and are recipes built from drawn parts, over drawing them as components

**Status:** Accepted · **Date:** 2026-12-05

## Context
Before the organisms (Phase 7) were ordered, the 27 were checked against the not-drawn rule ([02-component-rules.md](../figma/02-component-rules.md) §1, [ADR-0250](./0250-five-molecules-are-not-drawn-and-are-recipes-built-from-drawn-parts-or-a-plain-frame-over-drawing-them-as-components.md)) and the open-container rule ([ADR-0252](./0252-a-component-that-holds-other-components-in-the-users-own-arrangement-is-drawn-for-its-own-visuals-with-one-example-and-a-recipe-over-a-fixed-pre-composed-arrangement-or-no-drawing-at-all.md)), reading each one's manifest, its own stylesheet and the stylesheets it borrows. Four have almost nothing of their own to see.
- `ContextMenu` has 13 lines of CSS and draws its panel with the internal menu stylesheet `Menu` uses: open, it is `Menu`'s panel, opened at the pointer with no visible trigger.
- `ConfirmDialog` has no stylesheet. It is an `AlertDialog` whose header, body and footer are filled from props: the tone's icon and the title, the description, an optional field to type a confirmation into (`requireText`), an optional "Don't ask me again" checkbox (`dontAskAgain`), and the cancel and confirm buttons.
- `DateRangePicker` has 15 lines of CSS: two `DatePicker` ends in a wrapping row with a dash between them, then a clear and a calendar `IconButton`; its open panel uses `DatePicker`'s and `Calendar`'s classes. It is the case of `TimeRangePicker` in ADR-0250.
- `Form` has no surface: a column with a gap from the spacing scale, an actions row, a "required" legend, and an error summary and form error that are danger `Alert`s.

## Decision
These four are not drawn. Each joins the Components page's table of what is not drawn, as "Composition", with a recipe:
- `ContextMenu`: a `Menu` instance in its open state with no trigger, placed where the pointer was pressed; on a phone, `Menu`'s sheet presentation.
- `ConfirmDialog`: an `AlertDialog` instance at size `sm` (the default) with its slots filled: the tone's icon and the title in the header, the description in the body, a `FormField` with an `Input` for `requireText` and a `Checkbox` for `dontAskAgain` below it, and a `secondary` cancel `Button` and a confirm `Button` (`primary`, or `destructive` for the danger tone) in the footer; while it is working, an `xs` `Spinner` sits before the confirm button's label.
- `DateRangePicker`: two `DatePicker` instances with their own picker buttons hidden, in a horizontal auto layout that wraps with the gap `space/2`, a dash text in `text/tertiary` between them, then a ghost clear `IconButton` and a ghost `IconButton` with the `CalendarBlank` glyph; open, `DatePicker`'s panel holding a `Calendar` in range mode, one month on a phone and two from the `sm` breakpoint.
- `Form`: a vertical auto layout of `FormField` and `FieldGroup` instances with the gap `space/4` (the default), a danger `Alert` at the top for the summary or the form error, and an actions row of `Button` instances (gap `space/3`, aligned start, end or spread, each filling the row below the `sm` breakpoint); the "required" legend is `Body/Regular/sm` in `text/secondary`, aligned to the end, with the mark in `text/danger`.

A recipe that names a component not drawn yet (`Menu`, `AlertDialog`, `DatePicker`) becomes usable when that component is drawn, as `TimeRangePicker`'s waited for `TimePicker`.

## Alternatives considered
- **Draw each as a component.** Rejected: each set would repeat what its parts draw (`Menu`'s panel, `AlertDialog`'s sections, two `DatePicker`s, a column of fields) and need a change whenever they change.
- **Draw `ConfirmDialog` and make `AlertDialog` the recipe**, because a confirmation's props (`tone`, `title`, `description`) are what a designer reaches for most. Rejected: `AlertDialog` owns the styles (its own stylesheet over `Dialog`'s, the tone's icon, its sizes) and `ConfirmDialog` has none, so drawing `ConfirmDialog` would draw `AlertDialog`'s visuals under another name and leave the compound form undrawn.
- **Draw `Form` as an open container** (ADR-0252 names it as one). Rejected: an open container is drawn only for visuals of its own, and every visual `Form` adds is a drawn component (`Alert`, `Button`, `FormField`) or a gap.

## Consequences
- The drawable count is 87 of the 120 components (29 atoms, 35 molecules, 23 organisms), and Phase 7 builds 23 organisms.
- There is no Code Connect mapping for these four; an agent building them uses the recipe and the mappings of their parts.
- `AlertDialog`, `Menu` and `DatePicker` stay drawn, and each one's spec frame names the recipe that builds on it.
- Of the open containers ADR-0252 listed, `Form` becomes a recipe; `Menubar`, `NavigationMenu`, `Navbar`, `Sidebar`, `Timeline` and `DataTable` stay open containers, and `Menu` is treated as one (its items are the user's choice); `Tree` and `EditorTabs` take their items as data, not as parts, so they are drawn in full.

## Related
[02-component-rules.md](../figma/02-component-rules.md) §1, [01-plan.md](../figma/01-plan.md) §8, [05-deviations.md](../figma/05-deviations.md), [ADR-0250](./0250-five-molecules-are-not-drawn-and-are-recipes-built-from-drawn-parts-or-a-plain-frame-over-drawing-them-as-components.md), [ADR-0252](./0252-a-component-that-holds-other-components-in-the-users-own-arrangement-is-drawn-for-its-own-visuals-with-one-example-and-a-recipe-over-a-fixed-pre-composed-arrangement-or-no-drawing-at-all.md), `scripts/figma-sync.mjs` (the not-drawn table).
