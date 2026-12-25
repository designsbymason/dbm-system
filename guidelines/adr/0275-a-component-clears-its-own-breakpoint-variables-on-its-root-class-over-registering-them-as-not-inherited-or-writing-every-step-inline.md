# 0275 — A component clears its own breakpoint variables on its root class, over registering them as not inherited or writing every step inline

**Status:** Accepted · **Date:** 2026-12-25

## Context
A responsive prop that is drawn by CSS becomes one custom property per breakpoint, written inline by `responsiveStyle()` (`--stack-gap-base`, `--stack-gap-md`), and the stylesheet reads the largest step that is set, falling back to the smaller ones. Custom properties are inherited, and the component writes only the steps its prop names. So a component took every step it had not set from the nearest one of its kind around it (audit finding 058): inside `<Stack direction={{ base: "column", md: "row" }}>`, a `<Stack direction="column">` was a row from `md` up. An optional prop left unset writes nothing at all, so there even plain outer values came through at every width: a `GridItem` inside `<GridItem colSpan={3}>` spanned three columns.

Nine components share the mechanism: `Stack`, `Grid`, `GridItem`, `List`, `Container`, `Bleed`, `DescriptionList`, `Divider` and `Avatar`.

## Decision
- The class that reads breakpoint variables sets all seven steps of each, `base` included, to `initial` in its own base rule. `initial` makes a custom property count as not set, so the fallbacks apply. The component's own values are inline styles, which win over a class.
- `responsiveVariables.test.ts` reads every component stylesheet and fails when a step that is read is not cleared. `ResponsiveNesting.checks.stories.tsx` compares each component alone and nested in a real browser.

## Alternatives considered
- **Register each variable with `@property` and `inherits: false`.** It gave the same result in Chromium, Firefox and WebKit. Rejected: a registration belongs to the whole document and is ignored in a stylesheet inside a shadow root, it sits apart from the rule that needs it, and it is a little larger (0.8 KB against 0.7 KB gzipped).
- **Have `responsiveStyle()` write all seven steps inline, unset ones included.** Rejected: it puts up to 42 declarations on every `Grid` in the page and in server-rendered HTML, to say something the stylesheet can say once.
- **Clear only `sm` and up**, as the audit suggested. Rejected: it leaves the `base` step inherited, which is the `GridItem` case above and a responsive map with no `base`.
- **Name the variables per instance.** Rejected: a stylesheet can't read a name it doesn't know.

## Consequences
- A responsive value affects only the component it is set on, whatever is nested in it.
- A layout that relied on the inherited value changes: the inner component now needs the prop itself.
- A breakpoint variable can't be set on an ancestor to reach the components inside. None was documented as something to set.
- A new responsive prop adds seven lines to the stylesheet.

## Related
`05-component-api-conventions.md` §6; `component-reviews/Stack.md`, `Grid.md`, `GridItem.md`, `List.md`, `Container.md`, `Bleed.md`, `DescriptionList.md`, `Divider.md`, `Avatar.md`.
