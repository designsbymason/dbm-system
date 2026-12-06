# ImageViewer in Figma

**What is drawn.** One public component set on the Media page, `ImageViewer`, with 7 variants, and two parts in the same Section: the public `ImageViewerButton` (8 variants) and the hidden `.ImageViewer.Thumbnail` (6). A fixed-anatomy organism (its only open area is the `actions` slot), drawn as a static open state at 960 by 640 with a minimum width of 360.

The set's variants are `inline` (`false`, `true`) and `controls` (`auto`, `hidden`) at the default `state`, which is 4, plus `state=loading` and `state=failed` at `inline=false, controls=auto` and `state=focus` at `inline=true, controls=auto`. The counter, caption, thumbnails, rotate, flip, full screen and pause button are booleans (`counter`, `captions`, `thumbnails`, `rotatable`, `flippable`, `fullscreenButton`, `autoPlay`), the counter text and the caption are text properties, and `actions` is a slot with `ImageViewerButton` as its preferred value. The `Image`, the `ZoomValue` chip and the five `Thumbnail` instances are exposed.

`ImageViewerButton` has `content` (`icon`, `text`) and `state` (`default`, `hover`, `focus`, `unavailable`), a `label` text property for the text kind and an exposed `Icon` for the glyph. `.ImageViewer.Thumbnail` has `current` (`false`, `true`) and `state` (`default`, `hover`, `focus`). Both have the 120 ms hover interaction.

## Decisions

All were the plan's recommendations, agreed with the maintainer 2026-12-06, except the scrim, which the maintainer changed to `Backdrop/80`.

- **Own chips, not `IconButton`.** The code's viewer draws its own fixed dark controls (ADR-0150): 44 px (`image-viewer/control-size`), `radius/full`, over `Backdrop/80`, white glyphs. `IconButton` has no 44 px or dark-chip form, so `ImageViewerButton` is a new part. It is public because the code exports `ImageViewerButton` for the `actions` slot and a designer needs to find it.
- **The thumbnail is hidden** (`.ImageViewer.Thumbnail`): nobody places one on its own; the strip shows five and `current` is set on the exposed instances.
- **The scrim is `Backdrop/80`,** not the code's default of 90: there is no `Backdrop/90` style or `bg/overlay-90` variable, and the maintainer chose to draw at 80 over making one by hand. `scrimOpacity` is a recipe.
- **`state` draws what the code has:** `loading` and `failed` (the Spinner, or the glyph, message and Retry chip) at the default structure, and `focus` at `inline=true` only, because the full-screen panel has `outline: none`. Hover and unavailable belong to the chips and thumbnails.
- **`controls=hidden` omits layers, not hides them,** so `rotatable`, `flippable` and `fullscreenButton` act in `auto` only.
- **The zoom text is the exposed `ZoomValue`,** not a text property, because a text property cannot reach text inside a nested instance.
- **The focus ring of a thumbnail is outside it,** two frames (a 4 px band of `color/neutral/black`, then a 2 px `border/white` ring), as the code does with a box shadow and an outline.
- **Default size 960 by 640, minimum width 360.** The toolbar's end side wraps, and the picture fills the stage width (capped at 720) so a phone shows it whole; the starter examples show 360 and 375 by 812. The code has no phone rule, so on a phone the close chip can land alone on the third toolbar row, as it does in code.

## Differences from the code

See `deviations` in the map:
- the chips are own parts, not `IconButton`;
- the scrim is `Backdrop/80`, not 90;
- the inline surface, the hover chip and the thumbnail band use the primitive `color/neutral/black`, since there is no solid `bg/overlay` variable;
- the caption is `Body/Regular/sm` at a 150% line height where the code uses the snug one;
- the picture is a 16:9 `Image` with its ratio locked, filling the stage width up to 720 px, where the code fits an image of any shape;
- `state` is drawn at one structure each, and the strip does not scroll.

## Not drawn

- zoom, pan, turn, flip and every gesture (recipes in the spec frame);
- a strip longer than five thumbnails;
- one image (the counter, arrows and thumbnails off) is a starter example;
- `scrimOpacity` other than 80, `scrimBlur`, `tapToToggleControls` and `dir=rtl`, each a recipe;
- every behaviour prop: `closeOnEscape`, `closeOnOutsideClick`, `closeOnHistoryBack`, `swipeToDismiss`, `doubleClickZoom`, `loop`, `value`, `defaultValue`, `open`, `defaultOpen`, the `on*` handlers, `getOrigin`, `controllerRef`, `labels`, `formatNumber`, `container` and `initialFocus`.

## Review

Not yet reviewed (drawn 2026-12-06).
