# DatePicker — review findings

Ninth organism, built 2026-10-17 with the `06-engineering-standards.md` §9 checklist applied as it was written. **Finalized
2026-10-17** by the user, after the review pass (`/review-component DatePicker`) and its fixes (below), with the items under
"Open at the end of the review" accepted as open. What follows is what was decided and found while building it.

## Decisions
- A single date in three segments with a `Calendar` popover, an explicit `format`, and no range or time part: [ADR-0082](../adr/0082-datepicker-is-a-single-date-segmented-field-with-a-calendar-popover-and-an-explicit-format-over-a-masked-text-input-a-range-mode-or-a-date-time-field.md).
- The field's box is drawn exactly as `TimePicker`'s (its stylesheet's rules, with the AM/PM and wheel rules removed and a four-digit year segment added), so it matches `Input`'s height at every size and draws its focus ring on its own edge. `DatePicker` is in the field-focus-ring check list (`05` §6).
- The calendar is `Calendar` in single mode (or, by month, `Calendar`'s months grid: [ADR-0084](../adr/0084-datepicker-chooses-a-month-with-a-granularity-prop-that-reuses-calendars-months-grid-over-a-separate-monthpicker.md)); `min`, `max`, `isDateDisabled`, `weekStartsOn`, `showTodayButton` and `today` are `DatePicker`'s own props and everything else goes through `calendarProps` (the props the field owns are left out of its type).
- Segment entry is its own module (`internal/date/dateEntry.ts`, with its own tests), not shared with `TimePicker`'s; the reasons are in ADR-0082.
- Two component tokens, `date-picker.segment-width` and `date-picker.year-width` (`03` token table). No other new token; the panel's width is `Radix`'s available width, and the rule for it is doubled (`.panel.panel`) so it beats `Popover`'s `max-width` whatever order the stylesheets load in.
- Bundle: 15.85KB JS / 3.83KB CSS gzipped after the additions and fixes below, so an 18KB JS override with its reason in `check-component-bundle-size.mjs`.
- No new dependency.

## Shared hook
`useViewportRoom` moved from `Combobox`'s folder to `internal/` (approved by the maintainer) now that two components use it; a file move and one import, with no change to `Combobox`'s behaviour, API or output, so its Finalized status stands.

## Added after the first build (2026-10-17, at the maintainer's direction)
- **The panel is anchored to the whole field** with a trigger-less Radix anchor, and has `side`, `align` and a `presentation` (`"full-width"` spans the visible screen, with a map like `Combobox`'s): [ADR-0083](../adr/0083-datepicker-anchors-its-panel-to-the-whole-field-with-a-trigger-less-radix-anchor-and-offers-side-align-and-a-full-width-presentation-over-the-popover-molecule-and-its-button.md). This replaces the button-anchored panel, and the "starts left of a narrow field" finding below no longer applies. The button toggles the state itself; focus is handed back to it on close, except after a press elsewhere.
- **`presets`:** `{ label, value }` buttons in a named group under the calendar; a value is a date or a function of today's date; one outside `min`/`max` or unavailable is disabled.
- **`min="today"` and `max="today"`**, following the `today` prop or the browser's date once loaded (nothing is held back before, so a server render and the first client render agree).
- **`unavailableReason`:** a reason makes a date unavailable, is added to the day's accessible name (without a dot marker, which `getMarker` would draw), is shown on a reserved line under the calendar while that day has focus or the pointer, and is the form message for a typed date. A check measures that the panel does not change height as the reason appears.
- **Bound messages:** `beforeMin` and `afterMax` labels say the bound as the field writes dates (`"Choose 05.10.2026 or later"`).
- **`granularity="month"`:** [ADR-0084](../adr/0084-datepicker-chooses-a-month-with-a-granularity-prop-that-reuses-calendars-months-grid-over-a-separate-monthpicker.md). Month segment announced by name in both modes ("October"), from the calendar's own `months` labels.
- **Not done, on purpose:** the preset functions are not asked on a server (they need today); `isDateDisabled` and `unavailableReason` do not grey out the months grid.

## What was found while building it
- **Carrying a digit into the next segment lost it.** Typing "1" then "3" in the month finishes the month and carries the 3 into the day as a first digit; moving focus to the day fired the month's blur, which cleared the *shared* pending-digit state, so a following "1" started the day afresh instead of making 31. The blur now clears only its own segment's digits. (`TimePicker` clears pending state in the same way on blur; its carry case is exercised by a test that doesn't type a third digit, so it was not changed here.)
- **A separator key moves on whether or not a digit was typed**, as in a native date field; the "only after a digit" rule applies to pasted and inserted text, where `touched` is meaningful.
- **A programmatic `.click()` did not open the calendar in the preview, a real click did**; the real-browser checks use a real pointer through the DevTools Protocol, as `Dialog.checks.stories.tsx` does.
- **The panel measured wider than the field and was shifted by collision handling** when it was anchored to the button, so a field narrower than the 300px panel saw it start left of the field. Fixed by anchoring to the whole field (ADR-0083).
- **Field height is `Input`'s, not `Button`'s:** the field is 2px shorter than a `Button` of the same size (as `TimePicker`'s is). Copy and the check say `Input`.
- **Calendar day state is on the cell, not the button:** `aria-disabled` and `aria-selected` are on the `td`, so tests read the day's `closest("td")`.

## Review pass (2026-10-17) and its fixes
The §9 review (`/review-component DatePicker`) found twelve things; all are fixed.
- **Focus dropped to `<body>` after a keyboard-opened close** if an earlier opening had been closed by a press elsewhere (`interactedOutside` was reset only by the button). Reset on every opening, and focus now goes back to where the panel was opened from: the segment for `Alt`+`ArrowDown`, the button otherwise.
- **The day that is already chosen did nothing**: `Calendar` doesn't call `onValueChange` for an unchanged date, so the panel stayed open. The panel treats a press on it as a choice (reporting nothing, announcing it).
- **The five public types were not exported** (`DatePickerGranularity`, `DatePickerPreset`, `DatePickerPresentation`, `DatePickerSide`, `DatePickerAlign`); a test now uses them through `index.ts`.
- **A value that doesn't fit the granularity read as empty without a word.** A development warning now names it; the Playground story and its snippet cut the demo date to its month when `granularity` is switched.
- **The reason line went stale** across closing and reopening, and when focus moved to a preset or an arrow. It lives in the panel, so it starts empty on each opening, and anything that isn't a day clears it.
- **`container`** added (Radix-primitive prop audit), as `Combobox` has; the other layer props stay unexposed on purpose.
- **A chosen date is now announced** ("Date chosen: …", `labels.chosen`) through a status region in the page from the start, using the shared `useAnnouncement`; focus returns to a button whose name doesn't change, so nothing else said it.
- **The year a stepped empty year starts at** and the month grid's fallback used the UTC year while `today` is the local date; both use `today`, else the browser's date.
- **A development warning for `align` with a full-width panel**, as `Combobox` has.
- **`DatePicker.tsx` was 819 lines.** The value, draft and typing are `useDatePickerValue.ts`, the panel's contents are `DatePickerPanel.tsx`, and the component is the field, the keys and the layer.
- **Tests added:** both focus paths in jsdom and a real browser, the chosen day chosen again (mouse and Enter), the reason line's reopen, focus and pointer paths, the exported types, the value warning, `container`, the announcement, the year fallback and the `align` warning; the preset buttons' target size is in a real-browser check. The new tests were broken on purpose once to see them fail.
- ADR-0082's stale 16KB figure is amended.

## Checks run (2026-10-17)
- `pnpm lint` (ESLint, both typechecks): clean.
- Unit project: `DatePicker` 172 tests across the component, server render and hydration (11 variants each), the docs-token guard and `dateEntry` (30), all passing, plus `storySnippets.test.ts`.
- Chromium Storybook project: 28 stories for `DatePicker` and its checks, plus the two new field-focus-ring cases, all passing. The checks cover the panel's place, font and z-index, a real mouse choosing a day inside a `Dialog` and inside a `Popover`, text inserted all at once through `Input.insertText`, the field's width and segments not moving as digits are typed, 24×24px targets and Input-matching height at all five sizes, right-to-left order, a keyboard round trip, focus not pulled back after a click elsewhere, controlled round trip and forced colours. The height check was broken on purpose once to see it fail.
- Docs page opened in a running Storybook: 11 sections, 14 canvases, the Properties table with every default as written, no error display; dark mode with the Emerald brand looked at with the calendar open.
- `pnpm build` and `check-component-bundle-size`: within budget.

## Open at the end of the review
- `DatePicker` imports `CalendarPicker`, `calendarHelpers`, `buildLabels` and `Calendar`'s stylesheet from `Calendar`'s folder (ADR-0084); a change there needs a look here too.
- Not run: a screen-reader pass, a real phone's on-screen keyboard, Windows high-contrast mode (only Chromium's emulation), Firefox and Safari, light Emerald and a tablet width, and a fresh contrast measurement of the reason line and the preset buttons (both are existing token pairings).
- The related-card preview scales a `Calendar` to half size with a transform.
- Making the full-width presentation the default below `sm` waits for a real device ([ADR-0083](../adr/0083-datepicker-anchors-its-panel-to-the-whole-field-with-a-trigger-less-radix-anchor-and-offers-side-align-and-a-full-width-presentation-over-the-popover-molecule-and-its-button.md)).

## Icons at the input's own step, 2026-10-19 (visual change; stays Finalized)

At explicit direction, following `Input`'s own change (see [Input](Input.md)): the icons this component draws in the field are the same step as its `size` (`xs` 12px … `xl` 32px) instead of one step below it. The calendar and clear buttons' compensating margins are recomputed, with `space.2` of padding at `lg` and `xl` (was `space.3`) so the larger button stays inside the field's padding; the field is no taller than a plain `Input` (measured). A real-browser check in `Input.checks.stories.tsx` measures the icons at every size.

## Status region only with a calendar (2026-10-25, authorized fix; stays Finalized)

At explicit direction, while building [DateRangePicker](DateRangePicker.md): the empty `role="status"` region the field announces a chosen date in is drawn only when `showPicker` is on. With the calendar off nothing can be announced there, and two of them were an empty region apiece inside every `DateRangePicker`. Additive to what anyone hears or sees (the only change is a DOM node that never had text, gone when `showPicker={false}`), so it stays Finalized under the three-question test; one unit test checks it.

## `rounded`, 2026-10-25 (authorized addition; stays Finalized)

At explicit direction: a `rounded` prop (default `false`) draws the calendar's days and month buttons as circles, and the cells of the grid of months by month, by putting `Calendar`'s own `rounded` class on the months wrapper and passing the prop to its buttons. Only the panel changes; the field keeps its corners. It replaces `rounded` through `calendarProps`, whose type now leaves it out (unpublished, so no migration). Purely additive: no existing value renders differently, so the component stays Finalized, with the new surface's own mini-pass (JSDoc, Storybook control and Playground snippet, Docs line, two unit tests and a real-browser check of the radii, broken on purpose once to see it fail).

## Reads the nearest DirectionProvider (2026-11-06)
Additive, at explicit direction ([ADR-0177](../adr/0177-an-optional-direction-provider-sets-the-text-direction-for-a-subtree-over-reading-the-page-direction-automatically.md), [ADR-0182](../adr/0182-appshell-grows-a-busy-main-a-whole-page-state-and-a-layer-ladder-and-direction-reaches-the-shell-sidebar-and-navbar-through-a-provider.md)): `dir` left out now follows the nearest `DirectionProvider`; with none, nothing changes. The `dir` JSDoc, the Controls description and the Docs text say so; a unit test and a real-browser check (`DirectionProvider.checks.stories.tsx`) set the direction only with a provider. Finalized status is unchanged.

## Field edges and form reset (batch 7, 2026-12-13; stays Finalized)

A form reset now restores an uncontrolled date; in a box narrower than the field the buttons wrap instead of leaving it; a read-only field no longer draws the calendar button. Changeset `field-review-fixes.md`.

## Batch 7d review and fixes (2026-12-14, approved; stays Finalized)

A full `/review-component` with real clicks, keys and paste, then every finding fixed:

- A disabled `fieldset` dims the field, and an open calendar closes (`internal/useCloseWhenDisabled.ts`).
- The panel is no taller than the room beside the field, and scrolls.
- A whole date written as the value is (`2026-10-03`), inserted at once, is read as that date in any format.
- By month, a change of year is announced.
- The Playground remounts for `defaultValue`, `granularity` and `defaultOpen`.
- The translated story is Persian, with `lang` and the calendar's own labels.

Every new test fails on the old code. `tsc`, lint, the whole unit suite (14468), the story tests of the seven files that use either picker, the build, the bundle budgets (all within), `check-manifest`, `check-changeset` and `check-guidelines` (1 older warning) pass. Checked with real clicks, keys and paste in Chromium. Not checked: screen reader, real phone, Safari, Firefox, Windows high contrast. The Figma set has no drift: no property or token changed.

## Batch 8 scoped check (2026-12-16), fixed after approval

In a `Dialog`, Escape on a part-typed date closes the dialog.

Fixed: in a `Dialog`, the first Escape puts a part-typed date back and the dialog stays open.

## Audit finding 035: two copies of Radix in a new install (2026-12-24, approved; stays Finalized)
**Found:** in a new install since 2026-12-17, no day could be chosen inside a `Dialog` or `Drawer`, with the mouse or the keyboard, and Escape closed both. The component's code was not at fault: caret ranges gave the app a second copy of Radix's layer and focus packages, which this repository's lockfile hid.
**Changed:** every Radix dependency is an exact version ([ADR-0273](../adr/0273-every-radix-package-is-asked-for-by-one-exact-version-over-pinning-only-the-overlay-packages-or-leaving-ranges-to-the-lockfile.md)). No code, prop or look changed.
**Verified:** from the packed packages in an empty app with no lockfile, in Chromium, Firefox and WebKit, before (failing) and after: chosen with the mouse, chosen with the keyboard, and closed with Escape alone, inside both a `Dialog` and a `Drawer`. `check-fresh-app` now fails on a second copy of any Radix package in a new install, on every push and weekly; its real-browser steps use `Combobox` and `Select` in a `Dialog`, not this component.
**Not verified:** a real iPhone or Android phone, and a screen reader.

## Audit finding 037: focus() on its ref did nothing (2026-12-25, approved; stays Finalized)
**Found:** the `ref` holds a wrapper that can't take focus, so a form library could not move a person to the field when it was wrong.
**Changed:** the ref's `focus()` goes to the first segment ([ADR-0279](../adr/0279-a-wrapper-refs-focus-goes-to-the-first-control-inside-over-moving-the-ref-or-an-imperative-handle.md)). The ref still holds the same element.
**Verified:** from the packed packages in an app outside the repository, in Chromium, Firefox and WebKit, before (failing) and after; a unit test covers all twelve components with such a ref, and React Hook Form was run with a `DatePicker`.

Its calendar also has the ring of audit finding 042 ([Calendar](./Calendar.md)).

## Audit finding 001: the shadow in a dark theme of any name (2026-12-25, approved; stays Finalized)
The shadow is the theme's own `shadow.*` token, and no longer depends on the theme's name ([ADR-0287](../adr/0287-each-theme-sets-its-own-shadows-raised-edge-and-colour-scheme-over-components-reading-the-themes-name.md)). The shipped themes look the same.

## Full review, 2026-12-26 (approved; stays Finalized)
**Fixed:**
1. An input method's digits were read again at every step (`12` gave 11, then 21 in the next segment). As `TimePicker` ([TimePicker](TimePicker.md)).
2. A delete that comes without a key press (some phone keyboards, Cut) was ignored; it empties the segment.
3. Segments were under 24 by 24 pixels at the smaller sizes (16 by 14 at `xs`). They now have `TimePicker`'s least size, so the field is a few pixels wider up to `md`; its height is the same in Chromium, and at `md` now matches in Firefox and WebKit too.
4. The forced-colours check clears its emulation, and the Figma map names the right hover border and calendar size.

**Verified:** the new unit tests and real-browser checks; typing, deleting, pasting and every key the Docs name in Chromium, Firefox and WebKit.
**Not verified:** a real input method (Chromium's simulated one was used, and Firefox's order of events was written out in a unit test), a phone's keyboard, VoiceOver.

## Audit finding 030: field heights in Firefox and Safari (2026-12-26, approved; stays Finalized)
**Found:** at `lg` and `xl` the segments were taller than their line in Firefox and WebKit, so the field was 3 to 6px taller than a `Button`.
**Changed:** a segment's height is set (24px, or its line where that is taller), not a minimum. The range picker draws with the same segments.
**Verified:** every field at every size against a `Button`, in Chromium, Firefox and WebKit (`e2e/browsers.spec.ts`), failing on the old code in all three.
**Not verified:** Safari itself and a phone.
