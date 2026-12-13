# Button in Figma

**What is drawn.** 200 variants: five variants in the brand tone, four sizes (`sm`, `md`, `lg`, `xl`), five states (default, hover, focus, disabled, loading) at every size, and `rounded` off or on. Optional leading and trailing icons, and a label. The neutral tone and `xs` are in the code and are not drawn. The first component drawn, as the pilot.

## Decisions

- **Coverage: widened and narrowed.** Button is the most used component, so every state is drawn at every drawn size, with `rounded` off and on, and `xl` is kept because it is a real size (a hero call to action). The neutral tone and `xs` are not drawn: the map lists them as undrawn, each with a recipe, and the spec frame's "In code, not drawn" section shows it ([ADR-0242](../../adr/0242-a-component-set-draws-a-core-of-values-with-every-state-at-every-drawn-size-and-documents-the-rest-over-drawing-every-combination-of-every-value.md)). 200 variants.

- **Every variant is the same height.** The code's `secondary` border added 2 px to its height, so its block padding gives one border width back (`calc()` in the CSS). Figma draws that padding as the number (7, 11, 15), unbound, the only unbound values in the set. The fix was made in code first ([review file](../../component-reviews/Button.md)) and the set follows it.
- **`rounded` is a variant property,** not a boolean: it changes the corner radius, and a boolean property can only show or hide a layer ([ADR-0242](../../adr/0242-a-component-set-draws-a-core-of-values-with-every-state-at-every-drawn-size-and-documents-the-rest-over-drawing-every-combination-of-every-value.md)).
- **An icon is an `Icon` instance, with no swap property.** A swap property has one default for the whole set, so every variant would share one icon colour. The icon is shown by a boolean; its `size` and `tone` are set per variant on the nested `Icon` and its glyph by `name` on the exposed `Glyph` ([ADR-0251](../../adr/0251-icon-is-one-component-over-a-single-glyph-set-with-the-glyph-and-weight-on-a-hidden-set-and-the-size-and-tone-on-the-wrapper-over-a-component-set-for-every-glyph.md)).
- **Loading uses the Spinner set.** The loading state nests a `Spinner` instance (size `xs`, `sm`, `md` or `lg` at the button's `sm`, `md`, `lg` or `xl`, tone `on-brand`, `brand` or `on-danger` to match the label, 80% opacity as in the code) in place of a hand-drawn ellipse, centred over the label, which is hidden (opacity 0) so the variant is the size of its `default` one, so the ring is the same shape as the Spinner's everywhere. The sizes and the buttons' own sizes did not change.
- **The focus ring is a layer.** An absolute 2 px frame outside the edge, shown only in the focus variants, so the ring does not change the size.
- **The default is the top-left cell:** `size=md` first, so Figma takes the code's defaults ([plan §6](../01-plan.md)).

## Differences from the code

In the code a loading button with an icon draws the spinner in the icon's place and keeps the label; the loading variants draw no icon layers, so turning an icon on there changes nothing. The spec frame says so.

See also `deviations` in the map: `destructive` ignores the tone and only the brand tone is drawn, `rounded` is a variant, and `fullWidth` is set by making the instance fill its container.

## Not drawn

`loadingText`, `fullWidth` and `asChild`, and the passthrough props.

## Review

2026-11-22 (second, after the coverage rule and the trims to 200 variants): re-reviewed with no findings. Checked: every combination of the drawn values present, the defaults and the top-left cell, binding (only the derived secondary padding unbound), a uniform height at each size, spacing and icon tones against the code, the spec frame and its new In code, not drawn section against the map, links and the Components row.

2026-11-22: reviewed; the `size` default (was `xs`, now `md`), a clipped Properties cell, the set's grid layout, a matrix header row and a Type row in Tokens used were fixed. Approved by the maintainer 2026-11-23.

2026-11-23 (later): the loading ring was moved from a hand-drawn ellipse to the Spinner set (40 variants), at the maintainer's direction. Checked afterwards: no ellipse left in the set, every loading variant the same width and height as before, the tone and size per variant, and the spec frame's Built from line and Opacity row. Re-review is not needed for anything else.

2026-11-28 (the maintainer's direction, not a reopened review): prototype interactions: the `default` variants change to their `hover` variant while hovering (120 ms, the code's fast motion on its standard easing). Read back; not played, since the API cannot run a prototype.

2026-12-02 (the maintainer's change, not a reopened review): the one-value `tone` property is dropped from the set ([ADR-0253](../../adr/0253-a-property-drawn-at-one-value-is-not-a-figma-property-and-stays-in-the-map-as-fixed-over-a-one-value-variant-property.md)): every variant name lost `tone=brand`, the spec frame's Properties row reads `brand only (not a Figma property)`, and the map keeps `tone` as `fixed`; node ids, instances and Code Connect are unchanged.

2026-12-13 (the maintainer's direction, not a reopened review): the 40 loading variants follow the code's new loading layout (the spinner centred over a hidden label, so each is the size of its default), and two spec frame notes were reworded. Checked: all 40 match their default variant's width and height, and the spinner is centred.
