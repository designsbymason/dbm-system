# 0280 — `Toast` announces itself, after a modal has gone, over Radix's announcer or asking the app to wait

**Status:** Accepted · **Date:** 2026-12-25

## Context
A confirmation usually closes a dialog and raises a toast in the same step. The toast's text was put in its live region at once, while the closing dialog still hid the rest of the page from assistive technology, and it had been cleared before the page was back, so VoiceOver never read "Saved" (audit finding 041).

## Decision
- `Toast` writes its own announcement (`Toast/ToastAnnouncer`). While a modal (`[aria-modal="true"]`) is on the page it waits, then writes the text once the modal has gone and leaves it for a second.
- A toast raised over a modal that stays open is announced after half a second, in a live region inside that modal: VoiceOver reads nothing outside an open modal, a live region included. With more than one modal open it is the one that holds focus.
- A closing modal that never leaves the page is waited for three seconds, so nothing is dropped.
- The toast itself appears at once, as before. `role`, the words read and which tones interrupt are unchanged.
- Radix's own announcer has no setting for this, so it writes to an element that is not on the page.

## Alternatives considered
- **Raise the toast from the dialog's `onOpenChangeComplete`.** Rejected as the fix: each app would have to know it, and the toast would appear late for everyone.
- **Delay every toast.** Rejected: a toast with no dialog about would be read late for no reason.
- **Drop Radix's `Toast`.** Rejected: its swipe, timing and focus region are sound.

## Consequences
- The announcer depends on where Radix writes its own, so an upgrade of `@radix-ui/react-toast` reruns `Toast.test.tsx`, which fails if a message is written twice.
- The waits are tuned to the overlays' exit times.

## Related
[ADR-0067](./0067-overlays-return-focus-to-the-element-that-opened-them-when-they-have-no-trigger-and-a-closing-scrim-lets-presses-through.md); `Toast`'s review.
