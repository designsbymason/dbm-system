# CommandPalette — review

**Status:** Finalized 2026-10-26, after the full `06-engineering-standards.md` §9 review pass (below), declared by the maintainer.

## What exists
A modal `Dialog` with a search field and an inline list of commands, opened by a hotkey (`mod+k`), a `trigger`, `open` or a controller; prop-driven over a `commands` array. Decisions: [ADR-0132](../adr/0132-commandpalette-is-a-prop-driven-dialog-over-a-commands-array-that-owns-its-hotkey-and-a-controller-over-a-compound-of-parts-a-registry-provider-or-a-combobox-in-a-popover.md) (shape, hotkey, controller, search field), [ADR-0133](../adr/0133-the-listbox-body-is-split-from-the-option-list-panel-so-commandpalette-draws-it-inline-over-copying-the-rows-or-anchoring-a-popover-in-a-dialog.md) (the listbox body split out of the option list panel), [ADR-0134](../adr/0134-commandpalette-ranks-by-word-start-keeps-group-order-drills-into-one-level-of-pages-and-runs-promise-commands-busy-over-fuzzy-matching-a-flat-list-or-closing-first.md) (ranking, pages, recent, commands that wait).

## Verified while building
- Unit tests (rendering, naming, the hotkey, searching and ranking, keys, running commands, lists of commands, the controller, `StrictMode`, `labels` merging, axe), a server render and hydration test for every variant, the ranking and hotkey helpers, and the Docs page's token table against both stylesheets it reads.
- Real-browser checks (`CommandPalette.checks.stories.tsx`): Ctrl+K through the DevTools Protocol from the page and from inside a text field, placement and width at `lg`, a thousand commands drawn a window at a time with the highlight kept in view, the search row's focus ring, 24px targets, a command chosen with a real mouse above an open `Dialog` that stays open, focus handed to a `ConfirmDialog` a command opened (the opener never takes it), text inserted in one event, forced colours, right to left, and the full-screen map on a phone width.
- The split of `OptionListBody` out of `OptionListPanel` changed no output: `Combobox` and `MultiSelect`'s unit tests pass unchanged. Their real-browser checks are to be re-run as part of this component's review, as ADR-0133 says.
- Looked at in Storybook in light purple and dark emerald.

## Added after the first build
Searching the commands inside lists from the top level, the keyword a row matched through, and a list's own placeholder and empty note ([ADR-0134](../adr/0134-commandpalette-ranks-by-word-start-keeps-group-order-drills-into-one-level-of-pages-and-runs-promise-commands-busy-over-fuzzy-matching-a-flat-list-or-closing-first.md)), each with unit tests and, for nested search and taps on a phone width, real-browser checks.

## Added in the second round
The highlight report (`onHighlightChange`), values asked for in the search field (`argument`), modes reached by a prefix, capped and suggested groups, the Enter hint on the highlighted row with the forward arrow opening a list, and modifier keys drawn for the platform ([ADR-0135](../adr/0135-commandpalette-reports-the-highlight-asks-for-a-value-in-the-search-field-switches-lists-by-a-typed-prefix-caps-groups-and-draws-modifier-keys-for-the-platform-over-a-preview-pane-a-second-dialog-or-a-tab-key-that-completes.md)). Each has unit tests and, for arguments, modes, capped groups and platform keys, real-browser checks.

## Disabled commands
`onDisabledSelect(item, { reason })` is called when a disabled command is pressed (the keys skip such rows), so an app can say why; the palette stays open.

## Recent commands
`useRecentCommands` (in `utils`, re-exported from the package) keeps the list `recent` takes, newest first and capped, with the storage plumbing it shares with `usePersistentDismiss` (that hook was moved onto the shared helpers with no change in behaviour; its tests pass unchanged).

## Final review pass
Found and fixed:
- `onHighlightChange` is reported by the command's `value`, not by object identity (commands built on every render called it each render, and a callback that set state to an object looped); remembered across React's `StrictMode` remount.
- The keyword a row was found through is `text.secondary`, not `text.tertiary`: 4.48:1 on the highlighted row in Purple light, now 6.56:1 or more in all four themes (measured; a real-browser check guards it).
- A `filter` or an `argument.validate` that throws is treated as "no match" or a refusal (`labels.argumentInvalid`), with one development warning, instead of taking the page down.
- The Enter key's room is kept on every row that can run (drawn only on the highlighted one), so a label's width no longer changes by about 33px as the highlight moves (a real-browser check measures it).
- Development warnings for a value used twice in one list and for modes that can never be reached (an empty or spaced prefix, a repeat, or one an earlier prefix shadows).
- The two lengths in the stylesheet are tokens (`command-palette.match-hint-max-width`, `command-palette.page-tag-max-width`).
- The composed tab order (search field, close button, never a row; Back button first inside a list) has unit and real-browser tests.
- `CommandPalettePanel.tsx` is split: pure functions for entries, ranking-and-grouping and warnings (`commandPalette.entries.ts`, `.warnings.ts`) and hooks for running a command, reporting the highlight, announcing results and warning once. The panel went from 532 to about 415 lines, each part with tests.

Decided: the footer's key hints, the Enter key on the highlighted row and a row's own shortcut keys are not drawn on a device with no mouse or trackpad (`any-pointer: coarse` and not `any-pointer: fine`), so they are not read out either; a tablet with a keyboard and a trackpad keeps them. The test browser can't emulate pointer type, so a real-browser check asserts the rule in the loaded stylesheet and that everything is drawn with a fine pointer.

## Not verified at Finalization
- A real device: a tap is checked with touch pointer events dispatched from the page, and pointer type can't be emulated in the test browser, so what a phone, an on-screen keyboard and a real touch do is untried. `fullScreen` therefore stays off by default (ADR-0132).
- Firefox and Safari, and a screen reader. A resting pointer taking the highlight back from the arrow keys was not reproducible in Chromium (the check that guards it passes); an engine that sends a synthetic mouse move after a re-layout may differ.
- Windows high contrast is emulated only.
- Storybook's own ⌘K shortcut and the Playground's default `mod+k` on the Docs page were not compared.
- Contrast was measured in all four themes for the keyword hint, the footer text and the placeholder; the highlighted row's label and description pairing is shared with `Combobox` and covered by its review.

## Post-Finalization: the hotkey helper moved (2026-10-30, at explicit direction)
`commandPalette.hotkey.ts` and its test moved to `internal/hotkey/` (`hotkey.ts`, `hotkey.test.ts`), because `EditorTabs` now binds shortcuts with the same parser and matcher and should not import another organism's private file. `CommandPalette` imports it from there. **Classified** (`06` §9): no rendered or behavioural output, no props, no API changed (an import path and two filenames), so it stays Finalized with nothing to re-verify beyond the suites: its unit and real-browser tests pass unchanged.

## Post-Finalization: `showHints` is off by default (2026-10-30, at explicit direction)
The footer's key hints (arrows, Enter, Escape) and the Enter key on the highlighted row are no longer drawn unless `showHints` is set; the default was on. **Classified** (`06` §9): it changes what existing usage renders under an unchanged value (a palette with no `showHints`), and corrects no defect, so it is a preference change; the blast radius is `CommandPalette`'s own files (no other component draws its footer). **Partial re-finalization**, re-verified: design quality (a palette with and without hints, the footer shown only with `footer` content), functional verification (the unit and real-browser suites, the checks that measure the hints now turn them on), and the Docs page and Playground (the control's default, the snippet writing `showHints` when it is on). Not re-checked: accessibility (the hints were `aria-hidden` and are drawn less, not differently), responsive and theming (no stylesheet changed). The hint for each mode's prefix (`>`, `@`) used to sit in the same block, so a palette with `modes` would have lost them; they are now drawn whatever `showHints` is (the footer appears when there are modes, hints or content), since they say what can be typed, and a real-browser check holds it. Like the other hints they are not drawn on a device with no mouse or trackpad.

## Reads the nearest DirectionProvider (2026-11-06)
Additive, at explicit direction ([ADR-0177](../adr/0177-an-optional-direction-provider-sets-the-text-direction-for-a-subtree-over-reading-the-page-direction-automatically.md), [ADR-0182](../adr/0182-appshell-grows-a-busy-main-a-whole-page-state-and-a-layer-ladder-and-direction-reaches-the-shell-sidebar-and-navbar-through-a-provider.md)): `dir` left out now follows the nearest `DirectionProvider`, else left to right, as before; the prop and its own value are unchanged. The `dir` JSDoc, the Controls description and the Docs line say so. Covered by `DirectionProvider.consumers.test.tsx`. Finalized status is unchanged: no behaviour changes without a provider, and the existing right-to-left checks were re-run.

## Audit finding 043: it opened in silence with VoiceOver (2026-12-25, approved; stays Finalized)
**Found:** the search field took focus already pointing at the first command, and VoiceOver in Safari then read nothing.
**Changed:** the field points at a command only once the person types or moves ([ADR-0282](../adr/0282-commandpalette-points-at-a-command-only-once-the-person-moves-or-types-over-pointing-at-the-first-one-as-it-opens.md)). The first command is still highlighted, and Enter runs it.
**Verified:** from the packed packages in an app outside the repository, in Chromium, Firefox and WebKit, before (failing) and after, and with unit tests.
**Checked with VoiceOver** in Safari (the maintainer, 2026-12-25): opened with VO+Space, by state or by `trigger`, it reads "Command palette" once the keys are let go (holding Control silences VoiceOver).
**Found by that check:** opened with Command+K it still read nothing. The dialog now takes focus itself before the field ([ADR-0283](../adr/0283-a-modal-overlay-takes-focus-itself-before-its-first-control-over-focusing-the-control-alone-or-announcing-by-live-region.md)); of five versions heard with VoiceOver, that one read the palette's name and its field without a wait.
**Checked with VoiceOver** in Safari (the maintainer, 2026-12-25), opened with Command+K: it reads its name, then its search field.

## Audit finding 026: right-to-left followed the page's language (2026-12-25, approved; stays Finalized)
**Found:** in an app built with Vite 8 or Next.js 16, the parts drawn with a transform, a gradient or a clip mirrored by `lang` and not by `dir`.
**Changed:** they follow one variable set by the nearest `dir` ([ADR-0284](../adr/0284-components-mirror-from-one-direction-variable-set-by-dir-over-the-dir-selector.md)). The look is unchanged.
**Verified:** by a test that reads every stylesheet and by a right-to-left English page built by Next.js, both failing on the old code, and by a check of nested directions in a real browser. Old and new were compared pixel by pixel in both directions in Chromium, Firefox and WebKit, and are identical.

## Audit finding 031: renamed props (2026-12-26, approved; stays Finalized)
**Changed:** `loading` is now `isLoading`, and `error` is now `hasLoadError` ([ADR-0293](../adr/0293-a-boolean-that-is-not-html-says-is-or-has-so-loading-becomes-isloading-and-a-list-that-failed-is-hasloaderror-over-keeping-both-names.md)). The behaviour and the look are unchanged. An old name is a type error, and a warning in development.
**Verified:** by a test that gives each component its old name and its new one.
