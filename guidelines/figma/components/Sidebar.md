# Sidebar in Figma

**What is drawn.** 164 variants in five sets on the Navigation page. `Sidebar` (8 variants) is the column: `variant` (`outlined`, `filled`, `ghost`, `floating`) by `collapsed` (`false`, `true`), with three slots, `header`, `content` and `footer`. Beside it are four small public parts: `Sidebar.Item` (144: `currentVariant` `subtle`, `bar` and `solid` by `size` `md` and `sm` by `rounded` by `state` `default`, `hover`, `focus`, `disabled`, `current` and `open` by `collapsed`, with `label` and `description` texts, booleans `icon`, `showDescription`, `badge`, `action`, `external` and `caret`, and the Icon, Badge and action exposed), `Sidebar.Group` (4: `size` by `open`, a `trigger` that is an exposed `Sidebar.Item` and an `items` slot), `Sidebar.Section` (2: `open`, with a `label` text, booleans `collapsible` and `action` and an `items` slot) and `Sidebar.Account` (6: `collapsed` by `state` `default`, `hover` and `focus`, with `name` and `description` texts and the Avatar exposed). The spec frame has four starter examples: an expanded app sidebar, the rail with a group's Menu flyout and a Tooltip, the phone panel in a Drawer, and a floating card on a coloured band.

## Decisions

The plan's recommendations, taken as given when the build was started (2026-12-08), except the sizes, which the maintainer narrowed.

- **An open container** ([ADR-0252](../../adr/0252-a-component-that-holds-other-components-in-the-users-own-arrangement-is-drawn-for-its-own-visuals-with-one-example-and-a-recipe-over-a-fixed-pre-composed-arrangement-or-no-drawing-at-all.md)). The code takes `Sidebar.Header`, `Content`, `Nav`, `Footer`, `Section`, `Item` and the rest in any order, so the set draws the column's own surface and rail with three slots, and the parts as preferred values.
- **Sizes `sm` and `md` only** (the maintainer, 2026-12-08, which takes the set from 242 variants to 164). `xs` and `lg` are recipes on `Sidebar.Item` and `Sidebar.Group`. `Sidebar.Section` has no `size`: the heading's padding is `space/2` at both `sm` and `md`, so the two would be alike.
- **`Sidebar.Item` is its own set, not `Navbar.Link`.** The code gives it its own element and styles, and it differs from the link by its sizes, the rail's square, a description, a count and an end action. `size`, `currentVariant` and `rounded` are the sidebar's props in code but each item takes them here, since a slot's content does not follow a property of its container (as for `Navbar.Link`).
- **`currentVariant` is multiplied across every state** to keep the item set a full matrix, as `Navbar.Link` does, so the 144 variants are not a surprise against its 216.
- **A group is its trigger plus a slot.** The trigger is a `Sidebar.Item` with its caret on and the `open` state (CaretUp when open), exposed on the group; the group adds the `open` and `size` variants and an indented `items` slot.
- **`collapsed` is a variant property** on the column, the item and the account, because the rail changes the geometry (the header and footer become columns, the width hugs, an item is a square).
- **The phone panel is a starter example**, a `Drawer` holding the parts, not a `platform` property: below `collapseBelow` the column leaves the page, so a variant would be empty.
- **`side` is one value** (`start`) and so not a Figma property ([ADR-0253](../../adr/0253-a-property-drawn-at-one-value-is-not-a-figma-property-and-stays-in-the-map-as-fixed-over-a-one-value-variant-property.md)); `end` is a recipe.
- **`floating` sits in a transparent wrapper with `space/2` padding**, the code's margin, so the box a designer lays out is the box the page does.
- **The default of `variant` is `outlined`**, as in code, the manifest and the map.
- **Separator, Skeleton, Toggle and MenuButton are recipes** from drawn parts (a `Divider`, `Skeleton` instances, a collapsed item, an `IconButton`), listed in the spec frame's "Open container" block.
- **Four text styles were added,** `Components/Sidebar/Item/sm` and `Item/base` (medium, at the icon's height as the line height), `Description/xs` and `Section/xs` (medium, upper case), none of which an existing style has. They are in `scripts/figma-sync.mjs`. `sidebar/width` was already a variable.

## Differences from the code

See `deviations` in the map. The main ones: the rail's count mark is a 20 px frame, not a `Badge` instance (an xs `Badge` is 25 px); the end action is an Icon in the row's flow where the code overlays an item-wide box; the toggle is drawn as a collapsed item (an `sm` `IconButton` is 39 px and would widen the rail past the items' 36 px); the description's line height is 16 over 12 at both sizes where the code's is the icon's height (20 px at `md`); the column's height of 640 is unbound; a solid current item's focus ring is `border/focus`, where the code uses the on-brand colour; each part has a minimum width (Item 184, Group 216, Account 160, Section 120, the column 240 and the floating one 256), so an instance cannot be narrowed until its trailing parts overflow, which the code does by truncating; the rail is a fixed width with its slots clipping, so an expanded item added to it is cut to the rail until `collapsed` is set on it (a parent cannot set a nested instance's variant), which the spec frame says; a group's indent (32 at `md`, 28 at `sm`) is derived from the item padding, icon and gap and left unbound.

## Not drawn

`size` `xs` and `lg`, `side` `end`, `peek`, `sticky` and `stickyOffset`, `collapseBelow`, `panelWidth` and `menuOpen` (the phone panel), `width`, the hover of a current item, a rail's section heading, a third level of groups and `dir` (right-to-left), and the behaviour props. Each has a recipe in the spec frame's "In code, not drawn" table, and the map's `undrawn` values carry the sizes and `side`.

## Review

Reviewed 2026-12-08. The first pass found parts fixed at 224 wide with no minimum width, literal `&#39;` in three set descriptions and an unbound group indent; all three are fixed or recorded above. A later report that items added to a slot break when the column collapses was reproduced and fixed: the rail is a fixed width and clips its slots, so an expanded item is cut to the rail until `collapsed` is set on it, and the Item and Group minimums were lowered (184 and 216) so the floating column does not overflow. The spec frame and the map say so.

Code Connect reads back as `Sidebar` (sampled on the collapsed `outlined` variant, with a generated snippet that has no prop mapping), and as `Sidebar.Item`, `.Group`, `.Section` and `.Account` at `packages/components/src/organisms/Sidebar/Sidebar.tsx`; the nested Icon and Avatar read back as theirs (2026-12-08). Approved by the maintainer 2026-12-08.
