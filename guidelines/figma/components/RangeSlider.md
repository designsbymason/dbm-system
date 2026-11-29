# RangeSlider in Figma

**What is drawn.** 36 variants on the Inputs page, the same matrix as [Slider](./Slider.md): three sizes (`md`, `sm`, `lg`), six states (`default`, `hover`, `focus`, `error`, `error-focus`, `disabled`) and two orientations (`horizontal`, `vertical`), with the range at 25 to 75 per cent. Four booleans show the range text, the min and max labels, the tick marks and a tooltip on each thumb, and three text properties hold the range, min and max text. Each thumb is an exposed `.Slider/Thumb` instance (the part drawn for Slider) and each tooltip an exposed `Tooltip` instance. A horizontal slider is 320 px wide and resizes (a minimum of 120 px); a vertical one is 192 px tall. The nineteenth molecule built from instances of atoms and the second of batch C.

## Decisions

- **It reuses Slider's layout and thumb,** as the code reuses Slider's stylesheet and layout: the same rows, sizes, states, labels, ticks and sizer, with a second thumb and the stretch between the thumbs filled. No new part, token or text style.
- **The minimum thumb carries `hover` and `focus`.** Focus lands on it first and `autoFocus` targets it. Both thumbs are exposed, so a designer sets either thumb's state on the instance; the maximum thumb is `default`, or `error` in the error states.
- **The range is a fixed 25 to 75 per cent.** `value` is a pair of numbers, which the rules do not model ([02-component-rules.md](../02-component-rules.md) §2); the symmetric span keeps its place when an instance is resized. Another range is a recipe.
- **The thumbs sit in a `Thumbs` frame** with no fill, the size of the Range and scaled with it, each pinned to one end (left and right, or bottom and top when vertical), so resizing an instance keeps both thumbs on the ends of the fill, and the tooltips ride with them. The ticks are a separate row between the Range and the Thumbs so the dots show over the fill and under the thumbs.
- **Vertical is drawn at all six states,** as Slider's, so the two stay alike ([ADR-0242](../../adr/0242-a-component-set-draws-a-core-of-values-with-every-state-at-every-drawn-size-and-documents-the-rest-over-drawing-every-combination-of-every-value.md) would give a structure variant the default state only); 36 variants are far under the budget. The maximum thumb is at the top.
- **The two tooltips show together** from one `showValueTooltip` boolean, each with its content set on its exposed instance.
- **`valueText` is "20 – 80"** with an en dash and maps to `labels`, since the code's range text is `labels.range` or the two numbers through `formatNumber`. A hidden Value sizer bound to `valueText` keeps the max label at the end of the track, as the code reserves the width of the widest range.
- **Interactions:** the six `default` variants change to their `hover` variant while hovering, as in the other sets with a `state` property.

## Differences from the code

See `deviations` in the map: the fixed range, the thumbs as exposed parts with the minimum carrying the states, the tooltips in any state, the labels as text properties with a sizer, the vertical labels in the layout flow, the ticks, the derived numbers left unbound, and what is not drawn.

## Not drawn

`xs` and `xl`, a range other than 25 to 75 per cent, thumbs close together, `minStepsBetweenThumbs`, `inverted`, right-to-left, a tick interval other than a quarter, the dark shadow, the 24 px target, hover on `error` and `disabled`, and a disabled slider in error. Each has a recipe in the spec frame's "In code, not drawn" section.

## Review

2026-11-29: reviewed, with no blocking findings, and one wording item fixed: the Properties rows for the two thumbs now say that `value` is not modelled, as the not-modelled line does. Checked: bindings on all 684 layers of the 36 variants (the Value sizer's opacity of 0 is the one unbound value, as in Slider), every text on a text style, the four exposed nested instances, the property names, values and defaults, the thumb states per variant (the minimum thumb carries `hover`, `focus` and `error`, the maximum is `default` or `error`), resizing at 120, 200 and 900 px wide and 128 and 400 px tall with both thumbs staying on the ends of the range, text contrast in the four Semantic modes (4.7:1 or more), the six hover interactions, the spec frame (46 instances from the set, 20 of 31 props not modelled, links), the Section fill, the Section's place in the row and the Components row and count. Not checked: a pixel comparison with Storybook, a dark-theme render of every variant, a played prototype, and Code Connect on the other 34 variants. Code Connect reads back as `RangeSlider` at its source path (`packages/components/src/molecules/RangeSlider/RangeSlider.tsx`) on the default variant and on a vertical `lg` disabled one (the hidden thumb part is Slider's and has no mapping). Approved by the maintainer 2026-11-29.
