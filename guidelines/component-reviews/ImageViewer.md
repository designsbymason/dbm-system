# ImageViewer — review findings

**Status:** Finalized 2026-10-31, declared by the maintainer after the final review round below. Open at finalization: Safari, Firefox, a real touch screen, a real full-screen call and a screen-reader pass were not run, and the counter reads "6 / 1" in a right-to-left stage (logical order, drawn from the right).

## What was built

A full-screen viewer for one image or a set ([ADR-0150](../adr/0150-imageviewer-is-a-prop-driven-radix-dialog-over-an-images-array-with-its-own-single-stage-and-fixed-dark-controls-over-composing-dialog-embedding-carousel-or-reusing-iconbutton.md), [ADR-0151](../adr/0151-imageviewer-zooms-with-hand-rolled-pointer-and-wheel-gestures-writing-one-transform-from-a-view-held-in-a-ref-over-native-scroll-zoom-a-pan-zoom-dependency-or-state-per-move.md)). Radix Dialog directly with `Backdrop` as the scrim, one image at a time on its own stage, no new dependency, 8.89KB JS and 2.09KB CSS gzipped against the 10KB and 5KB defaults.

Scope: fit, wheel, pinch and double-tap zoom about a point, drag to pan, rotate, full screen, a counter, captions, a thumbnail strip (one tab stop), previous and next by button, key and swipe, swipe down to dismiss, preloading of the neighbours, loading and failed states, `loop`, `controls="hidden"`, an `actions` slot with `useImageViewerController()`, `controllerRef`, `labels` and `formatNumber`, and `dir`. Every gesture has a button and a key.

## After finalization

- **The Docs page opened scrolled down to "Tap to hide the controls"** (2026-10-31, fixed at the maintainer's request). A thumbnail strip of an inline viewer scrolled its current thumbnail into view with `scrollIntoView`, which scrolls the page as well, so the strip of the "Inline" story pulled the whole Docs page down to it as it mounted. The strip now scrolls only itself, by the distance from its own centre to the thumbnail's. A defect fix with no change to what the component does, so it stays Finalized; a real-browser check puts an inline viewer far down a page and asserts the page does not move when it appears or the image changes.

## Final review round

Fifteen findings, fourteen fixed and one withdrawn:

- **Withdrawn: tap-to-hide dropping focus.** It looked like focus fell to the page when the controls were hidden under a focused button. That was seen with synthetic pointer events; a real click moves focus to the viewer (the nearest focusable ancestor), which a real-browser check now holds.
- **A thumbnail's focus ring was inside the picture**, white over whatever it showed. It is now outside, with a band of the stage's dark between the two, and a check measures the ring against the band.
- **A key pressed in something portaled out of the viewer** (a menu in `actions`) reached its key handler through React; the handler now acts only on keys from inside it.
- **An inline viewer took the page's wheel and touch scrolling.** A plain wheel and a touch now scroll the page until the image is zoomed, and the control key (a trackpad pinch) zooms; the stage is marked `data-zoomed` and a stylesheet rule switches `touch-action` with it.
- **An inline slideshow hydrated differently for a person who prefers reduced motion.** The preference is now a store with a server answer, and the server render and hydration tests cover `inline`, `autoPlay` and reduced motion.
- **A consumer's `aria-describedby` was dropped**; it is merged with the caption's.
- **The neighbours were requested again whenever an inline list was made again**; the preload is keyed by what it loads, and the empty-list warning is once only.
- **A hard-coded `scale: 1.04`** is gone (the blurred placeholder is drawn a blur's width larger and the stage crops it).
- **A test id (`image-viewer-counter`) shipped in the markup**; it is gone and the tests find the counter by its text.
- **`ImageViewerButton` had no Properties table**; it has a hidden docs-only stories file and a table (ADR-0013), and `onKeyDown` and `aria-describedby` are redeclared and documented.
- **Test gaps:** the controller's `actualSize`, `flip`, `rotate`, `play` and `pause` and the `isPlaying` snapshot are covered, the origin test can now fail, and origin under reduced motion is covered.
- **Snippets:** `photos` is defined in a comment, an unused snippet is removed, the load-failure and caption stories have snippets that match them, and all 19 were typechecked against the real components (with a planted bad prop to prove the check bites) and read in a settled "Show code" panel on the Docs page.
- **An unmount while open** now takes the history entry off when it is still the current one, and leaves it after a navigation; a viewer closed first has already taken it off.
- **A controlled viewer that kept itself open after Back** gets a new history entry for the next Back.
- **The 500-picture story data** is made on first use.

Mutation checks (no focus ring offset, no key containment, no wheel modifier, no origin start, no describedby merge, the preload keyed by the array, the hydration answer) each failed the checks written for them.

## Second round (ADR-0152)

Added after the first build: the zoom shown as the share of the image's own pixels with a `1:1` actual-size button and key; a retry for a failed image and `onImageLoad`, `onImageError`, `onZoomChange`, `onRotationChange`; `aria-keyshortcuts` on the buttons; the thumbnail standing in, blurred, while an image loads; `tapToToggleControls`; a drag with give past an edge and a short coast; rotate both ways and an opt-in flip; the image easing in from the side the person came from; `getOrigin`; `closeOnHistoryBack`; a held `autoPlay` slideshow; a windowed thumbnail strip; and `inline`. A check at phone width found the strip widening the grid column (the panel's single column is now `minmax(0, 1fr)`), and a windowing check found that keeping the current thumbnail meant drawing every one between it and the scroll position (the current one is now drawn on its own with empty space either side). Mutation checks (no give, no coast, no windowing, no history clean-up) each failed the checks written for them.

## Decisions taken while building (inside ADR-0150 and ADR-0151)

- **Esc always closes**; zoom is reset with `0` or the zoom button. A first Escape that only reset the zoom would be an invisible mode.
- **The stage image is the `Image` atom**, which gives it the loading and error handling; the failed state is the viewer's own message, since `Image`'s fallback fills a box the viewer has not sized. The image's real size is read from the `load` event.
- **Tapping the stage beside the image closes the viewer** (`closeOnOutsideClick`): the panel covers the viewport, so Radix never sees a press "outside", and the stage reports it. Radix's own outside-press is switched off so a layer portaled out of `actions` cannot close it.
- **Double tap is detected from two pointer-ups** for every pointer type, not from `dblclick`, which a touch screen does not reliably raise.
- **Unavailable is `aria-disabled`**, so a press that turns a button off (the last zoom step) keeps focus where it is; a real-browser check holds it.
- **`useImageViewerController()` returns a snapshot** (the methods plus `isOpen`, `value`, `count`, `zoom` as of the last render), so a part in `actions` re-renders when the image changes; `controllerRef` hands out the one object that never changes.
- **A controller method that changes an uncontrolled value updates the latest state at once**, so two calls in one event see each other.
- **The stage's button is exported as `ImageViewerButton`** for the `actions` slot. The first `actions` example used a theme `Button` and failed contrast on the dark stage; a real-browser check now measures an `actions` button's contrast too.
- **The slideshow's pause button and the retry button are the viewer's own `ImageViewerButton`**, so they share the contrast and focus ring checked for the rest.
- **No tooltips, no `Indicators`**: both would put theme-coloured parts on a stage that is dark in every theme, and the counter and the strip say where the person is. Names are `aria-label`s.

## Verified

- **Unit (jsdom):** the geometry, opening and closing reasons, controlled and uncontrolled value and open (including wired to state), the controller, keys and arrows, `loop`, right-to-left keys, thumbnails, captions, zoom and rotate with the load simulated, labels (an `undefined` entry keeps its default) and the zoom label inside the button's name, props spread order (a same-named `role` and `aria-modal` cannot win), `StrictMode`, focus return, and `jest-axe` open, loaded and failed. A server render and a hydration of seven variants.
- **Real browser:** fit and centring and the locked page, a turned image refitted, a real wheel zooming about the pointer and stopping at the limit, a real drag panning and stopping at the edges, a double click in and out, a press beside the image closing and one on it not, a pinch, a swipe sideways and down, every control at least 24px and on top at its own point, the tab order and focus return, contrast of a button, the counter and the caption over white, the zoom label keeping its width from 100% to 400%, right-to-left placement and mirroring, forced colours, reduced motion, a failed image, and focus kept on a button that turns off. Mutation check: reversing the zoom-about-point maths and the tap target each failed the checks written for them.

## Open findings

- **`text.white` and `border.white` were added** (semantic, `neutral.white` in all four themes, like `icon.white`) for the stage's text and focus ring, in place of `icon.white`. They are only for a surface that is dark in every theme.
- **Not checked:** Safari and Firefox, a real touch screen, and a real full screen (the button is covered by a mocked `requestFullscreen` in jsdom only). The touch gestures are driven by the pointer events a touch screen raises, not by a real finger. `closeOnHistoryBack` is checked in Chromium's history only; an unmount caused by a navigation leaves its entry, which is one extra Back to the same page.
- **The counter reads "6 / 1" in a right-to-left stage** (the first image's "1 / 6" in logical order, drawn from the right). That is the order a right-to-left paragraph gives two numbers and a slash, and it matches the thumbnail strip and the toolbar mirroring; it is listed for the review to confirm rather than isolate the numbers.

## Reads the nearest DirectionProvider (2026-11-06)
Additive, at explicit direction ([ADR-0177](../adr/0177-an-optional-direction-provider-sets-the-text-direction-for-a-subtree-over-reading-the-page-direction-automatically.md), [ADR-0182](../adr/0182-appshell-grows-a-busy-main-a-whole-page-state-and-a-layer-ladder-and-direction-reaches-the-shell-sidebar-and-navbar-through-a-provider.md)): `dir` left out now follows the nearest `DirectionProvider`, else left to right, as before; the prop and its own value are unchanged. The `dir` JSDoc, the Controls description and the Docs text say so. A unit test next to the existing right-to-left one wraps the same fixture in a provider. Finalized status is unchanged: nothing changes without a provider, and the existing right-to-left tests and checks were re-run.

## Decisions: the phone layout (2026-12-06)

Approved by the maintainer after a plan; the reasoning is [ADR-0259](../adr/0259-imageviewer-draws-a-compact-layout-with-its-chrome-over-a-full-bleed-picture-below-a-container-width-and-draws-its-chip-groups-twice-over-reserved-rows-a-window-step-or-a-measured-toolbar.md).

- **Scope:** below a container width the chrome floats over a full-bleed picture. A top bar (counter, pause, close) and a bottom bar (zoom out, zoom value, zoom in, rotate, full screen, More), then the caption and thumbnails. An in-place More row holds 1:1, rotate counterclockwise, flip and `actions`. Desktop is unchanged. Short screens (30rem high or less) overlay the chrome with the desktop top bar.
- **API:** `compactBelow` (`"sm"` default, `"md"`, `"lg"`, `"never"`); `tapToToggleControls` is `boolean | "auto"` and defaults to `"auto"` (on in the compact layout with a coarse pointer, not inline); `labels.moreControls` (`"More tools"`). No other prop.
- **Layout switch:** a container query on the panel; nothing is measured. The zoom, turn and full screen chips are drawn twice and the stylesheet shows one, so DOM order is the visual order; the counter, the slideshow button and close are drawn once. The queries only set `--iv-*` switches the plain rules read. `actions` is drawn in the toolbar and in the More row while it is open; the Docs say no `id` there.
- **Behaviour:** `aria-expanded` and `aria-controls` on More (the row mounts its chips only while open), which closes when the controls hide and when the viewer opens afresh; Esc closes the viewer; the picture is fitted to the whole panel less the safe areas; every chip is 44 px; the thumbnail band is `bg.overlay` at `opacity.60`.
- **Tokens:** none new.
- **Checks planned:** unit (both copies in the DOM, More, labels, the tap default, `compactBelow`, hydration, `jest-axe`); real browser at 375 by 812 and 812 by 375, safe areas (`Emulation.setSafeAreaInsetsOverride`), focus order, targets and clipping, chrome hide on tap, right-to-left, reduced motion, forced colours, an inline viewer in a 375 px box.
- **Bundle:** measured at 12.7 KB, under the 13 KB override; no change to the budget.
- **Later:** the Figma set gains `platform` (`desktop`, `mobile`) after this is Finalized.
- **Added by the review of the phone layout (2026-12-06):** while the controls float, the arrows sit under the top bar, not at the middle of the picture, because on a 320 by 568 screen with the more row open the bars reached them (reproduced by a check). A ResizeObserver on the layout moves focus to the same action in the layout that is drawn (or to the viewer) when a layout change hides the focused button, as a phone turned on its side does (reproduced by a check). The `Compact` story opens as a dialog so close shows.


## Review pass (2026-12-13)
Eight findings, all fixed with the maintainer's go-ahead:
1. On short viewers the wrapped toolbar and the bottom bar lay under or over other buttons, close among them. The toolbar's tools now wrap among themselves, the floating layout gives the toolbar, the arrows and the dock a row each (the dock scrolls when it does not fit), and the arrows sit under the toolbar's measured height. The layout switch is still a container query (ADR-0259).
2. The loading and failed layer covered the stage, so a press beside the image did not close and a swipe did not step.
3. "Try again" removed itself with focus on it.
4. A load failure was not announced.
5. The full screen button had `aria-pressed` and a changing name.
6. A caption that scrolled had no tab stop of its own.
7. The controlled and actions snippets did not work as shown.
8. Stale Controls descriptions, a class that did not exist, and keys the Docs name pressed only by simulated events.

Not checked: screen readers, Safari, Firefox, a real touch screen, a real full screen.

## Post-Finalization: a held release is not a flick (2026-12-19)
The release speed was the last move's, however long before the release it came, so a zoomed image dragged quickly, held and let go slid on, and a short swipe held still stepped or closed. A release more than 100ms after the last move now has no speed. Checks: `AHeldPanDoesNotCoast` and `AHeldSwipeIsNotAFlick`. Not tried on a real touch screen.

## Audit finding 026: right-to-left followed the page's language (2026-12-25, approved; stays Finalized)
**Found:** in an app built with Vite 8 or Next.js 16, the parts drawn with a transform, a gradient or a clip mirrored by `lang` and not by `dir`.
**Changed:** they follow one variable set by the nearest `dir` ([ADR-0284](../adr/0284-components-mirror-from-one-direction-variable-set-by-dir-over-the-dir-selector.md)). The look is unchanged.
**Verified:** by a test that reads every stylesheet and by a right-to-left English page built by Next.js, both failing on the old code, and by a check of nested directions in a real browser. Old and new were compared pixel by pixel in both directions in Chromium, Firefox and WebKit, and are identical.

## Safe areas in right-to-left (2026-12-25, approved; stays Finalized)
**Found:** the device's left and right insets were given to the start and end edges as they are, so in a right-to-left viewer a notch on the left was padded on the right (the defect fixed in `Dialog` the same day).
**Changed:** the panel works out its start and end padding from `--_dbm-dir` ([ADR-0284](../adr/0284-components-mirror-from-one-direction-variable-set-by-dir-over-the-dir-selector.md)), as `Drawer` and `Dialog` do. Left to right is unchanged.
**Verified:** two checks give the browser a notch of 40px on the left and 10px on the right and read the padding in each direction; the right-to-left one fails on the old stylesheet. Not tried on a real phone.
