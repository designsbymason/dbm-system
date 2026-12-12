# ColorPicker in Figma

**What is drawn.** One set on the Inputs page, with two parts beside it.

`ColorPicker` has 39 variants:
- hex at sizes `md`, `sm` and `lg`, in six states (`default`, `hover`, `focus`, `error`, `error-focus`, `disabled`), empty or filled with #5548a4: 36;
- rgb, hsl and oklch at `md`, `default`, filled: 3 (a structure variant is drawn at the default state and size).

Booleans show the open panel (`open`), the clear button (`clearable`) and the panel's rows (`alpha`, `showFormatSwitch`, `showChannelInputs`, `showSwatches`, `noneSwatch`, `copyButton`, `eyeDropper`, `showRecent`); text properties set the value and the empty text; two slots hold the swatches and the recent colors. The second organism of batch C.

Beside it: `ColorPicker.Swatch` (public, 8 variants: `kind` color or none, `state` default, selected, focus or disabled) and `.ColorPicker.Checkerboard` (hidden, under the opacity track and thumb).

## Decisions

All seven were the plan's recommendations, approved by the maintainer 2026-12-06.

- **The field is DatePicker's field with a chip** in place of the segments: `bg/surface`, a `border-width/1` `border/neutral-strong` edge that counts in the size, `radius/md`, padding `space/3` (`space/4` at `lg`) with the code's `calc()` vertical padding unbound, 39, 42 and 54 px tall, hugging its content. The chip is a square at the field's icon size with a `border/neutral` edge, an empty one with a slash in `icon/secondary`.
- **The open panel is the field's own frame,** like DatePicker's and for the same reason (the component rules, 2026-12-06): `bg/surface`, `border/default`, `radius/md`, `Elevation/light/md`, 280 px wide (`color-picker/panel-width`), padded `space/3` with `space/3` between rows, absolutely placed `space/1` under the field's start. It holds, in the code's order: the area (160 px), the hue slider, the opacity slider, the format switch, the channel fields, the swatches row and the recent row.
- **The panel is pre-composed and exposes nothing** (ADR-0255): its rows are fixed and many. The two slots, `swatches` and `recent`, are the content a designer fills, with `ColorPicker.Swatch` as the preferred value.
- **`format` is a structure variant** drawn at all four values, rgb, hsl and oklch only at `md`, `default`, filled. The channel row has one field for hex and three for the others, with a fourth (opacity) shown by `alpha`; the chosen format item follows the format.
- **The `value` text property is bound in the hex variants only.** Bound in the others it overwrote their text with one default, so the rgb, hsl and oklch text is edited in the layer.
- **`showSwatches` shows the whole swatches row** (the list, the copy button and the eyedropper), named for what it shows because `swatches` is the slot. Copy or eyedropper without swatches is a recipe.
- **The channel fields and the format switch use the dependencies' recipes:** `Input (size=xs)` (Control/Regular/xs, padding 7 and `space/2`, height bound to `icon-button/size/xs`, the minimum width cleared) and `ToggleGroup (variant=subtle, size=sm)` (no item edge, the chosen item `bg/brand-subtle` and `text/brand`).
- **The copy and eyedropper buttons** are `IconButton` ghost `sm` with the icon in tone `default`.
- **The color is data.** The chip, the area's hue and gradients, the tracks, the thumbs' fills and each swatch's fill are raw values, as the stylesheet says; everything else is bound.
- **Interactions:** the 6 hex `default` variants change to `hover` while hovered.
- **The spec frame** shows the `md` states, the sizes, the three other formats and five starter examples: open, alpha, swatches with the none swatch and recent colors, rgb with the switch and channels, and the tools.

## Differences from the code

See `deviations` in the map:
- the field drawn with Input's values and the unbound padding;
- the color as raw values;
- the buttons' height and the chip overflowing its button;
- the panel as the field's own frame, with nothing exposed;
- the channel fields at `sm` set to `xs` by recipe;
- the format switch's items at 39 px where the code's are 30 px and full width, because an item's height cannot be overridden from an instance one level up;
- the copy and eyedropper buttons' brand hover and pressed fills;
- the structure variant and the one text property;
- the swatches row boolean;
- the public Swatch part and the hidden Checkerboard, which have no code part;
- the `filled` dropdown listing `true` first (the first variant built was filled, and a property's option order is fixed when it is made; the default is `false`).

## Not drawn

The following are not drawn:
- sizes `xs` and `xl`;
- rgb, hsl and oklch at other sizes and states;
- `side` top, `align` center and end, the full-width panel and `inline`;
- read-only;
- a swatch's tooltip, right-to-left and the thumbs' focus rings;
- `formatNumber`, translated labels and every behaviour prop.

Each has a recipe in the spec frame.

## Review

Reviewed 2026-12-06; two findings were fixed (the swatch list's row gap bound to `space/2`, the icon-button sizes added to Tokens used). Approved by the maintainer 2026-12-06.

**Code Connect.** `ColorPicker` and `ColorPicker.Swatch` are mapped to `packages/components/src/organisms/ColorPicker/ColorPicker.tsx` (names `ColorPicker` and `ColorPicker.Swatch`), read back with `get_code_connect_map`. 30 of 52 props in code are not modelled.
