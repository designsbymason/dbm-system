# Icon in Figma

**What is drawn.** One public component set, `Icon`, on the Media page: 119 variants, seven sizes (`md`, `xs`, `sm`, `lg`, `xl`, `2xl`, `3xl`, 12 to 48 px, bound to the `icon-size` variables) at 17 tones. Each variant holds an exposed `Glyph` instance of the hidden `.IconSet` on the Icons page: 174 variants, the 58 Phosphor glyphs the components use in three weights (`bold`, the default, `regular` and `fill`), with `name` and `weight` as variant properties. An `Icon` instance therefore shows `size` and `tone`, and the nested `name` and `weight`, in one panel. The spec frame, `Spec: Icon`, is in the `Icon` Section of the Media page above the set and shows the weights, the tones, the seven sizes and a flipped glyph as instances of `Icon`.

This replaced the 58 component sets `Icon/<Name>` of 51 variants each ([ADR-0238](../../adr/0238-an-icon-set-has-a-tone-variant-over-a-contextual-colour-collection-an-overridden-fill-or-a-mask.md)) under [ADR-0251](../../adr/0251-icon-is-one-component-over-a-single-glyph-set-with-the-glyph-and-weight-on-a-hidden-set-and-the-size-and-tone-on-the-wrapper-over-a-component-set-for-every-glyph.md). Every icon in the components, the spec frames and the Icons page was moved to an `Icon` instance, and the 58 old sets were deleted (2026-11-29).

## Decisions

- **One component over one glyph set.** A glyph is chosen by name on the exposed `Glyph` instance, so a new glyph is three variants and a `name` value in `.IconSet`, not a new 51-variant set, and the file's `Icon` matches the code's one `Icon`.
- **The tone is a fill override on the Glyph's vector.** Tried on three variants, changing the glyph's `name` or `weight`, the tone, and the size kept the fill each time, because every glyph variant has one layer named `Vector` and Figma matches the override across a change of variant. A glyph added to `.IconSet` must keep one layer named `Vector`, and the sync script's `07-iconset` payload reports one that does not.
- **`size` is a variant,** not an instance resize, and both the variant and its Glyph are bound to the `icon-size` variable (the height; the aspect ratio is locked, so the width follows). The default is `md`, the code's, and the options run `md` first.
- **`mirrored` stays a recipe:** flip the instance horizontally.
- **`tone` draws all 17,** the code's `IconTone`, so any component can nest an icon without a recipe; `default` is how the file draws an icon with no tone, which in code inherits the surrounding colour.
- **The hidden `.IconSet` stays on the Icons page** as the glyph library, laid out as a grid with its names, and its `name` options are alphabetical, ignoring case.
- **Adding a glyph** is the sync script's `07-iconset` payload plus one manual step. The payload adds the three variants of a glyph the set lacks and leaves the others alone, lays the grid out in alphabetical order, ignoring case, and adds (or removes) the name's label in the `Matrix labels (.IconSet)` frame. The `name` options still take the glyph at the end until they are reordered by renaming every `name` value out with a trailing underscore in one call and back in order in a second. Tried 2026-11-30 with a test glyph that was then removed: no `Icon` instance, node id or Code Connect mapping changed (280 instance values compared before and after, none different), and the tone fill held when the new glyph and its fill weight were set on an instance.
- **The on- tones and `white` are shown on tiles of their fill,** and `white` on `bg/overlay-80`: it has no fixed surface and is for fills that are dark in every theme, such as a scrim.

## Differences from the code

See `deviations` in the map: one set with a Glyph instance in place of an icon component, `tone=default` for no tone, the tone as a fill that survives a change of glyph, mirroring as a flip, and only the 58 glyphs the components use.

## Not drawn

The `thin`, `light` and `duotone` weights, a glyph the components do not use, and a mirrored icon as a property. Each has a recipe in the spec frame's "In code, not drawn" section.

## Review

Rebuilt 2026-11-29 from the 58 per-glyph sets at the maintainer's direction (the earlier version was reviewed and approved 2026-11-26) and reviewed again 2026-11-30, with no findings. Checked: the 119 variants (unique names, `size=md, tone=default` as the top-left cell, both properties' options and defaults), the height of every variant and its Glyph bound to the matching `icon-size` variable, every Glyph exposed with one `Vector` layer filled with the variant's `icon/<tone>` variable, the description and the Storybook link, and every `Icon` instance on the Inputs, Data Display, Feedback, Media, Typography, Navigation and Spec frame pages (about 3,350, none an old `Icon/*` instance, none visible with the wrong tone fill, none with an unbound size); icons hidden by a boolean cannot be read from outside, and each was checked while shown when it was moved. The 58 old sets were deleted and the Icons page rebuilt on `Icon`. Not checked: a dark render of every tone, a played prototype, and the four themes' contrast of the tones on their tiles (unchanged from the first review). Code Connect reads back as `Icon` at its source path (`packages/components/src/atoms/Icon/Icon.tsx`) on all 119 variants. Approved by the maintainer 2026-11-30.
