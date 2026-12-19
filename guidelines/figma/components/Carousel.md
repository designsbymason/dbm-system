# Carousel in Figma

**What is drawn.** One public component set on the Media page, `Carousel`, with 43 variants. An open container ([ADR-0252](../../adr/0252-a-component-that-holds-other-components-in-the-users-own-arrangement-is-drawn-for-its-own-visuals-with-one-example-and-a-recipe-over-a-fixed-pre-composed-arrangement-or-no-drawing-at-all.md)). Size `md` only.

The variants are `orientation` (`horizontal`, `vertical`), `controls` (`auto`, `bar`, `hidden`), `indicators` (`dots`, `outlined`, `bars`, `false`) and `indicatorsPlacement` (`below`, `overlay`) at the default `state`, which is 42 (indicators `false` is drawn once), plus `state=focus` at the default structure. The slides are a `slides` slot holding one `Image` as the default content, with `Image` and `Card` as preferred values. The pause toggle is the `autoPlay` boolean. The Previous, Next and AutoPlayToggle `IconButton` instances and the `Indicators` instance are exposed, so their glyph, size, state and look are set on an instance of the carousel.

## Decisions

All were the plan's recommendations, agreed with the maintainer 2026-12-06.

- **Neutral buttons by overrides.** The code draws the buttons with `tone="neutral"`, and `IconButton` draws the brand tone only, so each nested button has its fill (primary, over the slides) or its stroke (secondary, in the bar and for the toggle) bound to the neutral variable and its icon tone set to match. A hover on an instance shows the brand colour.
- **`size` md only** (`fixed` in the map, a recipe for `xs`, `sm`, `lg` and `xl`): it changes only the nested buttons and indicators.
- **`controls=auto` is the overlay buttons.** `overlay` is the same drawing and a recipe; below 640 px the code hides the `auto` buttons, which is `controls=hidden` on a phone.
- **`state` draws the focus ring only,** an absolutely positioned frame with a 2 px `border/focus` stroke inside the edge of the slides; hover and press belong to the nested buttons, so the set has no interactions.
- **The bar shows only when it holds something.** It is hidden by the variant when it would be empty, and a hidden bar takes the `autoPlay` boolean so the pause toggle can still appear.
- **The bar follows the code's layout.** With the indicators in the bar they fill it and centre their steps, so Previous sits at the start and Next at the end with the pause toggle beside Next; with no indicators in the bar the buttons and the toggle sit together in the middle.
- **`Carousel.Slide` is a recipe,** a frame in the slot with no visuals of its own.
- **The default slide is the `Image` fallback placeholder,** which is light enough for the neutral buttons over it to show.

## Differences from the code

See `deviations` in the map:
- the open-container structure and the `Carousel.Slide` recipe;
- `controls=auto` drawn as the overlay buttons from 640 px up;
- `indicators=false` drawn once;
- the neutral buttons by override;
- the fallback placeholder as the default slide;
- the pause toggle as a boolean;
- `state` as the focus ring only.

## Not drawn

- sizes `xs`, `sm`, `lg` and `xl`, and `controls=overlay` (the same as `auto`);
- `slidesPerView`, `gap`, `align=center`, `peek` and `effect`, which are the arrangement of the slides in the slot, each with a recipe;
- every behaviour prop: `loop`, `lazy`, `slidesPerMove`, `autoHeight`, `value`, `defaultValue`, `onValueChange`, `controllerRef`, `announce`, `formatNumber`, `labels`, `mouseDrag`, `edgeResistance`, `repeatOnHold` and `dir`.

Each has a recipe or a note in the spec frame.

## Review

Drawn and reviewed 2026-12-06. The review's four findings are fixed: a cut-off first-column cell in the spec frame's Properties table, the Tokens used rows (they list only what the set binds), the anatomy line for the default slide, and the bar layout with the pause toggle. The spec frame's props link is one underlined link over the whole line. Approved by the maintainer 2026-12-06.

**Code Connect.** `Carousel` is mapped to `packages/components/src/organisms/Carousel/Carousel.tsx` (name `Carousel`), read back with `get_code_connect_map` on all 43 variants. 53 of 64 props in code (on `Carousel` and its five parts) are not modelled, and each part's are named in the spec frame.
