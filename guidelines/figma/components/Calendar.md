# Calendar in Figma

**What is drawn.** Two sets on the Inputs page.

`Calendar` has 8 variants at size `md`, for December 2026 with today the 3rd:
- `mode`: `single` (the 15th) or `range` (the 15th to the 19th);
- `captionLayout`: `label` or `dropdown`;
- square or `rounded`.

Booleans show the week numbers, the legend and a footer with Today and Clear. Each variant holds 42 days, which are selected inside the instance rather than exposed.

The day is a hidden part of 48 variants, `.Calendar.Day`: eight kinds, three states, square or rounded, with a number and a marker dot. The last component of batch G.

## Decisions

- **Size `md` only,** at the maintainer's direction (56 variants rather than 168): the cost is the 42-day grid, and DatePicker can be planned to the same size. `size` is `fixed` ([ADR-0253](../../adr/0253-a-property-drawn-at-one-value-is-not-a-figma-property-and-stays-in-the-map-as-fixed-over-a-one-value-variant-property.md)), and `xs`, `sm`, `lg` and `xl` are recipes.
- **Pre-composed, with nothing exposed:** the code draws every day itself from the value, so each variant holds the 42 days of December 2026 set to its mode and corners. A day's kind, state, number and marker are set on the day, which a designer selects inside the instance (double-click, or Cmd/Ctrl-click); another month is retyped.
  - The days, month buttons, fields and footer buttons were first exposed, as TableOfContents' entries are. At the maintainer's direction they are not ([01-plan.md](../01-plan.md) §6 item 14): 47 exposed instances each became a section of the properties panel and buried the calendar's own properties.
  - The spec frame's Properties table and the set's description say how to reach them.
- **The day is a hidden part with one `kind`:**
  - `default`, `today`, `outside`, `unavailable`, `selected`, `range-start`, `range-middle` and `range-end`.
  - It covers both a day's place in the value and its own status, which the code works out from the value, today, `min`, `max` and `isDateDisabled`.
  - Separate axes would multiply into combinations the code never shows.
- **What each kind looks like:**
  - each day is a 42 px square (`icon-button/size/md`), its number `Body/Regular/base`, or `Label/base` for today and the chosen days;
  - `today`: a `border-width/1` `border/brand` ring;
  - `selected` and the range ends: `bg/brand` in `text/on-brand`, `bg/brand-hover` on hover;
  - hover: `bg/brand-subtle`, with no hover on an unavailable day;
  - `outside`: `text/tertiary`, `text/secondary` on hover;
  - `unavailable`: `text/disabled`;
  - `range-middle`: on a `bg/brand-subtle-hover` strip, and the range ends carry half of it;
  - focus: a `border-width/2` ring inside, in `icon/on-brand` on a chosen day;
  - the marker is a `space/1` dot.
- **`mode` draws `single` and `range`, and `captionLayout` draws `label` and `dropdown`.** `multiple` and `week` are examples with the days' kinds set, and `views` looks like `label` at rest.
- **The dropdown caption is two Input instances,** drawn as a closed Select draws them (a CaretDown suffix), not Select instances.
  - The Input inside a Select instance keeps its 224 px minimum width, bound to a variable, which an instance cannot override.
  - The two fields share the row equally, where the code splits it 3 to 2, so "2026" fits on one line.
- **The header:** tertiary `md` IconButtons with `CaretLeft` and `CaretRight` in tone `brand` at `sm`, around the semibold caption, `space/2` apart.
- **The weekday row** is `Control/Medium/sm` in `text/secondary` (medium at the tight line height; its own `Components/CalendarWeekday/sm` until 2026-12-05). Its height is the code's `calc()`, 31.33 px, unbound. The week numbers share the style.
- **The legend** is four `space/6` swatches with `Body/Regular/xs` labels, wrapping.
- **The footer** holds tertiary Today and Clear Buttons. `showFooter` is a property the code does not have: in code the footer shows whenever either button is on.
- **Interactions:** the 16 `default` days change to `hover` while hovered.
- **The spec frame** holds:
  - single and range, square and rounded;
  - the dropdown caption;
  - week numbers, legend and footer;
  - the day's kinds by state;
  - five starter examples: multiple, week, markers, unavailable weekends and disabled.

## Differences from the code

See `deviations` in the map:
- the pre-composed month;
- the day's single `kind`;
- the fields drawn as Inputs;
- the strip's halves;
- the weekday row's height;
- `showFooter`;
- the examples;
- what is not drawn.

## Not drawn

The following are not drawn:
- sizes `xs`, `sm`, `lg` and `xl`;
- modes `multiple` and `week` (examples);
- the `views` caption;
- several months;
- another week start;
- hidden outside days and `fixedWeeks`;
- disabled (an example);
- the month change's motion;
- right-to-left.

Each has a recipe in the spec frame.

## Review

2026-12-03: reviewed. Three findings were fixed during the build or the review:
- **The dropdown caption.** It first used Select instances, whose nested Input kept its 224 px minimum width, so the fields overflowed the header and pushed the next-month button out. They are now Input instances drawn as closed Selects.
- **The year field.** At the code's 3:2 split it wrapped "2026" onto two lines, so the two fields now share the row equally.
- **The marker dots.** The 48 dots clipped, and are now unclipped.

Checked on the two sets:
- **Bindings:** no unbound fill, stroke, padding, spacing, radius or text colour on their 1,010 layers, and every text is on a text style.
- **Exposure:** the 42 days, the month buttons, the fields and the footer buttons were exposed in every variant, and were then unexposed at the maintainer's direction (see Decisions); a day's `kind` was set on a throwaway instance by selecting the day.
- **Interactions:** the 16 hover interactions on the `default` days.
- **Defaults:** both match the code's.
- **Size:** 294 by 333 px, the code's seven 42 px days wide.
- **Configuration:** the descriptions and documentation links, the Section fill bound to `bg/preview` between ButtonGroup and Checkbox, 400 px apart, and no visible layer outside it (the hidden legends and footers of the lower variants sit below it).
- **Spec frame:** no matrix cell overflows.
- **Components page:** the row links to `Spec: Calendar`, Drawn, 64 of 91.

Contrast in the four Semantic modes:
- **Days:** `text/primary` on `bg/surface`, 13.5:1 and up.
- **Outside days:** `text/tertiary` on `bg/surface`, 4.7:1 and up; `text/secondary` on the hover fill and the range strip, 6.0:1 and up.
- **Range days:** `text/primary` on the strip, 9.7:1 and up.
- **Chosen days:** `text/on-brand` on `bg/brand` and `bg/brand-hover`, 6.1:1 and up.
- **Today's ring:** `border/brand`, 6.1:1 and up.
- **The focus ring:** `border/focus`, 4.2:1 and up, and `icon/on-brand` on a chosen day, 6.1:1 and up.

Not checked: a pixel comparison with Storybook.

Code Connect reads back as `Calendar` at `packages/components/src/molecules/Calendar/Calendar.tsx` on all 8 variants, with the month buttons as `IconButton`, the caption fields as `Input` and the carets as `Icon`. `.Calendar.Day` is hidden, so it is not published and has no mapping of its own. Approved by the maintainer 2026-12-03.

2026-12-05 (the maintainer's change, not a reopened review): `Components/CalendarWeekday/sm` merged into `Control/Medium/sm` ([ADR-0257](../../adr/0257-control-text-is-a-general-role-in-four-groups-in-figma-over-a-text-style-per-control.md)), with the same values, so nothing looks different; every layer was repointed, and the spec frame and recipes name the new styles. Node ids and Code Connect are unchanged.
