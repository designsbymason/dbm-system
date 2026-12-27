# DatePicker in Figma

**What is drawn.** One set on the Inputs page.

`DatePicker` has 36 variants:
- sizes `md`, `sm` and `lg`;
- six states (`default`, `hover`, `focus`, `error`, `error-focus`, `disabled`);
- empty or filled with 12/15/2026.

Booleans show the calendar button (`showPicker`), the clear button (`clearable`) and the open panel (`open`); a text property, `separator`, sets the character between the segments. The first organism of batch C.

## Decisions

All six were the plan's recommendations, approved by the maintainer 2026-12-06.

- **The field is drawn, not built on Input,** with the same values TimePicker's field uses (the code draws its own box with Input's values, because it is a group of small inputs):
  - `bg/surface` with a `border-width/1` `border/neutral-strong` edge that counts in the size, and `radius/md`;
  - padded `space/3` (`space/4` at `lg`), with the vertical padding the code's `calc()`, one border width less, drawn unbound as Input's is;
  - hover `border/strong`; focus `border/focus` with a `border-width/2` ring inside; error `border/danger`; error-focus with a danger ring; disabled `opacity/40`;
  - 39, 42 and 54 px tall at `sm`, `md` and `lg`, Input's heights. It hugs its segments.
- **The segments** are month, day and year, `space/1` apart, in `Control/Regular/sm`, `base` and `md`, with `/` separators in `text/tertiary`.
  - The month and day are 2.25 digits of the field's font wide and the year 4.25. `date-picker/segment-width` and `year-width` are in `ch`, which Figma cannot express, so the widths are numbers measured from the font: 24, 24 and 26.1 px (a segment is at least 24 px wide, 2026-12-26, bound to `space/6`), and 34, 40.8 and 49.3 px. The focused segment is drawn 24 px tall, overflowing its row so the field keeps its height.
  - Empty, each shows `––` (the year `––––`) in `text/tertiary`.
  - The focus variants show the month segment on `bg/brand` in `text/on-brand`.
- **`separator` is a text property,** bound to both separator layers, with the default `/`.
- **The segments hug,** so with `showPicker` off the field hugs the segments (the maintainer's change, 2026-12-06). The code's segments area grows when the field is given a width; for that, set `Segments` to fill.
- **The buttons** are local frames holding an `Icon`, as in the code: X (clear) and CalendarBlank, at the field's size in tone `default`, padded `space/2` with `radius/full`. They are drawn as tall as the text so the field keeps Input's height. The clear button exists only on filled variants.
- **The open panel is a boolean,** `open`, that shows the field's own panel frame, drawn absolutely under the field's start, `space/1` below it (the code's 4 px offset), 312 px wide, padded `space/2`, no arrow.
  - It is styled like a Popover (`bg/surface`, a `border/default` edge, `radius/md`, `Elevation/light/md`) but is not a Popover instance: a Popover's side, align and arrow properties do not apply inside the field, and a nested Popover would hide the Calendar's own properties (the maintainer's choice, 2026-12-06).
  - It holds a `Calendar` (single mode, December 2026, the 15th chosen, matching the filled value), exposed on the set, so its mode (range for a `DateRangePicker`), `rounded`, week numbers and today button are set on the field, and a `below` slot under it.
  - Every field size shows the `md` Calendar, as the code does unless `calendarProps` gives another size.
- **`format`, `granularity`, `side`, `align`, `presentation`, `rounded` and `readOnly` are fixed** at `mdy`, `day`, `bottom`, `start`, `anchored`, `false` and `false` ([ADR-0253](../../adr/0253-a-property-drawn-at-one-value-is-not-a-figma-property-and-stays-in-the-map-as-fixed-over-a-one-value-variant-property.md)), each with a recipe. `rounded` is a property of the exposed Calendar.
- **Presets and the unavailable-reason line** go in the `below` slot (it maps `presets`); they are starter examples, since a property cannot bind a layer inside a slot's content. The presets row is tertiary Buttons under a `border/default` line; the code uses `xs` Buttons, which the Button set does not draw, so the example uses `sm`.
- **Interactions:** the 6 `default` variants change to `hover` while hovered.
- **The spec frame** shows:
  - the `md` states, empty and filled;
  - the sizes;
  - six starter examples: open, clearable, presets, the unavailable-reason line, `dmy` and a month field.

## Differences from the code

See `deviations` in the map:
- the field drawn with Input's values;
- the unbound padding;
- the segment widths in pixels;
- the buttons' height;
- the open panel as a boolean, drawn as the field's own frame rather than a Popover so its Calendar is exposed, with the `md` Calendar at every size;
- the one text property for both separators;
- the example value;
- the examples' overrides and the `sm` preset Buttons;
- what is not drawn.

`DateFormat` and `DateGranularity` are declared outside the component's types file, so the map writes their values as `<provided>` with a note.

## Not drawn

The following are not drawn:
- sizes `xs` and `xl`;
- the `dmy` and `ymd` orders (an example for `dmy`);
- month granularity and its months grid (an example of the field only);
- `side` top, `align` center and end, and the full-width panel;
- rounded days;
- read-only;
- the buttons' hover and focus;
- `formatNumber` and translated labels.

Each has a recipe in the spec frame.

## Review

2026-12-06: reviewed. These findings were fixed:
- **A stale heading** in the spec matrix ("12-hour", from TimePicker).
- **The Panel's exposure:** the Popover was exposed, but its side, align and arrow properties do not work inside the field. The maintainer chose an own panel frame with the Calendar exposed and a `below` slot, so the Calendar's properties show on the field (the panel was rebuilt in all 36 variants and the three open examples, and the presets and reason lines are refilled in the slot).
- **The Segments frame** was set to fill, which left empty space after the segments when `showPicker` was off; the maintainer set it back to hug, and the wider-field behaviour is a recipe.
- **The open panel's constraint** was anchored to the end (inherited from TimePicker), so it moved when the field's width changed; it is now anchored to the start.
- **The reason example** had the calendar button hidden by an override from the row it was cloned from; it is on again.
- **The Tokens used spacing row** lacked `space/0` and `popover/max-width`.

Not modelled: `calendarProps` stays there (the checker cannot read its object type); 28 of 47 props in code.

Checked on the set:
- **Bindings:** no unbound fill, stroke, radius, opacity or text style on its 516 layers. The only unbound spacing is the 72 fields' vertical padding, the code's `calc()`.
- **Values:** heights of 39, 42 and 54 px, padding, radius and segment widths against the code.
- **Interactions:** the 6 hover interactions.
- **Themes:** 30 text layers in each of the four modes, none under 4.5:1 (the lowest is 4.7:1, in `purple-light`).
- **Configuration:** the description, documentation link and Section fill bound to `bg/preview`.
- **Components page:** the row links to `Spec: DatePicker`, Drawn, 74 of 87.

Code Connect is mapped by the maintainer once the file is published.

Code Connect reads back as `DatePicker` at `packages/components/src/organisms/DatePicker/DatePicker.tsx`, sampled on three variants (the 36-variant set is read in samples): the default; `size=lg, state=error-focus, filled=true`; and `size=sm, state=disabled, filled=true`. The calendar glyph reads as `Icon`. Approved by the maintainer 2026-12-06.
