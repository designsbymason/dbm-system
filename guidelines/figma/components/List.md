# List in Figma

**What is drawn.** 3 variants on the Typography page, one axis: `marker` of `disc`, `decimal` or `none`. Each is a vertical list 320 px wide of five ListItem instances (`first` to `fifth`, the last two hidden) with a gap of `space/2`, and for `disc` and `decimal` a marker drawn as text beside each item. The third molecule built from instances of an atom, after ButtonGroup and AvatarGroup, and built the same way.

## Decisions

- **The items are exposed instances,** as in ButtonGroup and AvatarGroup ([01-plan.md](../01-plan.md) §6 item 14): each ListItem keeps its own label, icon, trailing content, `interactive` and `state` on a list instance, which also lets a designer mix plain and interactive items.
- **Five items are drawn and two are hidden (the maintainer's change, 2026-11-27).** A list has no count prop, so rather than a recipe to duplicate rows, the fourth and fifth rows (with their markers, 4. and 5. in `decimal`) are built into every variant and hidden: unhide a row on the instance to show more than three. The group's height is that of the shown rows. One or two items are a hidden row, and six or more are a duplicated row.
- **Each row is centred vertically (the maintainer's change, 2026-11-27).** An interactive item is 40 px tall (its padding) where the marker is 24, so the row centres the two and the marker stays level with the item.
- **The marker is the List's, so it is drawn here.** ListItem does not draw it ([ListItem.md](./ListItem.md)). Figma has no list marker, so each row is a marker box and the item: a box `space/6` wide (a width bound to the variable) with the text right-aligned and `space/2` of padding on its right, in `Body/Regular/base` and `text/primary`. A bullet is the character •, a number is its text. The browser draws the marker outside the item in the same start padding, so the place is close and not pixel exact.
- **`marker` is the one variant property.** `as` is folded into it (disc is a `ul`, decimal an `ol`), because the code's two defaults are the only combinations a design needs; the other two (`ol` with disc, `ul` with decimal) are the same look as the other value. `none` also drops the start padding, so it is a variant, not a hidden layer.
- **`type`, `start` and `reversed` are recipes.** They only retype the marker text, and `type` matters only with `decimal`, so none is multiplied across the set.
- **`spacing` is not modelled.** It is a number that changes the look ([02-component-rules.md](../02-component-rules.md) §2): the gap is bound to `space/2`, the code default, and any other step is the gap bound to that variable. The spec frame shows spacing 4.
- **The list is 320 px wide by default (at least 200 px)** with the items filling it, where the code takes the width of its container and a ListItem alone is 280 px.
- **No state, size or tone axis,** because the List has none of its own.

## Differences from the code

See `deviations` in the map: the exposed items, the marker as text, `as` folded into `marker`, `spacing`, `type`, `start` and `reversed` as recipes, the fixed width, and an item with an icon hiding its marker by hand.

## Not drawn

The ordered types `a`, `A`, `i` and `I`, `start` and `reversed`, any spacing but `space/2`, `as` as a property, one or two or six or more items, nested lists, and the responsive spacing map. Each has a recipe in the spec frame's "In code, not drawn" section.

## Review

2026-11-27: reviewed, with no findings in the audit, and one defect fixed after the maintainer's two changes (five items with the last two hidden, and rows centred): the fourth and fifth rows of `decimal` were both named "third row" and are renamed. Checked: the bindings (the gap, the marker box width and right padding, the marker text style and fill: no literals), 3 unique variants with the default as the top-left cell, all 15 item instances exposed with the last two rows of each variant hidden, the markers 4. and 5. in `decimal`, the matrix labels, the spec frame's texts, links and Tokens used, the not-modelled line (8 of 11), the description and documentation link, and the Section fill. Code Connect reads back as `List` at its source path, with the nested items mapped to `ListItem`. The maintainer decided against `fourthItem` and `fifthItem` booleans: a row is unhidden on the layer. Approved by the maintainer 2026-11-27. Not checked: the dark and Emerald themes, a pixel comparison with Storybook, and the recipes.

2026-11-28 (the maintainer's direction, not a reopened review): made resizable under the rule in [02-component-rules.md](../02-component-rules.md): a minimum width of 200 px on every variant, and the hidden fourth and fifth rows now fill the list like the first three. The map's width deviation and the spec frame's anatomy are updated; node ids and Code Connect are unchanged.
