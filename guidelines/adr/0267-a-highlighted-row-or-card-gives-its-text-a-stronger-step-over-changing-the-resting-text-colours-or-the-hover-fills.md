# 0267 — A highlighted row or card gives its text a stronger step, over changing the resting text colours or the hover fills

**Status:** Accepted · **Date:** 2026-12-12

## Context
On the `-subtle-hover` fills, which a hovered or chosen `Table` row and a hovered or pressed `Card` use, the link, tertiary and status text colours measured 3.16:1 to 4.48:1 (WCAG 1.4.3 asks 4.5:1). Text inside them is the consumer's, so it cannot be restyled part by part.

## Decision
While highlighted, the row or card re-points the colour custom properties for its contents: `text.link`, `brand`, `danger`, `warning`, `success` and `info` to new `text.*-strong` tokens one step further from the background, and `text.tertiary` to `text.secondary`. Every pair then measures 5.03:1 or more.

## Alternatives considered
- **Darkening the resting text colours.** Changes every link in the system and makes tertiary the same as secondary.
- **Lighter hover fills.** A link in light still fails on the lightest brand fill, and the hover nearly disappears.
- **The `text.*-hover` tokens.** In dark they are the same as the resting colour, and there is none for link, brand or success.

## Consequences
Coloured and dim text changes shade while a row or card is highlighted. A consumer's own hover style on a `-subtle-hover` fill needs the `-strong` tokens itself. Any new component that puts a consumer's content on a highlight fill does the same.

## Related
[ADR-0245](0245-a-tags-hover-label-takes-three-semantic-hover-text-tokens-over-darkening-the-status-text-tokens-or-changing-the-hover-treatment.md); `component-reviews/Table.md`, `component-reviews/Card.md`.
