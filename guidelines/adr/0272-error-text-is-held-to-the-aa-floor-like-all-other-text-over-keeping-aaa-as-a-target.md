# 0272 — Error and critical-alert text is held to the AA floor like all other text, over keeping AAA as a target

**Status:** Accepted · **Date:** 2026-12-18 · Supersedes [0002](./0002-aa-contrast-floor-aaa-target-for-error-text.md)

## Context
[ADR-0002](./0002-aa-contrast-floor-aaa-target-for-error-text.md) made WCAG AA (4.5:1) the enforced floor everywhere and AAA (7:1) a target, not a requirement, for error and critical-alert text only. [ADR-0178](./0178-light-mode-error-text-stays-at-aa-on-red-600-over-splitting-the-text-token-to-reach-the-aaa-target.md) then left light-mode error text at AA (5.10:1 for `text.danger` on `bg.surface`) over moving it to `red.700`, so the target was met only in dark mode and was listed as a known gap on the Accessibility guide and statement. WCAG itself asks for AA, not AAA, so the gap was a shortfall against the system's own stretch goal, not against the standard it publishes.

## Decision
Error and critical-alert text is held to the same AA floor as every other text. AAA is no target for it, and no document says error text aims for AAA. Pairings that happen to clear 7:1 (dark mode) are noted as measured values, not as a goal met.

## Alternatives considered
- **Keep the AAA target and its known gap** ([0002](./0002-aa-contrast-floor-aaa-target-for-error-text.md) as it stood). Rejected: it promised something the light theme does not deliver, and kept an exception on two public pages for a level WCAG does not require.
- **Meet 7:1 in light mode** by moving `text.danger` to `red.700` ([0178](./0178-light-mode-error-text-stays-at-aa-on-red-600-over-splitting-the-text-token-to-reach-the-aaa-target.md)'s alternatives). Rejected again for the same reasons: it reintroduces a retired token or darkens every danger button and alert, for a level that is not required.

## Consequences
- The Accessibility guide and statement no longer list light-mode error text as a known exception, and drop "aims higher, for AAA".
- `03-token-system-spec.md` and `01-vision-and-goals.md` say AA is the floor for all text.
- The danger tokens do not change. [0178](./0178-light-mode-error-text-stays-at-aa-on-red-600-over-splitting-the-text-token-to-reach-the-aaa-target.md)'s decision to keep light danger on `red.600` stands; only the target it measured against is gone.
- It can be reversed by a new ADR that restores a target and moves the token.

## Related
`03-token-system-spec.md` (the contrast floor); `01-vision-and-goals.md` §13 (AA vs. AAA); `FieldError`, `Alert`.
