# 0279 — A wrapper ref's `focus()` goes to the first control inside, over moving the ref or an imperative handle

**Status:** Accepted · **Date:** 2026-12-25

## Context
Twelve form components give their `ref` to a wrapper that can't take focus, since they are drawn from several controls: a date's segments, a slider's thumb, a list of checkboxes. A form library moves the person to a wrong field by calling `focus()` on that ref, which did nothing (audit finding 037).

## Decision
- The `ref` still holds the wrapper element. Its own `focus()` goes to the control a person would use first: what Tab reaches first inside it, or, for `Calendar`, the day in the tab order.
- One internal helper does it (`internal/focusFirstControl`), given to `mergeRefs` ahead of the caller's `ref`. A new form component whose `ref` is a wrapper uses it.
- `focus` is defined on that one element, never assigned: a test tool may put a setter for it on the prototype, and an assignment would then change every element on the page.
- With nothing inside to focus (it is disabled), the element's own `focus()` runs, as before. `RatingInput` keeps its own while it is read-only.

## Alternatives considered
- **Point the `ref` at the inner control.** Rejected: breaking for anyone who measures or scrolls to the field, and which control it is changes as the component draws.
- **An imperative handle in place of the element.** Rejected: breaking too, and the manifest says a `ref` reaches an element (ADR-0210).
- **`tabindex="-1"` on the wrapper.** Rejected: focus would land on a group, where typing does nothing.
- **Only document a workaround.** Rejected: every app would need it for every such field.

## Consequences
- React Hook Form, and any library that calls `focus()` on the ref, works with no code in the app.
- `Form` is unchanged: it finds the control itself.
- A test in `internal/focusFirstControl.test.tsx` holds every such component to it.

## Related
[ADR-0210](./0210-the-manifest-says-whether-a-ref-reaches-an-element-and-the-tokens-package-ships-a-token-index-over-leaving-both-to-be-read-from-source.md); `05-component-api-conventions.md` §3.
