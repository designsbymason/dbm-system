# AvatarGroup in Figma

**What is drawn.** 8 variants on the Data Display page: four sizes (`xs`, `sm`, `md`, `lg`), stacked or spaced, as three Avatar instances (`first`, `second`, `third`) and a fourth, the "+N" tile, that an `overflow` boolean shows. The second molecule built from instances of an atom, after ButtonGroup, and built the same way.

## Decisions

- **The variants are pre-composed and the avatars exposed,** as in ButtonGroup ([01-plan.md](../01-plan.md) §6 item 14): a Figma property on the group cannot set the size of a nested instance or a text layer inside it, so each variant holds its Avatar instances already at its size, and each is exposed on the group instance, where the Avatar's own content, initials, state and status show.
- **`stacked` is a variant property,** not a boolean: it changes the geometry (the overlap) and adds the ring.
- **The ring is a filled frame around each avatar.** In code it is a 2 px shadow spread in `bg/surface`. A `bg` variable cannot be bound to a stroke and a shadow is not a layer, so each stacked avatar sits in a frame filled with `bg/surface`, with `border-width/2` of padding and `radius/full`, as ButtonGroup's hairline is a rectangle. The frame adds 4 px to the group's width, which the code's ring (outside the box) does not.
- **The overlap is a spacing of -12.** The code overlaps by one spacing step (`space/2`, 8 px) at every size; the ring frames add 2 px on each side, so the spacing is the overlap plus 4. It is a number derived like a `calc()` and left unbound ([02-component-rules.md](../02-component-rules.md) §4). The spaced group's gap is bound to `space/2`.
- **The first avatar is on top.** The code gives the first item the highest layer so a status dot at its corner stays visible; the group's auto layout has its first item on top (`itemReverseZIndex`).
- **The default content is initials,** with the letters JD, AK and MG and the tile's "+3": initials read best from `xs` to `lg`, and a designer swaps any avatar's content on the exposed instance. The "+N" tile is hidden by default, as `max` is unset in code.
- **The group has no state axis.** Its stylesheet draws no hover, focus or disabled style: those are each Avatar's own, set on the exposed instance. An interactive tile (`onOverflowClick`) is the tile's Avatar in its hover or focus state.
- **`size` draws `xs`,** beyond the default of three, because the Avatar page names `xs` as the size the group and dense menus use; `xl` is undrawn, as it is for Avatar.

## Differences from the code

See `deviations` in the map: the group is three avatars and a tile, not any number; the avatars are exposed instances; the ring is a frame and adds 4 px; `max` and `total` are shown by the tile's text; `colorful` and `shape` are recipes, as for Avatar; a spaced row does not wrap.

## Not drawn

`xl`, the square shape, the `colorful` tones, one or two or four or more avatars, the ring colour on a background other than the page surface, and states on the group. Each has a recipe in the spec frame's "In code, not drawn" section. The group's accessible name (a list with `aria-label`) is the code's, which Figma cannot hold.

## Review

2026-11-27: reviewed, with no findings. Checked: the bindings (every padding, ring fill, radius and gap; the four stacked spacings of -12 are the documented derived value), 8 unique variants with every combination present, the default as the top-left cell, the exposed instances and the `overflow` binding on every variant, the first item on top, the widths against the code (a stacked group is the code's width plus the ring's 4 px), the matrix labels, the spec frame's texts, links and Tokens used, the not-modelled line (12 of 17), the description and documentation link, and the Section fill. Code Connect reads back as `AvatarGroup` at its source path, with the nested Avatars mapped to `Avatar`. Approved by the maintainer 2026-11-27. Not checked: the dark and Emerald themes, a pixel comparison with Storybook, and the recipes.

2026-11-28 (the maintainer's direction, not a reopened review): made resizable under the rule in [02-component-rules.md](../02-component-rules.md): the spaced variants wrap, with a gap of `space/2` between lines; the stacked ones stay on one line, as in the code. The map's deviation is updated; node ids and Code Connect are unchanged.
