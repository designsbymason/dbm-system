# EmptyState in Figma

**What is drawn.** 6 variants on the Data Display page: the `ghost` look with a brand icon badge, in three sizes (`sm`, `md`, `lg`) and two alignments (`center`, `start`). Each empty state is 560 px wide, and the set is laid out in rows by size and columns by alignment: an optional media slot, a round icon badge, a title, a description and two action Buttons. Booleans show the media, the icon, the title, the description and the actions; `title` and `description` are text properties; the glyph and the two Buttons are exposed on the instance. The seventh molecule built from instances of atoms, and the first with a slot of its own.

## Decisions

- **The variants are pre-composed and the nested instances exposed,** as in ButtonGroup ([01-plan.md](../01-plan.md) §6 item 14): the Tray glyph and the two Buttons are set on each variant and exposed, so a designer swaps the glyph or edits a label on an instance.
- **Only the ghost look and the brand badge are drawn (the maintainer's change, 2026-11-28).** The set first had 144 variants (four looks, six tones). `outlined`, `dashed` and `filled`, and every tone, are recipes, shown applied on instances in the spec frame (the stroke, the fill and the badge override took effect when read back). `variant` stays as a one-value property, as in Breadcrumb; `tone` has no Figma property, because the code's default tone is neutral and the map rule is that a Figma default equals the code's, so the tone is not modelled and the drawn brand badge is a deviation.
- **The media is a slot, hidden by default,** with an Image instance (16:9, `radius/md`, `fallback` off so it shows the picture layer) as wide as the size's cap (`empty-state/media-max-width/<size>`) in it, shown by `showMedia`; a designer swaps it for any image. A plain placeholder frame was first used and was invisible on the ghost background. A new slot has to be made in every variant before they are combined, or each variant gets its own property.
- **The edge keeps every variant the same size.** The code gives every variant a 1 px border, transparent on `ghost` and `filled`. The empty state is a frame with 1 px of padding (bound to `border-width/1`) round a content frame that has the padding of the size ([01-plan.md](../01-plan.md) §6 item 12).
- **The description is a frame with a bound maximum width** (`empty-state/content-max-width`), since a maximum width cannot be bound on text.
- **The title has its own text style,** `Components/EmptyStateTitle/base` to `2xl` (Lora SemiBold at the tight line height): the code draws it with the Heading atom set to semibold, which no general style matches (`Heading/*` is Nunito Bold at 130%). The drawn sizes `sm`, `md` and `lg` use `md`, `lg` and `xl`; `base` and `2xl` are there for the `xs` and `xl` recipes. The description reuses `Body/Regular/sm` and `base`, which equal the code's values.
- **The sizes are `sm`, `md` and `lg`;** `xs` and `xl` are recipes. `lg` is drawn with the padding the code gives from the `sm` breakpoint up (`space/12`); the smaller phone value is a recipe.
- **Width.** 560 px by default with a minimum of 240 px, where the code takes the width of its container; the actions wrap.

## Differences from the code

See `deviations` in the map: the pre-composed parts, the media slot and its Image instance, the padded edge, the brand badge with no tone property, the fixed width, the placeholder glyph and Buttons, `lg` at its roomy padding, the neutral badge on `filled` (in the recipe), and `announce` and `role`.

## Not drawn

`outlined`, `dashed` and `filled`, every tone, `xs` and `xl`, the phone padding at `lg` and `xl` (and the actions stacked in a column), an image in the media slot, and other counts of actions. Each has a recipe in the spec frame's "In code, not drawn" section.

## Review

2026-11-28: reviewed, with no findings, on the set as it stands (6 variants) after the maintainer dropped the outlined, dashed and filled looks and every tone and the Image instance replaced the placeholder in the media slot. Checked: every badge fill, icon tone, title and description colour, padding, gap, radius, badge size and icon size bound to a variable, every text on a style with a bound fill, 6 unique names with the default as the top-left cell, all 18 nested instances exposed, the booleans, the Media slot and the text properties bound, the matrix labels, the spec frame's texts (no Stat content left), links, Tokens used and not-modelled line (10 of 14), the recipes applied on instances read back, the description and documentation link, and the Section fill. Code Connect reads back as `EmptyState` at its source path, with the nested action Buttons mapped to `Button`. Approved by the maintainer 2026-11-28. Not checked: the dark and Emerald themes, a pixel comparison with Storybook, and the recipes not shown applied.

2026-11-28 (the maintainer's direction, not a reopened review): made resizable under the rule in [02-component-rules.md](../02-component-rules.md): a minimum width of 240 px, and the actions row fills the width and wraps when the empty state is narrower. The map's width deviation and the spec frame's anatomy are updated; node ids and Code Connect are unchanged.

2026-11-28 (the maintainer's direction, not a reopened review): the media slot offers Image as its preferred component, and the Image instance in it has its 16:9 ratio locked. A sample in all four themes (purple and emerald, light and dark, on `bg/surface`) passed 4.5:1 for every text layer.

2026-12-02 (the maintainer's change, not a reopened review): the one-value `variant` property is dropped from the set ([ADR-0253](../../adr/0253-a-property-drawn-at-one-value-is-not-a-figma-property-and-stays-in-the-map-as-fixed-over-a-one-value-variant-property.md)): every variant name lost `variant=ghost`, the spec frame's Properties row reads `ghost only (not a Figma property)`, and the map keeps `variant` as `fixed`; node ids, instances and Code Connect are unchanged.

2026-12-05 (the maintainer's direction, not a reopened review): the title was drawn with `Heading/md`, `lg` and `xl` (Nunito Bold, 130%), which did not match the code's Lora SemiBold at the tight line height; it moved to the new `Components/EmptyStateTitle` styles, and the recipes and spec frame follow.
