# TimePicker in Figma

**What is drawn.** Two sets on the Inputs page.

`TimePicker` has 144 variants:
- sizes `md`, `sm` and `lg`;
- six states (`default`, `hover`, `focus`, `error`, `error-focus`, `disabled`);
- empty or filled with 14:30;
- the 12- and 24-hour cycles;
- with or without seconds.

Booleans show the clock button (`showPicker`), the clear button (`clearable`) and the open picker (`open`). The picker's wheels are a hidden part of 4 variants, `.TimePicker.Wheels`. The second component of batch G.

## Decisions

- **The field is drawn, not built on Input.** The code draws its own box with Input's values (a group of small inputs, not one), so the field has Input's fill, edge, radius, padding and states:
  - `bg/surface` with a `border-width/1` `border/neutral-strong` edge that counts in the size, and `radius/md`;
  - padded `space/3` (`space/4` at `lg`), with the vertical padding the code's `calc()`, one border width less, drawn unbound as Input's is;
  - hover `border/strong`; focus `border/focus` with a `border-width/2` ring inside; error `border/danger`; error-focus with a danger ring; disabled `opacity/40`;
  - 39, 42 and 54 px tall at `sm`, `md` and `lg`, Input's heights. It hugs its segments, as the code's `inline-flex` field does.
- **The segments:**
  - Hour, minute, second (`showSeconds`) and AM/PM (`hourCycle` 12), `space/1` apart, in `Control/Regular/sm`, `base` and `md`, with `:` separators in `text/tertiary`.
  - Each is a fixed width with its digits centred: 2.25 digits of the field's font in code. `time-picker/segment-width` is in `ch`, which Figma cannot express, so the widths are drawn as numbers measured from the font: 24, 24 and 26.1 px (a segment is at least 24 px wide, WCAG 2.5.8, 2026-12-12), and 24, 28.8 and 34.8 px for AM/PM (3 digits). The focused segment is drawn 24 px tall, overflowing its row so the field keeps its height.
  - Empty, each shows "––" in `text/tertiary`.
  - The focus variants show the hour segment focused, on `bg/brand` in `text/on-brand`.
- **`hourCycle` and `showSeconds` are variants,** not booleans: each adds or removes a segment and a wheel, and the wheels are a nested instance a field boolean cannot reach, so each variant pre-sets its own wheels.
- **The buttons** are local frames holding an Icon, as in the code: X (clear) and Clock, at the field's size in tone `default`, padded `space/2` with `radius/full`.
  - They are drawn as tall as the text, so the field keeps Input's height, where the code uses a negative margin.
  - The clear button exists only on filled variants, as the code shows it only while a segment has something in it.
  - Their own hover (`bg/neutral-subtle`) and focus are recipes.
- **The open picker is a boolean,** `open`. It shows the field's own panel frame, drawn absolutely under the field's end (right edges level, `space/1` below, no arrow, padded `space/2`), so the field keeps its shape, and the count is not doubled by an open variant.
  - The panel is styled like a Popover (`bg/surface`, a `border/default` edge, `radius/md`, `Elevation/light/md`) but is not a Popover instance, whose side, align and arrow properties do not apply inside the field (the maintainer's change, 2026-12-06, as for DatePicker).
  - It hugs its wheels and holds an exposed `.TimePicker.Wheels`, so the wheels' `hourCycle` and `showSeconds` show on the field; the Popover instance's 320 px width is gone, so the panel is as wide as its wheels plus padding.
- **The wheels part** has columns `space/1` apart, each at least `space/16` wide, of five rows of `space/10`, centred on 14:30, with a `bg/brand-subtle` band (`radius/md`) behind the middle row.
  - The rows are `Control/Regular/md` in `text/primary`, faded to 68% and 35% by distance.
  - The `time-picker/wheel-*-opacity` variables hold fractions, which Figma reads as a percentage, so the opacities are drawn as numbers.
  - The rows are not scaled (0.9 and 0.8 in code), since a scale has nothing to bind to.
- **`periodPosition` is `fixed` at `end`** ([ADR-0253](../../adr/0253-a-property-drawn-at-one-value-is-not-a-figma-property-and-stays-in-the-map-as-fixed-over-a-one-value-variant-property.md)). `start` is a recipe.
- **Interactions:** the 24 `default` variants change to `hover` while hovered.
- **The spec frame** shows:
  - the `md` states empty and filled;
  - 24-hour and seconds;
  - the sizes;
  - the wheels;
  - four starter examples: open with seconds, clearable, `max` 14:30 with the later rows in `text/disabled`, and read-only.

## Differences from the code

See `deviations` in the map:
- the field drawn with Input's values;
- the unbound padding;
- the segment widths in pixels;
- the buttons' height;
- the open picker as a boolean and the wheels part;
- the wheel rows' opacity and scale;
- the example value;
- what is not drawn.

`HourCycle` is declared outside the component's types file, so the map writes its values as `<provided>` with a note.

## Not drawn

The following are not drawn:
- sizes `xs` and `xl`;
- AM/PM at the start;
- read-only (an example);
- the buttons' hover and focus;
- a wheel's focus ring;
- disabled rows as a property (an example);
- `formatNumber`;
- translated labels.

Each has a recipe in the spec frame.

## Review

2026-12-03: reviewed. Four findings were fixed during the build or the review:
- **The Segments frame.** It kept its starting 100 px height, making the `md` fields 124 px tall. It now hugs, and the fields are 39, 42 and 54 px, Input's heights.
- **The wheel variants.** They kept a fixed 100 px height, and now hug their 200 px columns.
- **The open-picker examples.** They were end-aligned under the field and spilled left of their cells. The field is shifted inside its wrapper so the picker starts at the cell's edge.
- **The wheels' band and row frames.** 64 of them clipped, and are now unclipped.

Checked on the two sets:
- **Bindings:** no unbound fill, stroke, radius or text colour on their 2,126 layers, and every text is on a text style. The only unbound spacing is the 144 fields' vertical padding, the code's `calc()`.
- **Exposure:** the panel's Wheels is exposed in every variant (the Popover instance, Picker, was replaced by an own Panel frame on 2026-12-06 at the maintainer's request, in all 144 variants; the spec frame's Panel row, Anatomy line 6 and Built from follow).
- **Interactions:** the 24 hover interactions on the `default` variants.
- **Defaults:** both match the code's.
- **Configuration:** the description and documentation link, the Section fill bound to `bg/preview` between Textarea and ToggleGroup, 400 px apart, and no visible layer outside it.
- **Spec frame:** no matrix cell overflows.
- **Components page:** the row links to `Spec: TimePicker`, Drawn, 63 of 91.

Contrast in the four Semantic modes:
- **Values:** `text/primary` on `bg/surface`, 13.5:1 and up.
- **Empty segments and the colons:** `text/tertiary`, 4.7:1 and up.
- **The focused segment:** `text/on-brand` on `bg/brand`, 6.1:1 and up.
- **The wheel rows:** on the band, 13.5:1 and up; a neighbour row at 68%, 5.0:1 and up.
- **The focus ring:** `border/focus`, 4.2:1 and up.
- **The error edge:** `border/danger`, 5.1:1 and up.

The field's resting edge is `border/neutral-strong`, 4.70:1 on the surface in the light themes, as Input draws it (ADR-0262).

Not checked: a pixel comparison with Storybook.

Code Connect reads back as `TimePicker` at `packages/components/src/molecules/TimePicker/TimePicker.tsx`, sampled on three variants (the 144-variant set is read in samples): the default; `size=lg, state=error-focus, filled=true, hourCycle=24, showSeconds=true`; and `size=sm, state=disabled, filled=true, hourCycle=12, showSeconds=false`. The clock glyph reads as `Icon`. `.TimePicker.Wheels` is hidden, so it is not published and has no mapping of its own. Approved by the maintainer 2026-12-03.
