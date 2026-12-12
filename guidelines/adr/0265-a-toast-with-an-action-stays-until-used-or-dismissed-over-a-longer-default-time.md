# 0265 — A toast with an action stays until it is used or dismissed, over a longer default time

**Status:** Accepted · **Date:** 2026-12-12

## Context
Every toast closed after the provider's `duration` (5 seconds), pausing only while the pointer was over the toasts or focus was inside them. With an action, that is a time limit on using something, which WCAG 2.2.1 (level A) requires a person be able to turn off, adjust or extend.

## Decision
A toast holding an action, and given no `duration` of its own, does not time out, in the data form and the declarative one. The provider's `duration` does not apply to it. It always has a dismiss button, so `dismissible={false}` takes effect only with a `duration`. A number given to the toast itself is honoured.

Radix does not stop a timer already started when the time changes to none, so a `timeout` close is also ignored for a toast that now waits (an action added by `update`, or `duration: null` given while open).

## Alternatives considered
- **A longer default for actions (10 seconds or more).** Still a limit the person cannot turn off or extend.
- **Documenting it only.** Does not meet 2.2.1.
- **Applying the provider's `duration` when it was set.** One line at the root would bring the limit back for every action.

## Consequences
- Waiting toasts hold places under `limit`; later ones queue until one closes.
- Code that commits work when an undo toast times out no longer runs for it, so the release is a minor one.
- Toasts without an action are still timed; an app turns that off with the provider's `duration={null}`.

## Related
`component-reviews/Toast.md`; `Toast`.
