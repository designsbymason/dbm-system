# 0261 — The Figma library has its own version, starting at 1.0.0, and each version records the code version it was drawn against, over sharing the npm version

**Status:** Accepted · **Date:** 2026-12-08 · **Amended 2026-12-27** — one exception recorded, version 1.2.0; the decision itself is unchanged

## Context

The plan (`guidelines/figma/01-plan.md` §7) tied each Figma library publish to an npm release: the cover's version stamp and the Changelog page were to carry the `@dbm-system` version the file matched. The two libraries do not change together. A code fix often needs no redraw (a behaviour fix, a prop that Figma does not model), and a Figma change often needs no code (a new property for a part, a layout correction, a recipe). A shared number would suggest they move in step, would skip numbers for Figma-only changes, and would leave a package release with no Figma change under a version that implies one. The file has also already been published to the team library and is in use, while the code is still before 1.0.

## Decision

The Figma library is versioned on its own, in semantic form, and the first tracked version is **1.0.0**.

- **A version is cut at each library publish.** Its number is the one on the cover's top line and the heading of its Changelog entry.
- **Each Changelog entry records the `@dbm-system/components` version it was drawn against** ("Matches `@dbm-system/components` 0.4.0"), the date, and what changed in the file. That line is the baseline `/figma-drift` compares from.
- **What the number means:** a major version for a change that breaks a designer's work (a property renamed or removed, a component replaced, a variable renamed); a minor version for a component, property, value or page added; a patch for a correction that changes no property or name (a spacing, a label, a description).
  *(Amended 2026-12-27: version 1.2.0 is an exception, by the maintainer's decision. It renames a variable, `bg/canvas` to `bg/preview`, and the property `loading` to `isLoading` on five components, which this rule makes a major version. Both were renamed in place, not replaced. The rule stands for later versions.)*
- The version no longer follows `package.json`; the command that publishes (`/figma-publish`) takes the number from the maintainer.

## Alternatives considered

- **Share the npm version.** One number to say, and an obvious pairing. Rejected: the two change independently, so the number would be wrong half the time or skip versions, and a Figma-only change would have no number to carry it.
- **Date-based versions.** No meaning to compare, and no way to say whether a change breaks a designer's work.
- **Start at 0.x like the code.** The file is complete (87 of 87 drawable components approved), already published to the team and in use; a 0.x would say something the file does not.

## Consequences

- The pairing is kept as a recorded field instead of the version, so the drift check still has a baseline.
- A code release no longer implies a Figma publish; `RELEASING.md`'s drift check (item 7) says when one is due.
- The Changelog's entries read as the file's own history.

## Related

`guidelines/figma/01-plan.md` §7 (versioning rhythm), `guidelines/figma/07-community-and-code-connect.md`, `.claude/commands/figma-publish.md`, `RELEASING.md`.
