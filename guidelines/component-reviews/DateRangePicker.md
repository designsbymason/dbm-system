# DateRangePicker — review findings

Sixteenth organism, built 2026-10-25 from the plan the maintainer approved (`/plan-component DateRangePicker`, decisions D1–D9 as recommended). **Finalized 2026-10-25** by the user, after the §9 review pass (`/review-component DateRangePicker`) and its fixes (below), with the items under "Open (not run, for the review pass)" and the not-run list at the end accepted as open. What follows is what was decided and found while building it.

## Decisions
- Two `DatePicker` ends with `showPicker={false}`, one panel of its own anchored to the whole pair, a `[start, end]` value submitted as `name[]`, the range's limits as the end's own reason: [ADR-0129](../adr/0129-daterangepicker-is-two-datepicker-ends-with-one-range-panel-of-its-own-anchored-to-the-whole-pair-and-a-start-end-value-submitted-as-name-array-over-one-combined-field-a-range-mode-on-datepicker-or-a-panel-extracted-from-it.md).
- The calendar chooses the end when opened from the end, shows `[start, ""]` while the end is next, and holds picks by `commitOn`: [ADR-0130](../adr/0130-daterangepickers-calendar-chooses-the-end-when-opened-from-the-end-shows-start-only-while-the-end-is-next-and-holds-calendar-picks-by-commiton-over-restarting-on-every-opening-or-holding-nothing.md).
- `DatePicker` and `Calendar` were not edited. The panel's chrome is `DatePicker`'s stylesheet (imported, `05` §1), its reason-line logic and the anchor, focus hand-back and viewport-room code are written again in `DateRangePicker.tsx` and `DateRangePickerPanel.tsx`; extraction waits for a third consumer.
- No new token and no new dependency. `numberOfMonths` is resolved here (`{ base: 1, sm: 2 }`), so `Calendar` still takes a plain number.
- Bundle: 19.74KB JS / 4.80KB CSS gzipped, so a 22KB JS override with its reason in `check-component-bundle-size.mjs`.

## What was found while building it
- **`Calendar`'s range model needs no change for editing the end.** Handed a controlled `[start, ""]`, it takes the next date as the end and a date before the start as a new start, which is all ADR-0130's "choose the end" needs (the spike was reading `choose` and `ruleBounds` in `Calendar.tsx`, then the unit tests).
- **The ends need the calendar's month names.** `DatePicker` reads the month segment's spoken name from `calendarProps.labels.months`, so `DateRangePicker` forwards just `labels` to each end; a test found it (the month segment read "10" instead of the translated name).
- **A rerender with a new `defaultValue` does not change an uncontrolled pair**, so the unit tests for the length limits render each case on its own.
- **`Alt`+`ArrowDown` still bubbles from an end whose `showPicker` is off:** `DatePicker` calls `preventDefault` before checking `showPicker`, so the range's own group-level handler can't test `defaultPrevented`.
- **A phone check that only measured the panel's edges passed with the full-width form removed** (an anchored panel is shifted to the screen's edges anyway). It now also asserts the panel's computed `max-width` is `none`, and was broken on purpose to see it fail.

## Checks run (2026-10-25)
- `pnpm lint` (ESLint, both typechecks): clean.
- Unit project (whole package): 188 files, 10,316 tests, all passing; `DateRangePicker` is 154 of them across the component (74), server render and hydration (18 variants each), the docs-token guard and `dateRangeValue`.
- Chromium Storybook project (whole package): 285 files, 2,200 tests, all passing; 33 are `DateRangePicker`'s (18 stories and 13 checks). The checks cover the panel's place, font and z-index, a real mouse choosing a whole range inside a `Dialog`, text inserted all at once into each end through `Input.insertText`, the pair's width not moving as digits are typed, 24×24px targets and `Input`-matching height at all five sizes, one month on a phone and two beyond, a full-width panel on a phone, the reason line not changing the panel's height, right-to-left, a keyboard round trip from the end, focus after an outside press, and the presets' targets with a real mouse. Three of them were broken on purpose (the end-first rule, the side offset and the full-width class) and failed.
- Every snippet was typechecked as written against the real components in a throwaway file (a planted bad prop failed it).
- `pnpm build` and `check-component-bundle-size`: within budget.
- Docs page opened in a running Storybook: 11 sections, 18 canvases, the Properties table 48 rows with no empty description, no error display; the presets and limits stories looked at, the latter in dark mode with the Emerald brand, with the calendar open.

## Gaps closed after the first build (2026-10-25, at the maintainer's direction)
Six gaps were named after building it, and all are closed. Decisions: [ADR-0131](../adr/0131-daterangepicker-chooses-months-edits-the-start-from-the-start-requires-both-ends-and-clears-by-remounting-over-a-separate-month-picker-or-restarting.md).
- **Months only:** `granularity="month"` on `Calendar`'s months grid, `["YYYY-MM", "YYYY-MM"]`; the length limits and `numberOfMonths` warn and have no effect. The grid draws no strip between the months chosen (it has no marker for one).
- **A half range can't be submitted:** once one end has a date the other is `required`, so the browser's own message and `aria-required` say so; the message can't be translated through `labels`.
- **Clear empties what is half typed too:** the ends are remounted on clearing (a `key`), and the button shows while any segment holds anything, read from the segments after each render, key and insertion.
- **Edit the start from the start:** `Alt`+`ArrowDown` on the start of a whole range chooses the start and keeps the end, unless the date is after the end or breaks a limit, which starts a new range.
- **A touch tap:** page-dispatched touch checks (a tap on the button, two taps choosing a range, a sideways swipe turning the month without a choice, and taps in the months grid), since CDP touch input fails in CI. A real finger on a real screen is still not covered.
- **One status region:** the two `DatePicker` ends drew an empty `role="status"` whether or not they had a calendar of their own, so the pair had three. With the maintainer's go-ahead `DatePicker` now draws it only with `showPicker` on (see [DatePicker](DatePicker.md)); the pair has one.
- A first formatting run at the wrong print width reflowed the component's own files; they were put back to the repository's long-line style, with some small differences left (trailing commas) in the tests.

## Checks run after the additions (2026-10-25)
Added 15 unit tests and 3 real-browser checks (and the Months-only story); the two checks for the new behaviour were broken on purpose (the start-keeps-end rule, and a month off by one) and failed.

## Open (not run, for the review pass)
- A screen-reader pass, a real phone's on-screen keyboard and touch, Windows high-contrast mode (the ends are `DatePicker`'s and carry its forced-colours check; the range adds no colour of its own), Firefox and Safari, light Emerald and a tablet width.
- The full §9 checklist, including the feature-completeness pass, the Radix `Popover` prop audit and the theming sweep across all four themes.
- `DateRangePicker` imports `DatePicker`'s stylesheet, its types and its `datePickerReason` helper, and `Calendar`'s `calendarHelpers` and `calendarLabels`; a change there needs a look here too.

## `rounded`, 2026-10-25

`rounded` on the pair, as on [DatePicker](DatePicker.md): the calendar's days and month buttons, and by month the month cells, are circles; the strip behind a range keeps its straight edges and the fields keep their corners. Two unit tests and two real-browser checks.

## Final review pass (2026-10-25) and its fixes
The §9 pass (`/review-component DateRangePicker`) found five things, all documentation or coverage; no behaviour was wrong. All are fixed.
- **The component JSDoc was stale:** it now covers months only, `rounded`, editing the start, requiring both ends, `commitOn` on the calendar's picks and the one clear button.
- **Untested public surface:** tests for `container`, a consumer's `onKeyDown`, `onKeyUp` and `onInput` still running beside the pair's own, the `maxRangeDays` and `align` warnings and the by-month limits warning, and every exported type used through `index.ts`; four server-render and hydration variants (by month, by month open and rounded, rounded, by month right to left). Four of the new tests were broken on purpose (the container, both handlers' wrapping, the warning) and failed.
- **The "Design tokens used" table listed tokens the pair never draws** (`icon-size.*`, `space.6`, `bg.neutral-subtle`, `radius.full`, `icon.default`: the rules of `DatePicker`'s in-field buttons, which the ends have off here). The docs guard now reads `DatePicker`'s stylesheet without those rules, and the rows are gone; the pair's own `IconButton`s keep their tokens on that atom's page.
- **Two stories took today from UTC** while the component reads the local date; the one that built a "fully booked" day from it now uses the local date.
- **`defaultOpen` was a dead Playground control** (an uncontrolled pair keeps what it mounted with); the Playground now remounts on it, driven live to confirm. `required` looks inert beside a whole demo range because a whole range already needs both ends; it is behaviour-only, covered by tests.
- **Snippets:** all 20 typecheck as written and the Playground builder's output compiles for six spreads of controls; placeholders (`fullyBooked`, `addDays`, `save`, the range state) now say what they stand for, and a "Round days and months" story and snippet were added.

Checks: `pnpm lint` clean; unit project 188 files, 10,345 tests; Chromium Storybook project 285 files, 2,208 tests; `check-guidelines` 0 warnings.

**Not run at this pass:** a screen-reader pass, a real phone and finger, Windows high-contrast mode, Firefox and Safari, the live "Show code" read on the Docs page, purple dark and a tablet width by eye. Finalized by the maintainer after this pass.

## Reads the nearest DirectionProvider (2026-11-06)
Additive, at explicit direction ([ADR-0177](../adr/0177-an-optional-direction-provider-sets-the-text-direction-for-a-subtree-over-reading-the-page-direction-automatically.md), [ADR-0182](../adr/0182-appshell-grows-a-busy-main-a-whole-page-state-and-a-layer-ladder-and-direction-reaches-the-shell-sidebar-and-navbar-through-a-provider.md)): `dir` left out now follows the nearest `DirectionProvider`; with none, nothing changes. The `dir` JSDoc, the Controls description and the Docs text say so; a unit test and a real-browser check (`DirectionProvider.checks.stories.tsx`) set the direction only with a provider. Finalized status is unchanged.

## Field edges and form reset (batch 7, 2026-12-13; stays Finalized)

A form reset now restores an uncontrolled range and drops held or half-typed input. Changeset `field-review-fixes.md`.

## Batch 7d review and fixes (2026-12-14, approved; stays Finalized)

A full `/review-component` with real clicks, keys and paste, then every finding fixed:

- A disabled `fieldset` dims the pair, and an open calendar closes.
- The panel is no taller than the room beside the pair, and scrolls.
- A pasted `YYYY-MM-DD` is read as that date.
- `autoFocus` no longer takes focus again after a form reset or a clear.
- With `commitOn`, a held range is reported before `onBlur`.
- A read-only pair has no calendar button.
- By month, a change of year is announced.
- The Playground remounts for `granularity`, and the translated story is Persian.

Every new test fails on the old code. `tsc`, lint, the whole unit suite (14468), the story tests of the seven files that use either picker, the build, the bundle budgets (all within), `check-manifest`, `check-changeset` and `check-guidelines` (1 older warning) pass. Checked with real clicks, keys and paste in Chromium. Not checked: screen reader, real phone, Safari, Firefox, Windows high contrast. Not drawn in Figma.

## Batch 8 scoped check (2026-12-16), fixed after approval

In a `Dialog`, Escape on a part-typed date closes the dialog.

Fixed: in a `Dialog`, the first Escape puts a part-typed date back and the dialog stays open.

## Audit finding 037: focus() on its ref did nothing (2026-12-25, approved; stays Finalized)
**Found:** the `ref` holds a wrapper that can't take focus, so a form library could not move a person to the field when it was wrong.
**Changed:** the ref's `focus()` goes to the first segment ([ADR-0279](../adr/0279-a-wrapper-refs-focus-goes-to-the-first-control-inside-over-moving-the-ref-or-an-imperative-handle.md)). The ref still holds the same element.
**Verified:** from the packed packages in an app outside the repository, in Chromium, Firefox and WebKit, before (failing) and after; a unit test covers all twelve components with such a ref, and React Hook Form was run with a `DatePicker`.

Its calendar also has the ring of audit finding 042 ([Calendar](./Calendar.md)).

## Full review, 2026-12-26 (approved; stays Finalized)
**Fixed:**
1. The dash stayed at full strength in a disabled pair, and was left at the end of the first line where the pair wrapped. It is now laid out as `TimeRangePicker`'s, with the end.
2. An empty status region was drawn with `showPicker={false}`.
3. From `DatePicker`: an input method's digits, a delete without a key press, and segments of at least 24 pixels ([DatePicker](DatePicker.md)).

**Verified:** the new unit tests and real-browser checks; typing, deleting, pasting and every key the Docs name in Chromium, Firefox and WebKit.
**Not verified:** a real input method (Chromium's simulated one was used, and Firefox's order of events was written out in a unit test), a phone's keyboard, VoiceOver.

## Audit finding 030: field heights in Firefox and Safari (2026-12-26, approved; stays Finalized)
**Found and changed:** in the segments of the picker it is built from. Its own code is unchanged.
**Verified:** every field at every size against a `Button`, in Chromium, Firefox and WebKit (`e2e/browsers.spec.ts`), failing on the old code in all three.
**Not verified:** Safari itself and a phone.
