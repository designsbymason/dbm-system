# ButtonGroup in Figma

**What is drawn.** 120 variants: five variants in the brand tone, three sizes (`sm`, `md`, `lg`), `rounded` off or on, `attached` or spaced, and `horizontal` or `vertical`, as three Button instances (`first`, `middle`, `last`) with a `middleButton` boolean that hides the middle one for a group of two. The first molecule drawn after Card, and the first built from instances of other components (Button).

## Decisions

- **The variants are pre-composed.** The code hands `variant`, `size` and `rounded` down to the buttons, but a Figma property on the group cannot set the variant of a nested instance. So each of the 120 variants holds three Button instances already set to its variant and size, as an icon's `tone` is set on each variant's nested instance ([ADR-0251](../../adr/0251-icon-is-one-component-over-a-single-glyph-set-with-the-glyph-and-weight-on-a-hidden-set-and-the-size-and-tone-on-the-wrapper-over-a-component-set-for-every-glyph.md)).
- **The buttons are exposed instances, not three text properties.** The plan named `label1`, `label2` and `label3`, but Figma refuses to link a text property to a layer inside a nested instance. Each Button instance is exposed on the group (`isExposedInstance`), so a group instance shows `first`, `middle` and `last` with the Button's own label, leading and trailing icons and state. This also makes the icon-only and mixed recipes a swap on the exposed instance.
- **Only `tone=brand` is drawn, and `tone` is not a Figma property** ([ADR-0253](../../adr/0253-a-property-drawn-at-one-value-is-not-a-figma-property-and-stays-in-the-map-as-fixed-over-a-one-value-variant-property.md)): the neutral tone is an undrawn value with a recipe, which the map keeps under a `fixed` `tone`, as on Button and IconButton.
- **Squared corners are set per instance.** In an attached group the corners where two buttons meet are bound to `radius/none` on the instance; the outer corners stay the button's own (`radius/md`, or `radius/full` when `rounded`). The spaced group keeps every corner and binds its gap to `space/2`.
- **Separators follow the code, per variant.**
  - Primary and destructive: a one-pixel hairline in `bg/surface`, a rectangle with that fill, because a `bg` variable is scoped to fills and cannot be bound to a stroke. Each button after the first sits in a segment frame with a padding of `border-width/1` (the hairline takes that width, as the code's border does) and the rectangle is pinned to its start edge, so it follows the button when a label changes the width.
  - Secondary: the buttons overlap by one border width, drawn as a spacing of -1, a number derived like a `calc()` and left unbound ([02-component-rules.md](../02-component-rules.md) §4).
  - Tertiary and ghost: a one-sided stroke on the button after the first (start edge, or top in a column) bound to `border/brand-subtle` or `border/focus`, counted in the button's size as the code's border is.
- **The group has no state axis.** Its stylesheet draws no hover, focus or disabled style, so by the coverage rule none is drawn: hover and focus are each button's own and `disabled` is every button disabled. A designer sets the state on the exposed Button.
- **The default is the top-left cell:** primary, brand, `md`, `rounded` off, attached, horizontal. The grid's rows are variant by size and its columns are orientation, then attached or spaced, then `rounded` off or on; a column's variants are narrower than a row's, so the two orientations have different column widths.

## Differences from the code

See `deviations` in the map: the group is three drawn buttons, not any number; the buttons are exposed instances; the group has no state; `fullWidth` and `disabled` are set on the instance and its buttons; a spaced row does not wrap; the hairline is a rectangle; an icon-only group, other counts and the focus ring over a neighbour are recipes.

## Not drawn

The neutral tone and the sizes `xs` and `xl` (each with a recipe in the map's `undrawn`), icon-only and mixed groups, one button or four or more, hover, focus, pressed and disabled states on the group, `fullWidth`, `disabled`, the responsive `orientation` map and the ARIA and passthrough props. The group's accessible name is the code's `aria-label`, which Figma cannot hold.

## Review

2026-11-27: reviewed. One finding, fixed: the 48 attached groups with a gap of zero drew it unbound, so each is bound to `space/0` and the spec frame's Spacing row lists it (the 12 secondary groups at -1 stay unbound, a derived value). Everything else passed: bindings (every fill, stroke, padding, radius and size, the separator rectangles and strokes included), 120 unique variants with every combination present, the defaults and axis order against the code, the exposed instances and the `middleButton` binding on every variant, the matrix labels, Tokens used against what the set binds, the not-modelled line (9 of 16), the links and the Section fill. Code Connect reads back as `ButtonGroup` at its source path. Approved by the maintainer 2026-11-27. Not checked: the dark and Emerald themes, a pixel comparison with Storybook, and the neutral, `xl`, icon-only and focus recipes.

2026-11-28 (the maintainer's direction, not a reopened review): made resizable under the rule in [02-component-rules.md](../02-component-rules.md): the spaced horizontal variants wrap, with a gap of `space/2` between lines; the attached groups stay on one line, as in the code. The map's deviation is updated; node ids and Code Connect are unchanged.

2026-12-02 (the maintainer's change, not a reopened review): the one-value `tone` property is dropped from the set ([ADR-0253](../../adr/0253-a-property-drawn-at-one-value-is-not-a-figma-property-and-stays-in-the-map-as-fixed-over-a-one-value-variant-property.md)): every variant name lost `tone=brand`, the spec frame's Properties row reads `brand only (not a Figma property)`, and the map keeps `tone` as `fixed`; node ids, instances and Code Connect are unchanged.
