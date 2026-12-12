# 0263 — An unchecked Switch and an inactive dot use `track-strong` at 3:1, over darkening every track

**Status:** Accepted · **Date:** 2026-12-12

## Context
ADR-0016 lets a track stay below 3:1 when something else identifies the control, and counted `Switch` among those. Its thumb is the surface's own colour, so against the page only the track shows the control, at 1.35:1 in the light themes. `Indicators`' inactive dot, a button with nothing but its fill, was 1.72:1.

## Decision
`bg.track-strong` is `gray.500` in light and `gray.400` in dark, clearing 3:1 on the surface, canvas and subtle fills. An unchecked `Switch` rests on it and takes `bg.neutral` on hover; `Indicators`' inactive dot keeps using it. ADR-0016's rule stands, and `ProgressBar`, `ProgressCircle`, `Slider`, `RangeSlider` and the `ScrollArea` scrollbar stay on `bg.track`.

## Alternatives considered
- **Darken every track.** Passes a strict reading of 1.4.11, but sliders and progress bars become much heavier while their thumb or fill already carries the meaning.
- **Use `bg.neutral` for the off switch and the dots.** Needs no token change, but looks heavier than the floor asks.

## Consequences
An off `Switch` looks much more solid. In dark, the on and off fills are close in brightness; the thumb's position and the hue tell them apart.

## Related
[0016](./0016-track-vs-track-strong-scoped-to-decorative-need-not-interactivity.md), `03-token-system-spec.md` (track tokens).
