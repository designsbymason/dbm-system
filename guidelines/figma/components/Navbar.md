# Navbar in Figma

**What is drawn.** 242 variants in three sets on the Navigation page. `Navbar` (24 variants) is the bar: `variant` (`outlined`, `ghost`, `filled`, `frosted`) by `size` (`md`, `sm`, `lg`) by `platform` (`desktop`, `mobile`), with three slots: `brand` (a `Navbar.Brand`), `links` (four `Navbar.Link` instances, one current; desktop only) and `actions` (a Button). A mobile bar has no links slot and shows an exposed `MenuButton`, an IconButton, after the actions. Beside it are two small public parts: `Navbar.Link` (216 variants: `currentVariant` `underline`, `subtle` and `solid` by `size` `md`, `sm` and `lg` by `rounded` by `state` `default`, `hover`, `focus`, `disabled`, `current` and `open`, by `orientation` `horizontal` and `vertical`, with a `label` text, booleans `icon`, `badge`, `external` and `caret`, and the Icon and Badge exposed) and `Navbar.Brand` (2 variants: `state` `default` and `focus`, a `logo` slot and a `name` text). The spec frame has five starter examples: a desktop bar with a search field, a group open over a Menu, a mobile bar beside its Drawer panel, a courtesy strip over a bar, and a frosted bar over a coloured band.

## Decisions

All nine were the plan's recommendations, taken as given when the build was started (2026-12-07).

- **An open container** ([ADR-0252](../../adr/0252-a-component-that-holds-other-components-in-the-users-own-arrangement-is-drawn-for-its-own-visuals-with-one-example-and-a-recipe-over-a-fixed-pre-composed-arrangement-or-no-drawing-at-all.md)). The code takes `Navbar.Brand`, `Links`, `Search`, `Actions` and `MenuButton` in any order, so the set draws the bar's own visuals and three slots, with the parts as preferred values. A spacer between the links and the actions keeps the actions at the end.
- **The group is `Navbar.Link`**, with a `caret` boolean and the `open` state (the caret turns), not a second set of about 100 variants.
- **`platform` is a Figma property** (`desktop`, `mobile`) the code lacks: the code collapses below `collapseBelow`. A mobile variant has no links slot (its links are in the panel), and slot variants with different sets still merge into one property each.
- **`orientation` (`horizontal`, `vertical`) is on the link** though Navbar has no such prop: `NavigationMenu` draws its links as `Navbar.Link`, and in a column the current line is a bar at the start edge and the caret points right, or left when open, which a nested instance cannot override. The bar sets nothing; `NavigationMenu` sets it. Added 2026-12-08 at the maintainer's request, which changed an approved component.
- **The phone panel is a starter example**, a Drawer with `Navbar.Link` rows in the `subtle` look (the underline in a column is the link's `vertical` orientation), not a `placement` property on the link.
- **The hover of a current link is a recipe.** Each look hovers differently (underline takes `bg/brand-subtle`, subtle `bg/brand-subtle-hover`, solid `bg/brand-hover`), so it is not drawn.
- **`frosted` is `bg/surface` at 90% with the `Backdrop/blur` style.** A paint opacity cannot bind `opacity/90`, so the 90% is unbound, as is the bar's minimum height (the IconButton step plus the room above and below, plus 1 for the edge).
- **A new text style, `Components/Navbar/base`,** for the brand name: bold, the normal line height, which no existing style has (`Body/Strong` is semibold). It is in `scripts/figma-sync.mjs`.
- **Rows, `columns`, `sticky`, `contained` and size `xs` are recipes.** `currentVariant`, `linkSize` and `rounded` are the bar's props in code but are drawn on `Navbar.Link`, since a slot's content does not follow a property of the bar.
- **A disabled link is `opacity/40` as a whole**, as the code draws it, not `text/disabled`; the focus ring is a 2 px inside stroke that does not change the layout, where the code draws it outside with a space/1 offset.

## Differences from the code

See `deviations` in the map. One is a defect outside the drawing: the built manifest reads `ghost` as the default of the bar's `variant`, where the code's default is `outlined` (react-docgen-typescript takes `Navbar.MenuButton`'s own `variant = "ghost"` for the bar's). The set is drawn with `outlined` first, as the code has it, and the map records `ghost` because `check-figma-map` compares against the manifest; the row is in [open-items.md](../../open-items.md).

## Not drawn

Size `xs` on the bar and `xs` and `xl` on the link, the hover of a current link, `Navbar.Row` and `columns`, `sticky`, `stickyOffset`, `hideOnScroll` and `scrollContainerRef`, `contained`, `dir` (right-to-left), `Navbar.Links`' `scroll`, `align` and `quiet`, `Navbar.Search` (a SearchInput in the links or actions slot) and `Navbar.SkipLink`. Each has a recipe in the spec frame's "In code, not drawn" table, and the map's `undrawn` values carry the sizes.

## Review

2026-12-07: reviewed after the build. Three findings, all fixed: the zero paddings of the bar's slots and spacer and of `Navbar.Brand` were unbound (now `space/0`); the Tokens used "Size" row listed `icon-button/size/*`, which the bar does not bind (its minimum height is a derived number, now said so); and the link matrix in the spec frame had no header row naming the state columns. Checked: bindings (every fill, stroke, radius and gap, every text on a style), the slots (one property each, three on desktop and two on mobile, preferred values on all three), the exposed MenuButton, Icon and Badge, 18 hover reactions at 0.12 s, resizing a bar instance from 640 to 1600 px with nothing past its bounds, bar heights against the CSS (58, 47 and 71 px, plus 1 for the edge), the not-modelled count (37 of 50), the map and the Storybook link. Not checked: contrast in the four Semantic modes, a pixel comparison with Storybook, the prototype playing; Code Connect is read back below.

Code Connect reads back as `Navbar` at its source path (`packages/components/src/organisms/Navbar/Navbar.tsx`) on the bar variants sampled (outlined desktop, frosted lg mobile), as `Navbar.Link` at the same path on the link variant sampled and on the links in the bar's default content, and as `Navbar.Brand` on both brand variants and in the bar's slot; the nested Button, IconButton and Icon read back as theirs. Approved by the maintainer 2026-12-07.
