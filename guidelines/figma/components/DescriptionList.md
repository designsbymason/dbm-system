# DescriptionList in Figma

**What is drawn.** Two sets on the Data Display page. `DescriptionList` is 2 variants, `bordered` and `ghost`, at size `md`: the container draws only its outer edge, and holds an `items` slot filled with `DescriptionList.Item` instances (three by default, no line above the first). `DescriptionList.Item` is 2 variants, `horizontal` and `vertical`, at size `md`: a line at the top shown by `showDivider`, the `term` text and a `details` slot. The first component of batch E.

## Decisions

- **A container with an items slot,** as Accordion is ([ADR-0252](../../adr/0252-a-component-that-holds-other-components-in-the-users-own-arrangement-is-drawn-for-its-own-visuals-with-one-example-and-a-recipe-over-a-fixed-pre-composed-arrangement-or-no-drawing-at-all.md)). The items share one anatomy and the user decides how many there are, so the list draws only its outer edge, and the items go in one `items` slot whose preferred value is `DescriptionList.Item`.
- **`DescriptionList.Item` is public, without a leading dot,** because designers place it in the slot themselves; it is named `Parent.Part`, as `Accordion.Item` and `Toolbar.Separator` are.
- **Size `md` only,** as Accordion is narrowed. `size` is not a Figma property on either set ([ADR-0253](../../adr/0253-a-property-drawn-at-one-value-is-not-a-figma-property-and-stays-in-the-map-as-fixed-over-a-one-value-variant-property.md)); the map keeps it as `fixed` at `md`, so it still checks `xs`, `sm`, `lg` and `xl` as undrawn; each is a recipe set on every item (the row's padding and the text size), because the list only hands its size down.
- **`orientation` is on the item.** In code it is a list prop that every item reads, and it changes only the item: the term beside its details, or above them. Drawing it on the item keeps the list's set to its own look.
- **The line above every item but the first is a `showDivider` boolean on the item,** on by default; the default content turns it off on the first item, and the recipe for more than one column turns it off on every item, as the code does. It is a 1 px rectangle filled with `border/default` at the top of the item, because a boolean can only show or hide a layer.
- **Aligned details.** In code the default `alignedDetails` puts every term and details in one shared grid, so every term takes the widest term's width (at most 40% of the row or 128 px, whichever is more). Items in a slot cannot share a width, so each term is 140 px wide and the recipe says to give every item the same width; turning `alignedDetails` off is a term that hugs its text.
- **The horizontal item wraps.** The row is a wrapping auto layout with a `space/4` gap between the term and the details and `space/1` between lines, and the details slot has a minimum width of 160 px, so a narrow item drops its details under the term as the code's flex-wrap does (the code wraps them at 12rem).
- **The details are a slot,** holding `Body/Regular/base` text in `text/primary` by default, with `Badge`, `Link` and `Tag` as preferred values, because the code takes any content there.
- **The term is `Body/Medium/base`**, medium weight at the base size with the normal line height, the shared role [ADR-0256](../../adr/0256-medium-semibold-and-underlined-body-text-are-shared-body-roles-in-figma-over-a-text-style-per-component.md); it had its own `Components/DescriptionListTerm/base` style until 2026-12-05.
- **The Data Display row was re-laid at 400 px** when the Section was added between Card and EmptyState: the page's Sections had been 200 px apart, and the rule is 400.
- **The spec frame** shows both list variants, both item orientations, three starter examples (two columns, details holding a `Badge` and a `Link`, and a vertical list) and the Open container block.

## Differences from the code

See `deviations` in the map: the container with a slot and a public item part, size `md` only, the divider boolean, the fixed term width for aligned details, where the details wrap, and the term's own text style. The map lists the props of `DescriptionList.Item`, `DescriptionList.Term` and `DescriptionList.Details` as well as the list's own (`partProps`); the item's properties are listed there as `Item: …`.

## Not drawn

Sizes `xs`, `sm`, `lg` and `xl`, `alignedDetails` off, `columns` and a responsive `columns`, `span`, `numeric` and right-to-left. Each has a recipe in the spec frame.

## Review

2026-12-02: reviewed, no findings on the two sets. Checked: no unbound fill, stroke, padding, radius, spacing or stroke weight on the 22 layers of the two sets (the wrap's line gap and every zero spacing bound; the 4 texts all on a text style), no frame or slot clipping, the properties, values and defaults against the map, the slots as one property each with their preferred values, the grids (the defaults `variant=bordered, size=md` and `size=md, orientation=horizontal` top-left), the descriptions and documentation links, the Section fill bound to `bg/canvas`, no layer outside the Section and the Components row. Temporary instances at 160, 280 and 900 px wide stopped at 200 px, wrapped the details under the terms at 280 px and overflowed nowhere. Text contrast was measured in the four Semantic modes on `bg/surface`: all 24 texts pass, the lowest 6.9:1 (the term's `text/secondary` in the light themes). Not checked: a pixel comparison with Storybook and a dark-theme render of every variant.

The maintainer found the spec frame misaligned, and it was fixed the same day: the Variants matrix rows centred their cells, cloned from spec frames whose cells were all one height, so examples of different heights started at different heights; every row is now top-aligned, and the starter examples are 284, 480 and 220 px wide so the rich-details example keeps its items horizontal, as the code does at that width.

Code Connect reads back as `DescriptionList` at its source path (`packages/components/src/molecules/DescriptionList/DescriptionList.tsx`) on the `ghost` variant, and `DescriptionList.Item` as `DescriptionList.Item` at the same path on the `vertical` variant and on the three items in the list's default content ([07-community-and-code-connect.md](../07-community-and-code-connect.md)). Approved by the maintainer 2026-12-02.

2026-12-02 (the maintainer's change, not a reopened review): the one-value `size` property is dropped from the set ([ADR-0253](../../adr/0253-a-property-drawn-at-one-value-is-not-a-figma-property-and-stays-in-the-map-as-fixed-over-a-one-value-variant-property.md)): every variant name lost `size=md`, the spec frame's Properties row reads `md only (not a Figma property)`, and the map keeps `size` as `fixed`; node ids, instances and Code Connect are unchanged.

2026-12-05 (the maintainer's change, not a reopened review): `Components/DescriptionListTerm/base` merged into the shared `Body/Medium` text styles ([ADR-0256](../../adr/0256-medium-semibold-and-underlined-body-text-are-shared-body-roles-in-figma-over-a-text-style-per-component.md)), with the same values, so nothing looks different; every layer was repointed, and the spec frame and recipes name the new styles. Node ids and Code Connect are unchanged.
