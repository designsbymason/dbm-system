# TimeRangePicker

Molecule, Inputs & Forms category. Added to `04-component-inventory.md` on 2026-10-03 at the user's request (the
first-version scope for `TimePicker` listed "time-range / paired fields"), and built the same day. **Finalized
2026-10-03** (declared by the user, after the second round and a final §9 pass, both below); per the finalization rule, no
further change to its code, stories, docs or tokens without asking first. Known limit left open on purpose: the shared popover
shows each end's committed value, not a half-typed segment. Its own JS budget is 12KB (below).

## What it is

A start time and an end time: two `TimePicker`s in a `role="group"`, joined by a dash, whose values are one
`[start, end]` pair of 24-hour strings (`""` for an end not yet complete). It is composition, not a copy: every
setting (`hourCycle`, `showSeconds`, `step`, `min`, `max`, `size`, `hasError`, `disabled`, `readOnly`, `required`,
`showPicker`, `labels`, `formatNumber`) is passed to both ends. The shared time model lives in `src/internal/time/`,
which both import.

- **The end can't be before the start.** The end's `min` is the later of the shared `min` and the start, so its
  picker disables what is earlier and an end earlier than the start is flagged (and still reported). The start is
  *not* limited by the end: constraining both flagged the start whenever the end was momentarily earlier mid-typing
  (found by a unit test, which expected only the end flagged), so only the end is held. An end equal to the start is
  allowed.
- **Form value:** `name` submits as `name[]`, start first (`RangeSlider`'s convention), through each end's hidden time input,
  which also validates it (`required`, a half-filled or unavailable end): see
  [ADR-0030](../adr/0030-timepicker-holds-its-report-with-commiton-and-validates-through-a-hidden-time-input.md).
- **Second round (2026-10-03), [ADR-0031](../adr/0031-timerangepicker-keeps-a-pair-of-times-of-day-and-judges-length-through-the-ends-own-rules.md):**
  `allowOvernight`, `minDuration`/`maxDuration` (minutes), `constrainStart` and `sharedPicker`.
  - Overnight drops the end's "not before the start" minimum; durations wrap across midnight and equal times are zero.
  - Duration limits and `constrainStart` become each end's `max` and an `isTimeDisabled` predicate (composed with the
    owner's own), so flags, disabled rows and the form message come for free. With `allowOvernight` the start has no latest.
  - `sharedPicker` renders `TimePickerColumns` twice in one popover (an `IconButton` trigger, `showPicker` still gates it);
    picks go through `pickIntoDraft`, held in `held` state under `commitOn` and reported when the popover closes. Focus events
    treat the popover and the trigger as part of the pair; `openOnFocus` opens it when focus arrives on a segment.
  - Found: the popover's usual width cap stacked the two wheel sets, so the panel may grow to Radix's available width
    (looked at in the browser); the duplicate group names in the popover made test helpers ambiguous (fields come first).
  - Verified: 18 new unit tests, each behaviour broken on purpose and failing a test (overnight, both duration paths, the
    wrap, `constrainStart`'s max and limits, the hold, the close flush, the popover's containment); 2 new real-browser stories
    (side by side inside the viewport; picks reach their own end, focus starts at the start's hours); snippets typechecked;
    lint, both typechecks, 5,123 unit and 963 Storybook-project tests (one `TimePicker` segment-clipping check failed once
    under load and passed on three reruns; not investigated).
  - Open: the shared popover shows committed values, not a half-typed field.
- **Final review before Finalizing (2026-10-03):** the same §9 re-run. Closed: held picks were not dropped when the owner set a
  new range while the popover was open (now they are, with a test); the shared popover had no axe scan or `aria-haspopup`/
  `aria-expanded` check, nor a `StrictMode` run (all added, clean). Looked at live: both Docs pages (headings, no inert controls,
  defaults), and the shared popover at 375px in dark mode (fits the viewport, the two sets stack, no horizontal overflow; the
  trigger button drops to its own line when the row wraps). **Bundle size, decided 2026-10-03:** `TimeRangePicker` is 10.58KB gzipped JS against the 10KB
  per-component budget (it was 7.49KB before the second round; the number includes the `TimePicker` it composes, the wheels,
  `Popover` and `IconButton` the shared picker added). It gets its own 12KB JS budget (`JS_BUDGET_OVERRIDES_KB` in
  `scripts/check-component-bundle-size.mjs`, reason beside it); every other component keeps 10KB, and 12 still trips if it grows
  by another ~1.4KB.
- **Passed through to both ends (2026-10-03):** `commitOn`, `secondStep`, `isTimeDisabled`, `periodPosition`, `openOnFocus`.
  `onFocus`/`onBlur` fire once for the pair: each end reports its own arrivals and departures, and the range ignores a
  departure whose `relatedTarget` is inside the group and an arrival while it already holds focus (a start end's picker is
  portaled, so containment alone would call a move from it to the end field an arrival).
- **Names:** the group takes `aria-label`/`aria-labelledby` (a `FormField` supplies them); the ends are named
  "Start time" and "End time" (`labels.start`, `labels.end`, in the same object as `TimePicker`'s labels). `id` goes
  on the start field's first segment. `onClear(end)` says which end.
- **Overnight is opt-in.** By default the end can't be before the start, so 22:00 to 02:00 reads as invalid;
  `allowOvernight` accepts it (second round, below).

## Follow-up round, 2026-10-03

`clearable` (and `onClear(end)` as the optional notification, as on `TimePicker`), the Playground args made real for
`min` and `max` (no more "Set string" placeholders), and the prop order aligned with `TimePicker`'s and the other input
molecules, in the types, stories and Docs page; each end also takes `TimePicker`'s empty AM/PM default. See
[TimePicker.md](TimePicker.md)'s follow-up for the reasoning.

## Findings

- **A read of the pair is defensive:** a value that isn't a two-element array of strings reads as empty, tested.
- **Invalid is on the segments.** A group can't carry `aria-invalid` (the rule `TimePicker`'s review records), so
  the tests ask an end's first spinbutton.

## Verified

- Unit (22): the group and its two named fields, each end's value, the pair reported on every change with `""` for an
  incomplete end, controlled with an owner that ignores a change, a value set from outside, an unreadable value, the
  end flagged earlier than the start (and equal allowed, and the start left alone), the shared `min`/`max`, the end's
  picker disabling earlier times, the shared settings reaching both ends, `name[]` and `form`, `onClear` and which
  end, translated labels, the `id`, `autoFocus`, the no-name warning, a `FormField`'s label and error, ref and
  standard props and the role not replaced, `StrictMode`, and axe closed and with an end's picker open.
- Stories: Playground, 12/24-hour, the end-before-start case, controlled, clear buttons, in a `FormField`; the
  Docs page checked live (headings, Properties defaults, no empty description, every "Show code").
- Everything `TimePicker`'s real-browser checks cover applies to each end; none are repeated here.

## Not checked, or open

- **A narrow screen.** The row wraps (the end drops under the start); not measured in a real browser at a phone's width.

## Post-Finalization note (2026-10-10) — the wheel fix it inherits

`TimeRangePicker` draws its picker with `TimePicker`'s wheels, so it takes the defect fix recorded in `TimePicker.md` (a quick second arrow key could be reverted on a busy page). No file of its own changed; its 8 browser checks and unit tests pass, and Finalized status is unchanged.

## Review fixes, 2026-12-13 (at explicit direction; stays Finalized)

- **A read-only range could be changed**: with `sharedPicker` and `openOnFocus`, focus opened the popover and its
  wheels wrote to the value; an open popover also stayed open when the range became `disabled` or `readOnly`.
  It now never opens then, and closes (reporting what it held) without reopening later.
- **`step={0}` or a negative one with `sharedPicker` looped forever** (found by reading): the shared wheels take
  `step` and `secondStep` through the same `wholeStep` check as `TimePicker`.
- **A form reset did not restore `defaultValue`** (each end is controlled by the range). The range resets the pair;
  the listener is now `internal/useFormReset`, shared with `TimePicker`.
- **`onBlur` fired before a held shared-picker value was reported.** It reports first, once.
- A read-only range has no shared-picker button, as `TimePicker` has none.
- Docs no longer rule out ranges across midnight and mention `constrainStart`; `Sizes` and
  `Error, disabled and read-only` stories added; the Playground remounts for `defaultValue`.

Checked in Chromium. Not checked: a real phone, Safari, Firefox, a screen reader. JS is 11.84KB of its 12KB budget.

## Batch 8 scoped check (2026-12-16), fixed after approval

At 844×390 the panel runs off the top (up to 105px, shared picker) with no scrolling. Under a disabled `fieldset` the fields do not look disabled, and an open panel stays and still changes the value.

Fixed: the panel stays on a short screen and scrolls (with about 165px of room a wheel column is taller than the panel, so its ring is cut at the bottom); a disabled `fieldset` closes it. Not changed: Escape in a field still closes a surrounding `Dialog`.

## Accessibility follow-up, phase 1 (2026-12-16), approved

As `TimePicker`: the first `Escape` on a time not yet reported puts it back and keeps the `Dialog` open.

## Full review (2026-12-17), batch 9b

Full §9 pass; findings 1 to 5 approved and fixed (stays Finalized). Lint, tsc, unit (66), Storybook tests (14), check-guidelines, check-manifest and check-changeset pass; JS 12.61KB of its 12.75KB budget. Checked in Chromium with real clicks and keys: nothing overflows at 320px (xl with seconds and clear buttons, shared picker, xs); the shared popover fits at 320 in dark Emerald, focus starts on the start's hours, a key step reaches the start field, Escape returns focus to the trigger; the Docs page. Not drawn in Figma (ADR-0250), so no drift.

Fixed:
- **Labels had no marker test.** Every `labels` key now has one: both fields, the empty segment text, the two form messages and the open shared popover (sections and wheels). Broken on purpose (the wheels given the default labels) and it failed.
- **Docs:** `formatNumber`'s Default shows `String` (the single-line `@default` was not read); the `labels` description lists its defaults; the Accessibility section describes the shared picker and a disabled `fieldset`.
- **A wrapped row left the dash alone.** The dash now goes with the end field (one grid item, so a second line starts with it), and it dims when the range is disabled, by the prop or a `fieldset` (the start field's `aria-disabled`). One row is unchanged (8px either side, same line). Changeset `time-range-dash-wraps-with-end.md`; docs token table gains `opacity.40`.

Not changed, for the maintainer: the shared trigger is a brand-tinted `IconButton` tile where the in-field buttons are neutral and transparent (ADR-0031 chose the `IconButton`); `sharedPicker` has no `open`/`defaultOpen`/`onOpenChange`.

Declined 2026-12-18 (maintainer): `sharedPicker` stays without `open`, `defaultOpen` and `onOpenChange`. No consumer asks for them; they would apply to one mode only, because the two-picker form has no range-level open props either; and adding them later is additive. Revisit if a consumer needs to open the popover from code or react to it opening, as range-level props covering both modes.
Not run: Firefox, WebKit, a real phone, a screen reader, `/verify`. `check-component-bundle-size` reports DataTable CSS at 15.54KB over its 15.50KB budget; TimeRangePicker passes.

## Audit finding 037: focus() on its ref did nothing (2026-12-25, approved; stays Finalized)
**Found:** the `ref` holds a wrapper that can't take focus, so a form library could not move a person to the field when it was wrong.
**Changed:** the ref's `focus()` goes to the first segment ([ADR-0279](../adr/0279-a-wrapper-refs-focus-goes-to-the-first-control-inside-over-moving-the-ref-or-an-imperative-handle.md)). The ref still holds the same element.
**Verified:** from the packed packages in an app outside the repository, in Chromium, Firefox and WebKit, before (failing) and after; a unit test covers all twelve components with such a ref, and React Hook Form was run with a `DatePicker`.

## Full review, 2026-12-26 (approved; stays Finalized)
Its ends are `TimePicker`s, so it takes that component's fixes ([TimePicker](TimePicker.md)); its own files did not change.
**Fixed:**
1. A carried digit is kept, and an input method's digits are read once.
2. With `sharedPicker` and `openOnFocus`, Escape in a half-typed end time put the end back and left the panel open. It now closes the panel and keeps what was typed, as in the start time. The end sits one element deeper, so `TimePicker` now looks for the open button in the whole pair.

**Verified:** the new unit tests and real-browser checks; typing, deleting, pasting and every key the Docs name in Chromium, Firefox and WebKit.
**Not verified:** a real input method (Chromium's simulated one was used, and Firefox's order of events was written out in a unit test), a phone's keyboard, VoiceOver.

## Audit finding 030: field heights in Firefox and Safari (2026-12-26, approved; stays Finalized)
**Found and changed:** in the segments of the picker it is built from. Its own code is unchanged.
**Verified:** every field at every size against a `Button`, in Chromium, Firefox and WebKit (`e2e/browsers.spec.ts`), failing on the old code in all three.
**Not verified:** Safari itself and a phone.
