# 0277 — The demo fill is named `bg.preview` and the page background is `bg.surface`, over keeping `bg.canvas` or retiring it

**Status:** Accepted · **Date:** 2026-12-25

## Context
`bg.canvas` is the fill behind a component demo or playground. In many token sets "canvas" is the page itself, so people and coding agents used it for the page background, which here is `bg.surface` (audit finding 010). In dark mode that gives a page lighter than the cards on it. `tokens.json` gave neither token a `purpose`, so nothing corrected the guess.

## Decision
- `bg.canvas` is renamed `bg.preview` (`--dbm-bg-preview`), with the same values in all four themes. The old name is removed, not kept as an alias.
- The descriptions of `bg.preview` and `bg.surface` start with a plain sentence of use, so both ship a `purpose` in `tokens.json`.
- The setup guides and `AGENTS.md` name `--dbm-bg-surface` as the page background.

## Alternatives considered
- **Keep the name and only document it.** Rejected: a stylesheet or an autocomplete list shows the name without the note.
- **Retire it for `bg.neutral-subtle`, which has the same values.** Rejected: the two mean different things, and the demo fill has been retuned on its own before.
- **Keep `bg.canvas` as an alias for a release.** Rejected: before 1.0 a breaking change is a minor version with upgrade notes, and an alias would keep offering the misleading name.

## Consequences
- Breaking for an app that uses `--dbm-bg-canvas`: it replaces the name, or moves to `--dbm-bg-surface` where it meant the page.
- No component's stylesheet used the token, so no component changes.
- The Figma library's variable `bg/canvas` was renamed `bg/preview` in place, which keeps everything bound to it.
- Earlier ADRs, component reviews and changelogs keep the old name, as records of their time.

## Related
`03-token-system-spec.md` (`bg.*`); [ADR-0210](./0210-the-manifest-says-whether-a-ref-reaches-an-element-and-the-tokens-package-ships-a-token-index-over-leaving-both-to-be-read-from-source.md).
