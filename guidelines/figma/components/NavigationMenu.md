# NavigationMenu in Figma

**What is drawn.** 20 variants in six sets on the Navigation page. `NavigationMenu` (4 variants) is the menu: `presentation` (`mega`, `stacked`) by `orientation` (`horizontal`, `vertical`), with an `items` slot holding `Navbar.Link` instances and a `panel` slot holding a `NavigationMenu.Content`, shown by an `open` boolean (mega only). Beside it are five small public parts the user builds a panel from: `NavigationMenu.Content` (4: `presentation` `mega` and `stacked` by `layout` `stack` and `columns`, with a `content` slot and a `footer` boolean), `NavigationMenu.Link` (5: `state` `default`, `hover`, `focus`, `disabled` and `current`, with a `label` and a `description` text and booleans `icon`, `showDescription`, `badge` and `external`, the Icon and Badge exposed), `NavigationMenu.Group` (3: `columns` 1, 2 and 3, with a `label`, a `link` boolean for a heading that is a link and a `links` slot), `NavigationMenu.Feature` (3: `state` `default`, `hover` and `focus`, with a `media` slot) and `NavigationMenu.Footer` (a plain component with a `content` slot). The spec frame has five starter examples: a bar with Products open over a two-group panel with a featured block and a footer, the menu inside a Navbar, a vertical menu with its panel beside it, the stacked form in a Drawer and a panel at its least width.

## Decisions

All seven were the plan's recommendations, taken as given when the build was started (2026-12-07).

- **An open container** ([ADR-0252](../../adr/0252-a-component-that-holds-other-components-in-the-users-own-arrangement-is-drawn-for-its-own-visuals-with-one-example-and-a-recipe-over-a-fixed-pre-composed-arrangement-or-no-drawing-at-all.md)). The code takes `NavigationMenu.List`, `Item`, `Trigger` and `Content` in any order, so the set draws the menu's own structure and two slots, with the parts as preferred values.
- **The triggers and top-level links are `Navbar.Link`** (with its `orientation` set to `vertical` in a column, for the start-edge bar and the side caret), with its caret and `open` state, not a `NavigationMenu.Trigger` of their own: the two cannot drift, and the menu fits in a `Navbar`'s links slot. `size`, `rounded` and `currentVariant` are the menu's props in code but are set on each link.
- **The stacked and horizontal pair is drawn once.** The code's stacked form is always a column and ignores `orientation` and `layout`, so its two variants in each set match and the sets stay full matrices.
- **`Content` takes `presentation`** (one set for the floating surface and the inline section) with the preferred values on its one `content` slot.
- **The split trigger and the indicator are recipes.** A `Navbar.Link` with its caret has the same look as the split trigger's one surface; the indicator's place follows the open trigger, so a boolean could not hold it.
- **The hover of the current row is a recipe** (`bg/brand-subtle-hover`), as for `Navbar.Link`.
- **Three text styles were added,** `Components/NavigationMenu/Link/sm` (medium, the snug line height the menu sets), `Description/xs` and `Text/sm` (regular, snug), none of which an existing style has: the `Control` and `Label` styles have the wrong weight or line height for the panel. They are in `scripts/figma-sync.mjs`.

## Differences from the code

See `deviations` in the map. The main ones: the vertical and stacked variants hug their links and put the caret after the label, where the code puts it at the end of the row (a stretched `Navbar.Link` centres its label); the columns panel is drawn 800 px wide because a wrapping row cannot hug; the featured block's 12 rem width is derived and unbound.

## Not drawn

`size`, `rounded` and `currentVariant` on the menu (set them on each `Navbar.Link`), `indicator`, the split trigger (`href` on a trigger), `panelSize`, `panelAlign`, `viewport={false}`, the hover of the current row, `descriptionLines`, `dir` (right-to-left) and the behaviour props. Each has a recipe in the spec frame's "In code, not drawn" table.

## Review

Code Connect reads back as `NavigationMenu` at its source path (`packages/components/src/organisms/NavigationMenu/NavigationMenu.tsx`) on the menu variant sampled (stacked, vertical), and as `NavigationMenu.Content`, `.Link`, `.Group`, `.Feature` and `.Footer` at the same path on a variant of each; the nested `Navbar.Link`, Icon, Image and Link read back as theirs (2026-12-08). Approved by the maintainer 2026-12-08.
