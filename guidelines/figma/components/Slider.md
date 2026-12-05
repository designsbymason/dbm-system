# Slider in Figma

**What is drawn.** 36 variants on the Inputs page: three sizes (`md`, `sm`, `lg`), six states (`default`, `hover`, `focus`, `error`, `error-focus`, `disabled`) and two orientations (`horizontal`, `vertical`), with the fill at 50 per cent. Four booleans show the value label, the min and max labels, the tick marks and a value tooltip, and three text properties hold the value, min and max text. The thumb is a hidden `.Slider.Thumb` part of 15 variants (3 sizes, and the states `default`, `hover`, `focus`, `error` and `error-focus`) in the same Section, and the tooltip is an exposed `Tooltip` instance. A horizontal slider is 320 px wide and resizes (a minimum of 120 px); a vertical one is 192 px tall. The eighteenth molecule built from instances of atoms and the first of batch C.

## Decisions

- **The thumb is a hidden part,** named with a leading period as `.PinInput.Cell` is, so RangeSlider (next in the build order) can use two of them in different states. Each Slider variant holds a thumb instance already set to its size and state ([01-plan.md](../01-plan.md) §6 item 14).
- **The fill is a fixed 50 per cent.** `value` is a number, which the rules do not model ([02-component-rules.md](../02-component-rules.md) §2); the Range scales with the Track and the Thumb is centre-constrained, so a resized instance keeps both at the middle. Another value is a recipe.
- **Vertical is drawn at all six states** (the maintainer's decision at plan time, 2026-11-29), not the default state only that a structure variant gets under [ADR-0242](../../adr/0242-a-component-set-draws-a-core-of-values-with-every-state-at-every-drawn-size-and-documents-the-rest-over-drawing-every-combination-of-every-value.md), so the set is 36 variants, far under the budget. The vertical column is 192 px tall, the code's own documented example, with the control's 128 px minimum (`space/32`) bound.
- **`hover` and `focus` are the thumb's states,** as in the code: `hover` takes `Elevation/light/md`, `focus` a 2 px `border/focus` ring at a `space/1` gap drawn as a layer outside the thumb. `error` and `error-focus` turn the Range to `bg/danger` and the thumb's edge to `border/danger`. `disabled` dims the control only, to 40 per cent, as the code dims the root and not the labels.
- **The labels are text properties** (`valueText`, `minText`, `maxText`), because the on-screen text is a property under the rules; a hidden Value sizer bound to `valueText` sits at the end of the min and max row, so the max label lines up with the end of the track whatever the width of the value, as the code reserves it.
- **The value tooltip is an exposed `Tooltip` instance** (side top, right when vertical) shown by `showValueTooltip` in any state, so its content is set on the Slider instance. The code shows it only on hover, drag or focus.
- **The ticks are a row of five slots** with the first and last empty, so the three dots sit at a quarter, a half and three quarters as the code places them (min and max get none), and the row overhangs the track by half a dot so the end slots are centred on its ends.
- **No new text style or token:** the value is `Body/Regular/sm` (`Body/Regular/base` at `lg`) in `text/secondary`, the min and max labels `Body/Regular/xs` in `text/tertiary`.
- **Interactions:** the six `default` variants change to their `hover` variant while hovering, as the other sets with a `state` property do.

## Differences from the code

See `deviations` in the map: the fixed fill, the thumb part, the tooltip in any state, the labels as text properties with a sizer, the vertical labels in the layout flow, with every row `space/1` apart, the ticks, the derived numbers left unbound, and what is not drawn.

## Not drawn

`xs` and `xl`, a fill other than 50 per cent, `inverted`, right-to-left, a tick interval other than a quarter, the dark shadow, the 24 px target, hover on `error` and `disabled`, and a disabled slider in error. Each has a recipe in the spec frame's "In code, not drawn" section.

## Review

2026-11-29: reviewed, with no blocking findings, and two small ones fixed: the 72 empty tick spacers' corner radius is now bound to `radius/full`, and the map and this file now say the vertical rows are all `space/1` apart where the code puts the value `space/2` below the control. Checked: bindings on all 576 layers of the 36 variants and the 15-variant thumb part (every text on a text style), the nested instances (the tooltip exposed, the thumb set by variant), the property names, values and defaults against the code, resizing at 120, 200 and 900 px wide and 128 and 400 px tall, text contrast in the four Semantic modes (4.7:1 or more), the six hover interactions, the sizes against the CSS (thumb 16, 20 and 24 px, track 6, 8 and 12 px, ticks 0.6 times the track), the spec frame (46 instances from the set, Tokens used equal to the set's bindings, 19 of 30 props not modelled, links) and the Components row. Not checked: a pixel comparison with Storybook, a dark-theme render of every variant, a played prototype, and Code Connect on the other 34 variants. Code Connect reads back as `Slider` at its source path (`packages/components/src/molecules/Slider/Slider.tsx`) on the default variant and on a vertical `lg` disabled one (the hidden thumb part has no mapping, being no code component). Approved by the maintainer 2026-11-29.
