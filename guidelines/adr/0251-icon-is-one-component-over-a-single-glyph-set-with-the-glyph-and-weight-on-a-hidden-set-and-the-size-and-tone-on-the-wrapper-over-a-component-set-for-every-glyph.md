# 0251 — Icon is one component over a single glyph set, with the glyph and weight on a hidden set and the size and tone on the wrapper, over a component set for every glyph

**Status:** Accepted · **Date:** 2026-11-29 · Supersedes [0238](./0238-an-icon-set-has-a-tone-variant-over-a-contextual-colour-collection-an-overridden-fill-or-a-mask.md)

## Context
[ADR-0238](./0238-an-icon-set-has-a-tone-variant-over-a-contextual-colour-collection-an-overridden-fill-or-a-mask.md) drew an icon as a component set per glyph, `Icon/<Name>`, with `weight` and a `tone` of 17 values: 58 sets and 2,958 variants for the glyphs the components use. That works, but it does not scale or stay easy to maintain: a new glyph is a new 51-variant set built by two payloads, 2,593 instances in the file point at 58 different sets, an agent mapping the design to the code meets 58 components for the code's one `Icon`, and the file has no `size` property, so an instance is resized by hand with its width bound to a variable.

A test on the draft showed that the reason 0238 gave for putting the tone in every set, that an overridden fill is lost when the nested icon is changed, does not hold for a change of variant within one set: an exposed nested instance keeps a fill override on its vector across any change of `name` or `weight` (tried on three variants, with the glyph and the weight changed in turn, the tone changed, and the size changed). It holds because every glyph variant has one layer, named `Vector`, so Figma matches the override.

## Decision
Icon is two components. `.IconSet` (hidden) holds every glyph in the three drawn weights, with two variant properties, `name` (one value for each glyph) and `weight` (`bold`, the default, `regular` and `fill`), its vector bound to `icon/default`. `Icon` (public, on the Media page) has `size` (`xs` to `3xl`, bound to the `icon-size` variables) and `tone` (the 17 values of ADR-0238), and each of its variants holds an exposed `.IconSet` instance whose vector fill is the tone's `icon/*` variable. An instance of `Icon` therefore shows `size` and `tone`, and the nested `name` and `weight`, in one panel, and a component that draws an icon nests an `Icon` instance and sets its properties.

`mirrored` stays a flip of the instance, not a property, and `thin`, `light` and `duotone` stay recipes.

## Alternatives considered
- **A component set for every glyph, with the tone in each (ADR-0238).** Rejected: the cost above, and the reason it gave no longer holds.
- **A tone by variable mode.** Rejected: the plan's four-mode limit against 17 tones.
- **An instance-swap property for the glyph.** Rejected: a swap property has one default for the whole set and a swap resets the nested properties, which is what 0238 found; a variant property on one set changes the glyph and keeps the rest.
- **A mask over a colour rectangle.** Rejected, as in 0238: lost on a change of glyph.
- **One set of every property** (`name`, `weight`, `size` and `tone`): over 400,000 variants for 58 glyphs, far past Figma's limit.

## Consequences
- 174 variants in `.IconSet` (58 glyphs, three weights) and 119 in `Icon`, instead of 2,958, and a new glyph is three variants and one `name` value, built by one payload. A glyph with more than one layer would break the override match, so a new glyph is checked for a single `Vector` layer.
- The `name` property is a dropdown of every glyph, which grows with the set.
- `Icon` is a real component set, so the map's `figma.set` equals the component's name and one Code Connect mapping covers it.
- The nested instances of the old sets (about 2,600 in components, overrides and spec frames, and 193 specimens on the Icons page) were replaced by script, in batches and with each icon read back, and the 58 old sets were then deleted. A component that sizes an icon from the text keeps its `font-size` binding on the height, with the nearest `size` variant.
- `guidelines/figma/02-component-rules.md` §2 (the icon row), `04-naming-and-structure.md` and `05-deviations.md` say an icon is an `Icon` instance with `size` and `tone`, and a nested `Glyph` with `name` and `weight`. The sync script's `07-icons` and `08-icon-tones` payloads are gone; `07-iconset` builds the glyph set.

## Related
`guidelines/figma/02-component-rules.md` §2 and `guidelines/figma/04-naming-and-structure.md`; `scripts/figma-sync.mjs`; [ADR-0238](./0238-an-icon-set-has-a-tone-variant-over-a-contextual-colour-collection-an-overridden-fill-or-a-mask.md); `guidelines/figma/components/Icon.md`.
