# TimePicker

Molecule, Inputs & Forms category. Item 26 of the itemized molecule build order in `04-component-inventory.md`
— a time-of-day field with a popover picker. Built 2026-10-03. **Finalized 2026-10-03** (declared by the user,
after the second round of six additions and a final §9 pass, both below). Per the finalization rule, no further change to the
component's code, stories, docs or tokens without asking first. Known limits left open on purpose: `periodPosition` is the only
control over segment order (no separator prop), and a real phone, Safari and Firefox, and a screen reader were not tried.

The inventory row had no notes, so the interaction model was an open fork and was put to the user (four
options, plus the value shape, the hour cycle and the first version's scope). The answers, and the alternatives
they were chosen over, are [ADR-0029](../adr/0029-timepicker-is-a-segmented-field-with-a-popover-and-an-hhmm-string-value.md).

## What it is

A single (non-compound) component. A `role="group"` of separate segments — hour, minute, optional second, and
AM/PM in the 12-hour cycle — each an `<input role="spinbutton">`, then an optional clear button and a button
that opens a `Popover` of scrollable listbox columns. The value is a 24-hour string, `"HH:mm"` (or `"HH:mm:ss"`
with `showSeconds`), `""` while the field is empty or only partly filled.

- **Typing** follows a native time field: a digit that can't start a two-digit number is the whole number and
  moves on; one that can waits for a second; a digit that doesn't fit is carried into the next segment ("1" then
  "3" in the 12-hour hour is 01 and a 3 in the minutes). Digits of any script are read, `Backspace` clears a
  segment, `ArrowUp`/`ArrowDown` step (wrapping, and along the `step` grid in the minutes), `Home`/`End` go to the
  ends, `ArrowLeft`/`ArrowRight` and a colon move between segments, a letter chooses AM or PM. Text inserted all
  at once (a phone's keyboard, autofill, a paste: "9:5 pm") fills the segments in order.
- **The model is pure**, in `src/internal/time/` (`timeValue.ts`, `segmentEntry.ts`) with its own tests: parsing
  and formatting, the draft-to-value mapping through both cycles, stepping, the digit entry table, the range
  overlap used by the picker. The component keeps a *draft* of the segments beside the committed value, because a
  field is mostly partly filled; the value wins whenever it stops matching the draft (set from outside, an owner
  that ignored a change, a changed `hourCycle`), adjusted during render so no frame shows the old time.
- **The picker** is `Popover` with `align="end"` and no arrow, holding one **wheel** per segment (hour, minute,
  optional second, AM/PM), drawn like a phone's time picker. *It was first a plain list of columns with the chosen
  option filled in; the user then asked for the wheel, and the picker was replaced (ADR-0029's amendment).*
  - **Five rows** (a token) with the chosen one always in the middle, behind one subtle band (`bg.brand-subtle`)
    across every wheel; the numbers scroll behind it. A row's size and opacity follow its distance from the middle:
    full size and strength at the middle, 90% and 68% a row away, 80% and 35% two or more away, in two straight lines
    between, so a number grows into the chosen size as it arrives (`transform` and `opacity` only, from tokens).
  - **Scroll-snap** on a hidden-scrollbar column (`touch-action: pan-y`, `overscroll-behavior: contain`), padded
    by two rows above and below so the first and last values can reach the middle. The mouse wheel and a swipe
    work (a mouse drag does not); a click on a row chooses it and scrolls it to the middle; reduced motion turns the animation off.
  - **Hours, minutes and seconds loop** (59 is followed by 00); AM/PM doesn't (two rows with blanks above and below).
    A loop is drawn as an odd number of copies of its values (enough for about 200 rows) and put back to the middle
    copy, invisibly, each time it comes to rest, so a fling never reaches its ends. Only the middle copy is in the
    accessibility tree (`role="option"`); the others are `aria-hidden` rows.
  - **Choosing is live**, as iOS: the row in the middle is chosen as it passes, if it is allowed and nothing is
    steering the wheel; a disallowed row is moved off to the nearest allowed one (the short way round a loop) when
    the wheel rests. A pick fills the other segments' empty ones with their first value, so it is always a whole time.
    Opening the picker on an empty field chooses nothing until a wheel is moved, clicked or keyed.
  - **Keyboard and assistive technology:** each wheel is one tab stop, a `listbox` whose chosen option is its
    `aria-activedescendant`; `ArrowUp`/`ArrowDown` choose the next allowed value (looping, skipping disallowed ones),
    `Home`/`End` the first and last, `ArrowLeft`/`ArrowRight` move between wheels, `Enter` closes, `Escape` closes and
    returns focus to the button; focus opens on the hours wheel. The keys choose directly and scroll to the value,
    so they don't depend on scrolling (and are testable without it).
  - **Pure arithmetic** for the loop, the nearest-allowed rule and the copy nearest the middle is in `wheelMath.ts`,
    with a table of cases (20 tests). Disabled-by-range is computed from time-interval overlap, not per option.
- **Constraints flag, they don't refuse.** A time outside `min`/`max`, or a minute off the `step`, sets the error
  state and `aria-invalid` and is still reported; the picker only offers what is allowed. A first digit of a
  two-digit segment is already a whole time (a `0` is `00`), so `onValueChange` can report an in-between value
  before the second digit; the Docs page says so.
- **Size and chrome** are `Input`'s: the same border, radius, focus ring (on `:focus-within`) and height at every
  size, measured equal to an `Input` and a `Button` in a real browser. The segments are always left to right.
- **Everything the field says is `labels`** (merged with `mergeDefined`), digits go through `formatNumber`
  (ADR-0021), and the hour cycle is `hourCycle`, never the locale.

New component tokens, `component/time-picker.json`: `segment-width` (2.25ch), `period-character-width` (1.5ch), and the
wheel's `wheel-visible-rows` (5), `wheel-neighbour-scale` (0.9), `wheel-neighbour-opacity` (0.68), `wheel-edge-scale`
(0.8), `wheel-edge-opacity` (0.35). A row is `space.10` tall and a wheel's minimum width is `space.16`.

## Design decisions made during the build

- **The segments are real `<input>`s, not `contenteditable` spans**, so a phone's number keyboard appears. That
  forced the `onChange` path (a mobile keyboard may send no usable key), which is the same typing code fed the
  inserted text.
- **`id` goes on the first segment** so a `FieldLabel`'s `htmlFor` focuses it; the segments keep their own
  `aria-label`s, which win over the label for their names. `aria-labelledby` and `aria-describedby` go on the group.
- **Required and invalid are on the segments, not the group.** The `jsx-a11y` lint rule found the first draft
  put `aria-invalid` and `aria-required` on `role="group"`, which doesn't take either; they are states of the
  spinbuttons, so each segment carries them.
- **`ScrollArea` is not used for the picker wheels** (atom-reuse audit). It makes an overflowing region a tab stop
  of its own, right for reading content and wrong for a listbox that scrolls by its arrow keys, and a wheel needs
  scroll-snap and no scrollbar, so each wheel is a plain scrolling `div`. **`IconButton` is not used** for the clear and
  picker buttons for `Input`'s reason (its boxes are as tall as a `Button`); both are local, with `Input`'s padding
  and compensating margin per size (`CloseButton` is reserved for modal surfaces, ADR-0008). **`Input` itself can't
  be wrapped**, being one `<input>`, so its box is redrawn from the same tokens. `Popover` and `Icon` are reused.
- **The Radix-primitive prop audit** (for `Popover`, the wrapped primitive): `open`/`onOpenChange` mirrored,
  `modal` left off (a picker coexists with the page), `align`, `hideArrow`, `onOpenAutoFocus` (focus goes to the
  chosen option, not the panel), `aria-label` and `className` used; the placement props are `Popover`'s own scope.
- **Colours:** the focused segment is a solid `bg.brand` fill with `text.on-brand`, the clearest "this one" that
  stays AA; the picker's chosen row is the subtle band (`bg.brand-subtle`; changed from `bg.neutral-subtle` at the user's request), with `text.primary` on it, **13.46–15.05:1 across the four themes** (the band against the surface is a faint 1.04–1.11:1: it is a tint, not the only cue, since the chosen number is also the largest and strongest). No new pairing for the rest:
  `text.on-brand`/`bg.brand` is 6.08–8.51:1 across the four themes, `text.primary` on `bg.surface` 13.5–14.1, on
  `bg.neutral-subtle` (the band, the button hover) 9.66–13.53, `text.tertiary` (the placeholder, the colon) on
  `bg.surface` 4.70–8.21, `icon.default` on the hover fill 4.51–5.86 (non-text), measured in a live browser in all
  four themes. **The faded numbers are new pairings and were measured:** `text.primary` at the neighbour opacity over
  `bg.surface` was **3.95:1 at the first proposed 0.6** in the light themes (7.10 dark), under the floor, so it
  was raised to **0.68 (5.03:1 light, 7.10 dark; 0.66 gives 4.73)**; the outer rows at 0.35 are 2.05:1 light, 3.00
  dark, below the floor on purpose, as agreed: the half-cut-off outermost row is a hint of what is beyond, and every
  value is reachable at full contrast by scrolling it to the middle or from the keyboard. A real-browser check
  recomputes the neighbour figure from the drawn opacity in all four themes.

## Follow-up round, 2026-10-03 (at explicit direction, after the wheel)

- **`clearable` prop.** The clear button was turned on only by passing `onClear`, which is hard for an agent to find.
  `clearable` is the switch now, and `onClear` stays an optional notification; to keep existing usage working, `onClear`
  alone also still shows the button, and `clearable={false}` turns it off whatever else is passed
  (`clearable ?? onClear !== undefined`). On `TimeRangePicker` the same, with `onClear` told which end.
- **A cleared field puts AM/PM back to AM** instead of leaving it empty. The empty draft in the 12-hour cycle is now
  `{ period: "am" }` (`emptyDraft`), used for the clear button, a value set to `""` from outside, and a field that
  starts empty, so there is one empty state, not two. **Consequence worth knowing:** because the period starts as AM,
  typing an hour and a minute completes the time as AM straight away (`"09:30"`), where before nothing was reported
  until a period was chosen; typing `p` changes it. `Backspace` on the AM/PM segment still empties just that segment,
  and a PM on its own counts as something to clear while the empty field's own AM does not.
- **The Controls panel showed "Set string" / "Set boolean"** for `min`, `max`, `name` and `defaultOpen` (and would have for
  `clearable`): the meta had controls for them but the Playground's args left them `undefined`, which is the exact
  gap `07` §5's checklist already names ("every controllable prop has an explicit value in the Playground's args").
  **That was missed in the first build.** Every control now has a real value (an empty string for the optional text
  props, `false` for the booleans), `onClear` no longer defaults to a function (so the Playground's defaults are the real
  ones), and the others are `control: false` ("–"). Checked in the live Controls panel for both components: every
  row is a real input or a dash. `TimeRangePicker` had the same gap for `min` and `max`.
- **Prop order** follows the other input molecules (`NumberInput`'s sequence): `size` and `hasError`, then the value
  props (`value`, `defaultValue`, `onValueChange`), the format and limits (`hourCycle`, `showSeconds`, `step`, `min`,
  `max`), the picker (`showPicker`, `open`, `defaultOpen`, `onOpenChange`), `clearable`, `onClear`, the state flags
  (`disabled`, `required`, `readOnly`), `autoFocus`, `name`, `form`, `labels`, `formatNumber`, the `aria-*` props, then
  `id`, `className`, `style`, `data-testid` last. The type declarations, the stories' `argTypes` and each Docs page's
  `propOrder` were reordered together, and the native Controls panel and both Docs Properties tables and Playground
  were read live to confirm the same order everywhere.

## Findings

- **AM/PM was cut off** ("AN"): sized from the digits' width in `ch`, and an M is about 1.6 of them. Found by
  looking at a screenshot of the sizes. It has its own per-character token now, and a real-browser check that no
  segment's text overflows its box at any size, with an `a.m.`/`p.m.` label too.
- **A segment exactly two `ch` wide scrolled sideways** for "59" at xs: the font's digits aren't one width. The
  token has a quarter of a digit to spare, found by the same overflow check.
- **The clear and picker buttons were 20 × 20px at xs**, under WCAG 2.5.8's 24 (`Input`'s own clear button has the
  same arithmetic; not touched here). Held to `space-6` at xs with the margin worked from that, so the row is still
  a `Button`'s height; a check measures every button at every size.
- **Text inserted all at once was processed as its last character.** Found by typing into the field through the
  browser tool, which inserts the whole string in one `input` event: "041" gave hour 01. The typing code now takes
  a string and threads the draft, the pending digit and the current segment through it; it also handles a pasted
  "9:5 pm", and a separator only finishes a segment that has been typed into, so "9:30" isn't read as skipping the
  minutes. Covered in jsdom and by a real-browser story using the browser's own text insertion.
- **A carried digit left focus behind** ("1" then "3" moved the 3 into the minutes but left focus on the hour); found
  by a unit test.
- **React bubbles a portaled event to the portal's React parent**, so a press on a picker option reached the
  field's own press handler and was sent to a segment instead of choosing. Fixed by only acting on a press whose
  target is inside the field's own DOM; the unit test for choosing from the picker caught it. The press handler
  itself (a press on the padding or a colon focuses the nearest segment, as a native time field does) makes the
  whole box a target.
- **The picker's labels were padded twice** ("0001"): the formatter already pads.
- **`scroll-snap-stop: always` stopped programmatic scrolls after one row** (found in the wheel round: a scroll of three
  rows ended one row along, so a live-choice check saw 11 and not 13). It also stops a real fling at every row, the
  opposite of a wheel, so it is not used. A half-row position can't be held under `mandatory` snapping, so the fade
  check switches snapping off to measure it.
- **The recentring check didn't bite** until it flung more than a whole copy: with a single row of scroll the wheel
  never left the middle copy, so removing the recentring passed. It now scrolls 30 rows (more than the 24 of a copy)
  and fails without it.
- **A click on a segment closes the picker** (the picker is non-modal, so a press outside it dismisses it, and the
  segment is outside): reading the picker while typing needs the value set from outside, which is what the wheel
  following the value is tested with.
- **Lint:** `aria-invalid`/`aria-required` on a group (above), a pointer handler on a non-interactive element
  (disabled with the reason: it is a convenience, the segments are keyboard-operable), and `autoFocus`
  (the component's own prop, as in `Slider`).

## Verified

- Unit: the pure model (about 40 cases: every minute of the day round-trips, every hour through both cycles with and
  without seconds, the digit-entry table, stepping and wrapping, range overlap), and `TimePicker.test.tsx` (about
  70): segments and ranges announced, typing and carrying, stepping and the ends, an owner that ignores a change,
  a value set from outside and an unreadable one, the hour cycle changing, a half-typed time surviving, the hidden
  form input, `formatNumber` and `labels` (with an `undefined` entry), validity, disabled and read-only, the clear
  button, the picker end to end (what it lists, the chosen option and tab stop, committing and filling defaults,
  arrow keys and `Enter`/`Escape`, disabling by range, skipping disabled options, controlled open), `FormField`
  wiring and a label click, standard props and spread order, `StrictMode`, and axe closed (four configurations)
  and with the picker open.
- Real browser (Chromium, hidden `!dev` stories): height equal to `Input` and `Button` at all five sizes, width
  unchanged as it fills, one tab stop per segment then the buttons then the next control, right to left (digits keep
  their order, the buttons follow the page, `ArrowRight` still goes on to the minutes), forced colours (the focused
  segment in `Highlight`/`HighlightText`, the box and the picker's band outlined), text insertion, no segment clipping
  its text, every button 24px, a press on the padding focusing the nearest segment, **and, for the wheel:** five
  rows tall with the chosen row centred on the band in every wheel, the numbers at 100/90/68/80/35% and growing
  between rows, scrolling choosing live and resting exactly on a row, looping (23 to 00, backwards, and a fling of
  more than a copy put back to the middle copy), a disabled row moved off to the nearest allowed one without ever
  being reported, a click bringing a row to the middle, opening on an empty field choosing nothing, the picker
  inside a phone's width with four wheels, the wheel's focus ring drawn inside it, the keyboard, and the neighbour
  contrast in all four themes. A real mouse-wheel scroll in a live browser moved a wheel and the field with it. **Broken on purpose, to see them fail:** the height padding, the segment width, the forced-colours block, the
  recentring (after the check was strengthened) and the disabled-row snapping each failed their check.
- Live in Storybook: both Docs pages (every template heading, Properties tables with every Default filled and no
  empty description, Playground controls, every "Show code" settled), the sizes, the open picker, a real focus and
  typed digits in dark mode, and the contrast figures above in all four themes.
- Snippets typechecked against the real components (a planted bad prop failed it).
- Whole package: `eslint`, both typechecks, `pnpm build`, the bundle-size check (TimePicker 7.07KB JS / 2.00KB CSS
  gzipped, `TimeRangePicker` 7.49 / 2.04), the Foundations token-coverage check, 5,035 unit tests, 947
  Storybook-project tests, the 8 visual tests, and `pnpm audit` (only the already-accepted `braces` advisory).

## Second round: six additions (2026-10-03)

Asked for after the first review listed what a form field still lacked. The two that are real forks are
[ADR-0030](../adr/0030-timepicker-holds-its-report-with-commiton-and-validates-through-a-hidden-time-input.md); the rest
follow existing patterns.

- **Field-level `onFocus`/`onBlur`.** Once on arriving, once on leaving; moving between segments, buttons and the
  portaled picker is neither. The picker is portaled but React bubbles its events here, so containment is judged on
  the DOM (`group` and the picker's own element) and an `inside` flag, not on the event's path.
- **`commitOn`** (`"change"` | `"complete"` | `"blur"`). The draft-versus-value rule gained a `dirty` flag: a held
  edit is allowed to differ from the value until something outside changes it; the sync key is the value with the
  hour cycle and seconds. All reports go through one `report` that compares with the latest value, kept in a ref
  refreshed after every render (so an owner that ignores a change is still undone).
- **Form validation.** The hidden input is a `type="time"` one, visually hidden but with real layout (a `display: none`
  control can't be reported on) and zero size, on the field's lower edge. `required` is native; a half-filled field and
  an unavailable time set a custom message from `labels.incomplete` / `labels.unavailable`. `proxy.focus()` (what a
  browser does to show its message) moves focus to the first empty segment.
- **`isTimeDisabled`** and **`secondStep`.** `isTimeAllowed` takes both; the picker's rows are disabled by
  `hasAllowedTime` (an option is disabled only if nothing it can lead to is allowed: an hour by its minutes, a minute
  by its seconds, AM/PM by its twelve hours), which replaced `overlapsRange`. It also fixed a gap: with a `step` of 15
  and a `min` of 08:50 the 8 o'clock hour used to look reachable though no :00/:15/:30/:45 minute in it is. A time
  the predicate rules out is flagged and reported, like `min`/`max`.
- **`periodPosition`** (`"end"` | `"start"`). Only the AM/PM segment moves (hour, minute, second keep their order);
  the wheel follows; the separator is drawn only between two numbers; typing a period first moves on to the hour, and a
  letter typed among the numbers sets the period without moving; the `id`, `autoFocus` and the clear button's focus go
  to the first segment drawn; the picker's initial focus stays on the hours wheel by name.
- **`openOnFocus`.** Opens when a *segment* gets focus from anywhere but another segment (so Shift+Tab, which reaches
  the picker button first, still opens it on the next stop). Focus stays on the segment: `onOpenAutoFocus` and
  `onCloseAutoFocus` leave it alone, and `onInteractOutside` ignores targets inside the field (without it, moving
  between segments dismissed the picker). The segments ask for no phone keyboard (`inputMode="none"`).
  `TimeRangePicker` opens the other end's picker when focus moves across.

Found while doing it: an early rule ("only entry to the field opens it") never opened on Shift+Tab, caught by the
real-browser story rather than the unit tests; and `isTimeDisabled` tests that rerendered with `showSeconds` kept the
old uncontrolled value (incomplete in the new shape), so they render fresh.

Verified: 47 new unit cases for the field, 6 for the range, 11 for the model; every new behaviour **broken on purpose,
to see it fail** (blur containment, focus dedupe, holding, flushing, the outside-interaction guard, period advance, custom
validity, the separator rule, the proxy's focus hand-over); 4 new real-browser stories (open on focus keeping focus and
typing, focus events across the picker with Radix's real focus return, form validation focusing the segment, period-first
order in the field and the wheels); the snippets typechecked against the real components; looked at in Storybook (open on
focus, period first). Whole package: `eslint`, both typechecks, build, bundle-size, 5,101 unit tests, 957 Storybook-project tests.

Still open from this round: the browser's own validation bubble was not looked at (only that the form refuses and focus
goes to the segment), a real phone with `inputMode="none"` was not tried, and a locale that writes the minutes before the
hours or uses another separator is not covered (`periodPosition` is the only ordering control).

## Final review before Finalizing (2026-10-03)

Re-ran `06` §9 against the component as it now stands (after the second round), by reading the source and measuring:
spread order (`{...props}` first, `role` last), `labels` through `mergeDefined`, no `any`, SSR (browser globals only in
handlers and guarded), the target sizes, theming (no new colour), the Docs page in Storybook (every template heading, no inert
controls, defaults filled; `labels` shows its defaults in the description, as before) and the tokens table (unchanged, test-checked).
Gaps found and closed: the axe scans had never run against the newer states, so there is now one for a form with `name`,
`required`, `commitOn`, `periodPosition` and `openOnFocus` (clean); and nothing ran the held-report and focus paths under
`StrictMode`, so there is a test (clean). Nothing else needed a change. Unit 5,128 and Storybook-project 963 tests pass;
lint, both typechecks and build clean; `pnpm audit` shows only the already-accepted advisory.

## Not checked, or open

- **A real phone keyboard, a real swipe, a screen reader, Safari and Firefox.** Insertion is exercised with
  Chromium's own text insertion; scrolling with a programmatic scroll in tests and a real mouse wheel by hand; touch
  momentum and Safari's scroll-snap are not tried; announcements are reasoned from the ARIA roles, not heard. Firefox
  has no scroll-driven animation, which is why the fade is set from script, not CSS alone.
- **Scroll events and the live choice.** A very fast fling reports every row it passes (like iOS), so
  `onValueChange` can be called many times; the Docs page says each call is the current time.
- **WCAG 2.5.8 for the segments** was recorded here as under 24 × 24; they are now at least 24 × 24 (`space.6`).
- **A picker option scroll that moves the page.** `scrollTop` is set on the column, not `scrollIntoView`, so the page
  doesn't move; not tried inside a scrolling ancestor with `hideWhenDetached`.
- **`dir` below `body`.** The picker is portaled to `body`; same as `Popover` and `HoverCard`.

## Post-Finalization defect fix (2026-10-10, at explicit direction) — a quick second key could be reverted on a busy page

CI failed three times on `Open the picker, choose with the arrow keys, close with Escape` (hour 11 or 10 where 12 was expected), including after the check itself was made patient, so the cause was not test timing. It reproduces: two quick ArrowDowns at 20x CPU throttle, after other stories in the same page, reported `11:00`, then `10:00`, then `11:00`, ending an hour short. The wheel's `settle()` runs 140ms after the last scroll event; with the main thread stalled the smooth scroll toward the new row had not moved yet, so it read the row in the middle (still the old one), reported that, and `recentre()` could cancel the scroll. A second key then stepped from the reverted value.

`settle()` now waits while a target is pending and the scroll position has not reached it (re-arming its timer, up to 12 times, in case something else took the scroll away), and only then reads the wheel as at rest. A new hidden check, `QuickKeysOnABusyPageNeverGoBackwards`, runs three pairs of quick ArrowDowns at 20x throttle and asserts the hour ends on +6 and the reported values only ever move forward; it fails on the previous code every time (4 of 4) and passes on the fix. A defect fix, so the three-question test (`06-engineering-standards.md` §9) keeps TimePicker Finalized.

## Change after Finalization: the focus ring is drawn on the field's own edge (2026-10-11)
The same field-family rule as `Input`'s (see [Input.md](Input.md) and `05-component-api-conventions.md` §6): the ring sits on the field's own edge, the corners are not tightened while focused, and an invalid field keeps the ring in the danger colour. Covered by the shared real-browser check; the four themes and a real phone were not looked at live.

## Icons at the input's own step, 2026-10-19 (visual change; stays Finalized)

At explicit direction, following `Input`'s own change (see [Input](Input.md)): the icons this component draws in the field are the same step as its `size` (`xs` 12px … `xl` 32px) instead of one step below it. The clock and clear buttons' compensating margins are recomputed, with `space.2` of padding at `lg` and `xl` (was `space.3`) so the larger button stays inside the field's padding; the field is no taller than a plain `Input` (measured). `TimeRangePicker` is built on this component, so its two fields follow; its own picker button is an `IconButton` at its `size` and was not changed. A real-browser check in `Input.checks.stories.tsx` measures the icons at every size.

## Review fixes, 2026-12-13 (at explicit direction; stays Finalized)

- **Looped copies of an unavailable row looked enabled** (with `max="10:00"`, the 22 and 23 above 00). Every copy now
  carries `data-disabled`, which the style reads; `aria-disabled` stays on the middle copy.
- **Forced colours drew unavailable rows like the rest.** They are `GrayText` now.
- **A delete sent with no key press** (some phone keyboards) did nothing; the input event now empties the segment.
- **A form reset** did not restore `defaultValue`. It does now, as `NumberInput` does; a controlled field keeps its value.
- **The widest field overflowed 320px** (`xl`, seconds, AM/PM, both buttons: 324px). The buttons move under the
  segments together where there is no room; in a row beside wider fields it keeps its own width (`flex-shrink: 0`).
- **A read-only field showed a disabled picker button that looked enabled.** The button is gone, as the docs said.
- The translated story and its snippet are Persian with `lang="fa"`; the Playground remounts for `defaultValue` and
  `defaultOpen`; Docs corrected (no mouse drag, forced colours, `space.6`, target sizes).

Checked in Chromium (stories and screenshots). Not checked: a real phone, Safari, Firefox, a screen reader.
`TimeRangePicker`'s own picker button (`picker="shared"`) has the same read-only look and was not changed.

## Batch 8 scoped check (2026-12-16), fixed after approval

At 844×390 the wheel panel runs off the top (up to 49px) with no scrolling. Under a disabled `fieldset` the field does not look disabled, and an open panel stays and still changes the value.

Fixed: the panel stays on a short screen and scrolls (with about 165px of room a wheel column is taller than the panel, so its ring is cut at the bottom); a disabled `fieldset` closes it and gives the disabled look. Not changed: Escape in the field still closes a surrounding `Dialog`.

## Accessibility follow-up, phase 1 (2026-12-16), approved

In a `Dialog`, the first `Escape` on a time not yet reported puts it back. With the default `commitOn` a digit over a complete time is reported at once, so the dialog closes.

## Full review (2026-12-17), batch 9b

Full §9 pass, read-only except the change below. Lint, unit (208), Storybook tests (47), check-guidelines and check-figma-map pass. Checked in Chromium with real keys: Escape in a `Dialog` reverts a part-typed time and the second press closes the dialog; a disabled `fieldset` dims the field and disables the segments and the picker button; three wheel rows at 320×300; dark Emerald at all sizes; the Docs page and a Playground control. Shared tests (`useHoldEscape.test.tsx`, `disabledFieldsetPanels.test.tsx`) already cover the Escape revert and the fieldset.

Fixed (approved): the Accessibility section of the Docs page now says a surrounding disabled `fieldset` dims the field and closes the picker. Docs only, stays Finalized.
Nits, fixed 2026-12-18: the field press guard uses `off` (so a surrounding disabled fieldset is honoured, as the rest of the component does), and the actions `<span>` children are indented.
Not run: `/figma-drift TimePicker` (needs Figma; no prop added since the map was matched), Firefox, WebKit, a real phone, a screen reader, `/verify`.

## Audit finding 037: focus() on its ref did nothing (2026-12-25, approved; stays Finalized)
**Found:** the `ref` holds a wrapper that can't take focus, so a form library could not move a person to the field when it was wrong.
**Changed:** the ref's `focus()` goes to the first segment ([ADR-0279](../adr/0279-a-wrapper-refs-focus-goes-to-the-first-control-inside-over-moving-the-ref-or-an-imperative-handle.md)). The ref still holds the same element.
**Verified:** from the packed packages in an app outside the repository, in Chromium, Firefox and WebKit, before (failing) and after; a unit test covers all twelve components with such a ref, and React Hook Form was run with a `DatePicker`.

## Full review, 2026-12-26 (approved; stays Finalized)
**Fixed:**
1. A carried digit was lost: in 12 hours `1`, `3`, `0` gave 01:00, not 01:30, since leaving the hour cleared the digit just carried into the minutes. Each segment now clears only its own. `DatePicker` had this fix since it was built.
2. An input method's digits were read again at every step of the composition (`12` gave 11, then 12). Each step is now read from where the composition began; the segment keeps the raw text, and focus moves on when it ends (`internal/useSegmentComposition.ts`, shared with `DatePicker`). `onValueChange` hears the time so far, or waits for the end with `commitOn="complete"`.
3. The forced-colours checks clear their emulation.

**Verified:** the new unit tests and real-browser checks; typing, deleting, pasting and every key the Docs name in Chromium, Firefox and WebKit.
**Not verified:** a real input method (Chromium's simulated one was used, and Firefox's order of events was written out in a unit test), a phone's keyboard, VoiceOver.

## Audit finding 030: field heights in Firefox and Safari (2026-12-26, approved; stays Finalized)
**Found:** at `lg` and `xl` the segments were taller than their line in Firefox and WebKit, so the field was 3 to 6px taller than a `Button`.
**Changed:** a segment's height is set (24px, or its line where that is taller), not a minimum. The range picker draws with the same segments.
**Verified:** every field at every size against a `Button`, in Chromium, Firefox and WebKit (`e2e/browsers.spec.ts`), failing on the old code in all three.
**Not verified:** Safari itself and a phone.
