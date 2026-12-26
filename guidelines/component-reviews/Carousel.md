# Carousel — review findings

**Status:** Finalized 2026-10-31, declared by the maintainer after the final review round below. Open at finalization: the `Indicators` target size (met since 2026-11-17 through the equivalent-control exception, below) and the checks not run in a real browser (Safari and Firefox, a real touch swipe, a full dark-mode and Emerald-brand pass).

## Post-Finalization review (2026-12-13, at explicit direction) — seven findings fixed

All reproduced with real clicks, keys and wheel, then fixed; each has a test or check that failed first. Defects, so `Carousel` stays Finalized.

- **Below 640px** the default left the buttons out but kept the dots close (8px targets). `data-compact="wide"` now stands them apart there. This also closes the gap in the 2026-11-17 equivalent-control note below.
- **A loop's copy drawn in the view** could not be pressed or read ([ADR-0269](../adr/0269-carousel-makes-the-copy-drawn-at-the-seam-the-usable-slide-over-keeping-every-copy-inert.md)).
- **A vertical wheel over a horizontal carousel** did not scroll the page (`overscroll-behavior: contain`). Only sideways overscroll is contained now; a vertical carousel contains none.
- **A press released outside the track** left a drag armed. The release is heard on the window.
- **A held press released off the button** swallowed the next key press.
- **"carousel" and "slide"** were not in `labels`; the root is now found by `data-carousel`, not its role description.
- **`onPointerEnter` and `onPointerLeave`** sat on the slides area; they are on the root.

Documentation: the peek control text, the Tab order and indicator-key rows, the mouse-wheel wording, the pause button's owned props and `defaultValue` in the Playground snippet. Not checked: a screen reader, Safari, Firefox, a real touch swipe.

## Second round (ADR-0148)

Added after the first build: a seamless `loop` through copies of the end slides, a mouse drag, a pressable peeking slide (with focus bringing it into view), `align="center"`, a fractional `slidesPerView`, `lazy` with a slide `placeholder`, rotation held by playing media and `controller.hold()`, a deterministic put-back when a controlled owner refuses a settled swipe, and a development warning for a vertical carousel with no height. New real-browser checks cover the drag (a real mouse through the DevTools Protocol), the click that still presses, the seamless loop, the centred slide, the fractional view, the peeking press and the refused swipe; two of them were broken on purpose once and failed.

## Final review round

Eight findings from the pre-Finalization review, all fixed: the track now has room (padding with an equal negative margin, `space-2` across and the gap, up to `space-2`, along) so a slide's own focus ring is not clipped; `Carousel.Slide`'s `placeholder` has its Properties row; the four parts accept the native button or div attributes the Docs promised (minus those they own), with a probe test per part; a `Carousel` inside a `Carousel` is tested, which found and fixed a real bug (the focus hand-off after a press disabled the last button looked up the other button across the whole subtree and could land on a nested carousel's, whose slide then pulled the outer one back); a "Holding rotation from code" story replaces the dead snippet; the Docs wording about text selection was corrected; an `autoPlay.interval` below 1000 ms warns in development; and the root's side concerns were extracted into hooks (`useRotationHold`, `useLazySlides`, `useButtonFocusHandoff`, `useCarouselWarnings`, `useTrackKeyDown`, `splitChildren`). Every Docs-page "Show code" was opened on the live page (19 of 20; the right-to-left one by test), and every story snippet and the Docs "Code examples" were typechecked against the real components.

## Third round (ADR-0149)

Added: press-and-hold repeat on the previous and next buttons (`repeatOnHold`), scroll-linked `effect` (`fade`, `scale`, `fade-scale`), `autoHeight` for a vertical carousel, and `edgeResistance` on a mouse drag. Real-browser checks cover each (a real mouse held down, computed opacity near the edge and under reduced motion, the measured track height, and the pull and ease-back); all four were broken on purpose once and failed.

## What was built

A hand-rolled organism with no new dependency ([ADR-0147](../adr/0147-carousel-scrolls-natively-with-scroll-snap-and-hides-off-screen-slides-with-inert-and-owns-an-opt-in-auto-play-with-its-pause-control-over-a-transform-track-or-leaving-auto-play-to-the-app.md)): a native scroll-snap track, `inert` slides out of view, previous and next `IconButton`s, the `Indicators` atom for position, a live-region announcement, opt-in automatic rotation with a pause button that cannot be left out, `controllerRef`, and `Carousel.Previous`/`Next`/`Indicators`/`AutoPlayToggle` parts that replace the default of their kind. No new tokens: the buttons are neutral `IconButton`s and the spacing, focus and radius tokens already existed.

## Decisions taken while building (inside ADR-0147's scope)

- **Every element that is not one of the four parts is a slide**, not only `Carousel.Slide`, so a component of your own that renders a slide can be mapped over data. The stricter match used by `Stepper.Step` and `DataTable`'s parts would have ignored it.
- **Hover holds rotation only over the slides**, and keyboard focus (`:focus-visible`) only when it is not on the pause button, so pressing play with the mouse does not hold itself.
- **No tooltips on the buttons**; the names are `aria-label`s on `IconButton`s, which keeps the `Tooltip` out of the bundle.
- **`controls="auto"`** draws the buttons over the slides from the `sm` breakpoint up and leaves them out below it (swipe and indicators remain).

## Open findings

- **`Indicators` (Finalized) is below the 24 × 24 px target size** (its steps are 4–12 px with no extended hit area; the spacing exception to WCAG 2.5.8 holds for `bars` at `sm` and up only, not for `dots`, `outlined` or `bars` at `xs`). **Resolved 2026-11-17 through the criterion's equivalent-control exception** ([Indicators.md](./Indicators.md)): the carousel draws previous and next buttons of at least 24 × 24 px that reach every slide (unless `controls="hidden"`), and `Checks` → `IndicatorsHaveAnEquivalentControl` fails if either is missing or smaller beside any look of the indicators. Not covered: `controls="hidden"` with no `Carousel.Previous` or `Carousel.Next` of your own leaves the dots without that control; the Docs page for `Indicators` says a standalone use has to provide one.
- **Focus-ring room along the track is the gap, up to 8px:** with a gap under 8px a ring on a control at the very start or end of a slide is partly clipped (a neighbour would show in more room). Documented.
- **Not covered by a real-browser check:** the media hold (unit-tested only), `lazy` (unit-tested only) and the vertical-height warning (unit-tested with measured sizes).
- **A drag starting on a card's text selects nothing and starts a drag**; `data-carousel-no-drag` opts an element out. Documented.

## Verified

Unit tests (`Carousel.test.tsx`, `carouselHelpers.test.ts`, `Carousel.ssr.test.tsx`: structure, ARIA, `{...props}` ordering, controlled and uncontrolled, loop, stops, controller, announcements, labels with an `undefined` entry, auto-play pauses, StrictMode, axe, server render and hydration); real-browser checks (`Carousel.checks.stories.tsx`: scroll alignment, a swipe reported once settled, peek geometry, right-to-left order and keys, vertical, focus ring, `inert`, reduced motion, button target sizes), broken on purpose once to confirm they fail.

## Post-Finalization follow-up (2026-11-01, at explicit direction): a check that raced an effect
`ReportsASwipe` read each slide's `inert` as soon as the reported value showed, but `inert` is set by the slide's own effect after that commit, so CI (two attempts) read it a moment early. The check now waits for it. A test-only change: no component code moved, so `Carousel` stays Finalized.

## Post-Finalization follow-up (2026-11-04, at explicit direction): the effects story's contrast scan
The "Fading and scaling at the edges" story failed its accessibility scan twice in CI (3.95:1 on "Slide 3") with no component change. The effect dims a slide to 60% opacity as it scrolls towards the edge, so a slide caught part-way (79% at a 1024px viewport) measures below 4.5:1, and whether the scan lands on one depends on the viewport and on when the scroll-linked animation has been applied. The story now turns off the `color-contrast` rule for itself only, and the Accessibility guide lists the dimmed-slide text among its known exceptions. A story-only change: no component code moved, so `Carousel` stays Finalized. Confirmed by forcing a dimmed slide: the scan fails with the rule on and passes with it off.

## Reads the nearest DirectionProvider (2026-11-06)
Additive, at explicit direction ([ADR-0177](../adr/0177-an-optional-direction-provider-sets-the-text-direction-for-a-subtree-over-reading-the-page-direction-automatically.md), [ADR-0182](../adr/0182-appshell-grows-a-busy-main-a-whole-page-state-and-a-layer-ladder-and-direction-reaches-the-shell-sidebar-and-navbar-through-a-provider.md)): `dir` left out now follows the nearest `DirectionProvider`, else left to right, as before; the prop and its own value are unchanged. The `dir` JSDoc, the Controls description and the Docs text say so. A unit test next to the existing right-to-left one wraps the same fixture in a provider. Finalized status is unchanged: nothing changes without a provider, and the existing right-to-left tests and checks were re-run.

## Audit finding 026: right-to-left followed the page's language (2026-12-25, approved; stays Finalized)
**Found:** in an app built with Vite 8 or Next.js 16, the parts drawn with a transform, a gradient or a clip mirrored by `lang` and not by `dir`.
**Changed:** they follow one variable set by the nearest `dir` ([ADR-0284](../adr/0284-components-mirror-from-one-direction-variable-set-by-dir-over-the-dir-selector.md)). The look is unchanged.
**Verified:** by a test that reads every stylesheet and by a right-to-left English page built by Next.js, both failing on the old code, and by a check of nested directions in a real browser. Old and new were compared pixel by pixel in both directions in Chromium, Firefox and WebKit, and are identical.

## Audit finding 011: its parts in a Next.js server file (2026-12-26, approved; stays Finalized)
**Found:** `Carousel` could not be used with its parts in a server file, and with the parts imported by name it was drawn differently there from a client file.
**Changed:** each part has a name of its own, and `Carousel` recognises its parts through one shared helper ([ADR-0292](../adr/0292-every-part-has-a-name-of-its-own-and-a-parent-recognises-it-through-one-helper-over-dotted-names-only-or-a-server-build.md)). The look and the props are unchanged.
**Verified:** `check-fresh-app` compares the HTML of the two files with Turbopack and webpack in Chromium, and fails on the old code.
