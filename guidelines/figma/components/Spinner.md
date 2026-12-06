# Spinner in Figma

**What is drawn.** 64 variants: 16 tones and four sizes (`xs`, `sm`, `md`, `lg`). A ring of 12, 16, 20 or 24 px, drawn still. There are no states and no booleans. It lives on the Feedback page, which this build created.

## Decisions

- **Coverage: 16 of the Icon's 17 tones, a widening of the defaults.** A spinner takes its colour from where it sits, not from a status: `Switch` uses `secondary`, a filled `Button` uses `on-brand`, a danger one `on-danger`. The Icon draws 17 tones ([ADR-0251](../../adr/0251-icon-is-one-component-over-a-single-glyph-set-with-the-glyph-and-weight-on-a-hidden-set-and-the-size-and-tone-on-the-wrapper-over-a-component-set-for-every-glyph.md)) and the spinner draws 16 of them, so all but `on-neutral` can be nested without a recipe. 64 variants is far under the budget. `on-neutral` is undrawn: it is the same colour as `on-brand` in all four themes, so a spinner on a neutral fill takes `on-brand`. Sizes are the defaults plus `xs` (`xs`, `sm`, `md`, `lg`, with `xl` undrawn): the `sm` Switch nests a 12 px spinner, which an instance of a larger size cannot be scaled down to, since the ring is a path in a fixed frame; `xs` was added to the set after Switch was planned ([ADR-0242](../../adr/0242-a-component-set-draws-a-core-of-values-with-every-state-at-every-drawn-size-and-documents-the-rest-over-drawing-every-combination-of-every-value.md)).
- **The ring is a stroked path, not an ellipse arc.** The CSS is a 2 px border with the top edge transparent, which is a three-quarter ring with a 90° gap at the top. An ellipse with `arcData` was tried first and rendered only the top quarter whatever the angles were set to, and its inner radius cannot be bound. An open path of three cubic Bézier segments in a square frame, stroked 2 px, draws the right shape and its stroke width binds to `border-width/2`; the stroke colour binds to the tone's `icon/*` variable.
- **The ring is not animated.** The motion is documented in the spec frame (and on the Foundations Motion section); a designer who wants a turning look rotates an instance by hand.
- **The `on-*` tones and `white` are shown on tiles** of their fill in the spec frame's matrix (`bg/brand`, `bg/danger` and so on, with `white` on `bg/brand`), because they are invisible on the white matrix. The set itself is only the ring.
- **`label` is not modelled:** it makes the spinner a status region and has no visual.

## Differences from the code

See `deviations` in the map: the inherited colour drawn as `default`, the still ring, the path and its derived radius, and `label`.

## Not drawn

`size` `xl`, `tone` `on-neutral`, and the rotation.

## Review

2026-11-23: reviewed with no findings. Checked: all 48 combinations and the axis order, the default `tone=default, size=md` as the top-left cell, every ring's stroke colour bound to its own tone's `icon/*` variable (48 of 48), the stroke width and frame size bound (144 layers, none unbound), the three sizes (16, 20, 24 px), the spec frame (instance of the master, every slot filled, all 48 matrix instances of this set, Tokens used equal to what the set binds, the not-modelled names against the manifest), both links, the set's description and documentation link, the `bg/canvas` Section on the new `↳ Feedback` page and the Components row. Two defects found and fixed while building, before the review: the ellipse arc (see Decisions) and a stale layout of the note in the not-drawn table. Not checked: a dark theme render. Approved by the maintainer 2026-11-23.

2026-11-23 (later): `size=xs` added when Switch was planned (16 variants, 64 in all), at the maintainer's direction; its spec frame, the set's description and the map were updated with it. Re-checked the same day with no findings: 64 variants and all 16 tones present at the four sizes, every ring's stroke colour, stroke width and frame size bound (64 of 64), the `xs` spec column with its 16 instances, the sizes row and the not-drawn table, and the set's description.

2026-12-05 (the maintainer's change, not a reopened review): the Menu review found the variants' zero paddings and gaps unbound; all 320 are now bound to `space/0`.
