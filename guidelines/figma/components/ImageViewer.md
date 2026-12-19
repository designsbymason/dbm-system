# ImageViewer in Figma

**What is drawn.** One public component set on the Media page, `ImageViewer`, with 15 variants, and two parts in the same Section: the public `ImageViewerButton` (8 variants) and the hidden `.ImageViewer.Thumbnail` (6). A fixed-anatomy organism (its only open area is the `actions` slot), drawn as a static open state in two layouts: `platform=desktop` at 960 by 640 with a minimum width of 360, and `platform=mobile` at 375 by 812 with a minimum width of 320 (the phone layout of [ADR-0259](../../adr/0259-imageviewer-draws-a-compact-layout-with-its-chrome-over-a-full-bleed-picture-below-a-container-width-and-draws-its-chip-groups-twice-over-reserved-rows-a-window-step-or-a-measured-toolbar.md)).

The set's variants are `inline` (`false`, `true`) and `controls` (`auto`, `hidden`) at the default `state`, which is 4, plus `state=loading` and `state=failed` at `inline=false, controls=auto` and `state=focus` at `inline=true, controls=auto`: 7 for each `platform` (`desktop`, `mobile`), and `state=more` at `platform=mobile, inline=false, controls=auto` for the open More row, 15 in all. The counter, caption, thumbnails, rotate, flip, full screen and pause button are booleans (`counter`, `captions`, `thumbnails`, `rotatable`, `flippable`, `fullscreenButton`, `autoPlay`), the counter text and the caption are text properties, and `actions` is a slot with `ImageViewerButton` as its preferred value. The `Image`, the `ZoomValue` chip and the five `Thumbnail` instances are exposed.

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
- **Default size 960 by 640, minimum width 360.** On the desktop toolbar only the `Tools` frame wraps (the zoom, rotate, flip and full screen chips and the `actions` slot), so the pause chip and close keep the top row and the counter stays level with it, as the code does; the picture fills the stage width (capped at 720); a width under the code's step is drawn with `platform=mobile` instead.
- **`platform` (2026-12-06, the phone layout of ADR-0259).** A shape change at a breakpoint with no Figma-native switch gets a variant property named `platform` (the rules' §4, since no code prop is a two-value switch: `compactBelow` picks the step). `desktop` is the default and the top-left cell; `mobile` maps to the code's default step, `sm`, and `md`, `lg` and `never` are recipes in the map's `undrawn`.
- **The mobile anatomy is the code's.** The `Stage` fills the panel, the `Image` fills its width, and over it, absolute, a `Toolbar` (counter, pause, close; no close at `inline=true`) and a `Dock` (the `BottomBar`: zoom out, the exposed `ZoomValue`, zoom in, rotate, full screen and a More chip, then the hidden `MoreRow`, then the `Footer`, whose thumbnails lie on a `Backdrop/60` band). The arrows sit at the middle of the panel (the code moves them under the top bar when the viewer is short). The same layers carry the same property bindings as desktop, so a text, boolean or slot property is one property across both platforms; the `actions` slot sits in the `MoreRow`.
- **`state=more` is a state,** drawn once, at `inline=false, controls=auto`, so a designer can fill and see the `actions` slot and the 1:1, rotate-back and flip chips. In code it is a disclosure; the `more` chip is an `ImageViewerButton` with the `DotsThree` glyph.
- **No device chrome.** The phone frame is 375 by 812 with no status bar, notch or home indicator; the safe-area insets are padding a designer adds (a recipe).

- **The phone bars have `space/3` side padding,** as the code does. Under 360 wide the code tightens the bottom bar (a `space/1` gap, `space/2` padding); a variant cannot change spacing by width, so that is a recipe in the spec frame.

## Differences from the code

See `deviations` in the map:
- the chips are own parts, not `IconButton`;
- the scrim is `Backdrop/80`, not 90;
- the inline surface, the hover chip and the thumbnail band use the primitive `color/neutral/black`, since there is no solid `bg/overlay` variable;
- the caption is `Body/Regular/sm` at a 150% line height where the code uses the snug one;
- the picture is a 16:9 `Image` with its ratio locked, filling the stage width up to 720 px on desktop and the whole panel on mobile, where the code fits an image of any shape;
- `state` is drawn at one structure each, and the strip does not scroll;
- `state=more` is a state, where the code's More row is a disclosure;
- the mobile arrows are centred on the panel, where the code moves them under the top bar on a short viewer;
- `platform=mobile` at `controls=hidden` draws the `actions` slot in the bottom bar itself, where the code shows the actions behind a More chip.

## Not drawn

- zoom, pan, turn, flip and every gesture (recipes in the spec frame);
- a strip longer than five thumbnails;
- one image (the counter, arrows and thumbnails off) is a starter example;
- `compactBelow` other than `sm` (`md`, `lg`, `never`), the floating toolbar of a short viewer (a phone on its side), the safe-area insets, `scrimOpacity` other than 80, `scrimBlur`, `tapToToggleControls` and `dir=rtl`, each a recipe;
- every behaviour prop: `closeOnEscape`, `closeOnOutsideClick`, `closeOnHistoryBack`, `swipeToDismiss`, `doubleClickZoom`, `loop`, `value`, `defaultValue`, `open`, `defaultOpen`, the `on*` handlers, `getOrigin`, `controllerRef`, `labels`, `formatNumber`, `container` and `initialFocus`.

## Review

2026-12-06: drawn (7 variants). 2026-12-06: the phone layout added as `platform` (desktop, mobile) and `state=more`, 15 variants. Reviewed 2026-12-07: no findings. Checked the bindings (no unbound spacing, fill, stroke or radius on any variant), the text styles, the exposed instances, the `DotsThree` More chip, resizing the mobile layout at 320, 480 and 640 px, the grid, the Section bounds, the property defaults, the map and the spec frame (trimmed to the examples that are not redundant). The mobile arrows are centred at the maintainer's direction. Code Connect read back on `ImageViewer` and `ImageViewerButton`. Not checked: the four themes (the stage is dark in every theme) and a screenshot of the spec frame's new matrix rows. Approved by the maintainer 2026-12-07.

2026-12-19 (drift check): the desktop toolbar was restructured with a `Tools` frame, the phone bars' side padding went from `space/4` to `space/3`, and the narrow-phone recipe was added. Checked: the nine spec-frame examples unchanged in content, a 360 wide desktop instance and a 320 wide mobile instance with and without the recipe.
