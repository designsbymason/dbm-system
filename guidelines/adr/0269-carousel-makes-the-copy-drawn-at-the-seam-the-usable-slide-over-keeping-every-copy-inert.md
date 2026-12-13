# 0269 — `Carousel` makes the copy drawn at the seam the usable slide, over keeping every copy `inert`

**Status:** Accepted · **Date:** 2026-12-13 · Supersedes in part [ADR-0148](./0148-carousel-loops-through-copies-of-its-slides-takes-a-mouse-drag-makes-the-peeking-slide-pressable-keeps-a-slide-centred-and-draws-far-slides-lazily-over-rewinding-a-native-only-gesture-an-inert-peek-or-mounting-every-slide.md) (that copies are always `aria-hidden` and `inert`; the copies themselves and the rest stand)

## Context
ADR-0148 wraps a carousel through copies of its end slides and keeps every copy out of reach. The track rests on the real slide at `value`, so with several slides in view, a peek or a centred slide, what is drawn past the seam is a copy. That slide could be seen but not pressed or read, while its original, off screen, was the one in the tab order.

## Decision
- **Where the track rests, one instance of each slide in view is usable: the one drawn there.** That is the slide itself or its copy. It is a `role="group"` named by its place, and every other instance is `inert`. A copy that is not drawn in the view is also `aria-hidden`.
- **Focus in a peeking copy brings it into view** the short way round, as focus in a peeking slide does.
- **`onValueChange` and `value` are unchanged.**

## Alternatives considered
- **Keep copies inert and document it.** Rejected: a visible button that does nothing fails the person looking at it.
- **Reorder the real slides with CSS `order` so no copy is ever on screen.** Rejected: visual and focus order come apart at the wrap.
- **No wrap with more than one slide in view.** Rejected: it removes the feature where it is used most.

## Consequences
- A copy is its own React tree: state inside a slide (typed text, a toggle) is not shared between a copy and its original. An app keeps such state in its own data.
- An `id` inside a slide is repeated, and one instance of the pair can now be exposed. The Docs page already says not to point at one.

## Related
[ADR-0147](./0147-carousel-scrolls-natively-with-scroll-snap-and-hides-off-screen-slides-with-inert-and-owns-an-opt-in-auto-play-with-its-pause-control-over-a-transform-track-or-leaving-auto-play-to-the-app.md); `component-reviews/Carousel.md`.
