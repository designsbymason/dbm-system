# 0294 — Tag and Badge take `rounded`, on by default, with small corners when off, over a `shape` prop or the buttons' default

**Status:** Accepted · **Date:** 2026-12-26

## Context
`Tag` and `Badge` were always pills. A product with square-ish labels had to override the radius with its own CSS (consumer audit finding 006). `Button`, `IconButton` and `CloseButton` already have a boolean for this, `rounded`, off by default.

## Decision
- **`rounded` on `Tag` and `Badge`, `true` by default**, so nothing that exists changes.
- **`rounded={false}` gives `radius.sm` (4px)**, not the buttons' 8px: a badge is 25 to 34px tall, where 8px still looks nearly like a pill.
- **A `dot` stays round** whatever `rounded` says.

## Alternatives considered
- **Off by default, as on the buttons.** One default for the name everywhere, but every existing tag and badge would change shape.
- **`shape="pill" | "square"`.** It avoids a boolean that is on by default, but gives one idea two names in the library.
- **`square`, off by default.** The same, and it is `rounded` with the opposite meaning.

## Consequences
- One name has two defaults. The prop's description says so on both components.
- It is not drawn in Figma, where it would double `Tag`'s 315 variants. The map lists it under `notModelled`.

## Related
`packages/components/src/atoms/Tag/`, `packages/components/src/atoms/Badge/`. ADR-0242.
