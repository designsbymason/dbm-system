# ColorPicker — review findings

**Status:** Finalized 2026-10-31, declared by the maintainer after the final review round below. Open at finalization: Safari, Firefox, a real touch screen, a screen reader, the real `EyeDropper` API, a second browser tab for `persistKey`, a phone with an on-screen keyboard, the Docs page in all four themes (two were looked at), the transparency checkerboard's contrast and the §5 sweep of every story's Controls (see "Not done").

## What was built

A color field: a swatch button that opens a panel, and a text entry that shows the color and takes a typed or pasted one ([ADR-0153](../adr/0153-colorpicker-is-a-field-and-a-trigger-less-popover-over-a-text-value-in-one-format-with-hand-rolled-color-maths-over-a-native-color-input-a-color-object-or-a-color-library.md)). The panel is a saturation and brightness area over two native range inputs ([ADR-0154](../adr/0154-colorpickers-saturation-and-brightness-area-is-a-pointer-surface-over-two-native-range-inputs-over-a-single-2d-slider-role.md)), a hue slider and an optional opacity slider on the Radix slider primitive ([ADR-0155](../adr/0155-colorpicker-draws-its-hue-and-opacity-sliders-on-the-radix-slider-primitive-in-an-internal-part-over-adding-a-track-slot-to-the-slider-molecule.md)), `swatches` and an opt-in eyedropper. `format` (`hex`, `rgb`, `hsl`, `oklch`), `alpha`, `commitOn`, `clearable`, `inline`, `side`/`align`/`presentation`, `name`/`required`/`form` with a hidden validating input, `labels`/`formatNumber`, `dir`. New tokens: `color-picker.*` (component layer) and `border.black` (semantic, all four themes).

## After the first build

- **A fixed-width text entry cut longer formats off** (`10ch`); sized per format it left spare room after short values. It now hugs its own text (an invisible copy of the text sizes the box) and, while the panel is open, keeps the widest text it has shown so a drag doesn't move its edge.
- **Changing `format` did not re-spell an uncontrolled value**, which had been stored already converted. It is held as written and re-spelled each render.
- **Format switch in the panel** (`showFormatSwitch`, controllable `format`, [ADR-0156](../adr/0156-colorpicker-lets-the-person-change-the-format-through-an-opt-in-switch-in-the-panel-with-a-controllable-format-that-re-spells-the-value-over-a-fixed-format-or-a-display-only-switch.md)). Found while testing it: a lossy spelling (HSL) echoed back by a controlled owner replaced the exact numbers, so hex to HSL and back changed the color by a unit; the hook now keeps the numbers when the new value is what they already write to.

- **Gap list items 2 to 11** ([ADR-0157](../adr/0157-colorpicker-adds-channel-number-fields-css-color-names-a-none-swatch-a-copy-button-a-controller-and-an-alt-arrowdown-shortcut-as-opt-ins-over-leaving-them-to-the-app.md)): channel number fields, CSS color names, a "no color" swatch, a copy button, `controllerRef`, `Alt`+`ArrowDown`, swatch tooltips through `Tooltip`; each checked as below. Found while building: the number fields' spin arrows clipped the longest OKLCH value in the panel's width (removed), and `Input`'s box, not the native input, is the 24px target.
- **Mutation checks** on the real-browser checks (the code or stylesheet each guards was broken once, the check run, and the code put back): the drag, the thumb rings, the Dialog stacking, button targets, the thumb's touch target, right-to-left, the thumb's focus ring, forced colors, the panel's font, `Alt`+`ArrowDown`, the swatch tooltip, the format switch, inserted text, the panel fit with every option on and the real clipboard all fail when broken. Three first "survived" because the mutation was overridden by a later declaration or the test pattern matched nothing, and were redone.
- **Looked at** in Storybook: dark and light, purple and emerald, with every option on, and at 375px with `presentation="full-width"`. The empty state draws the area and thumbs at the default red until a color is chosen; the format switch's chosen button is a soft tint (`ToggleGroup`'s own `subtle` look).

- **Recent colors** (`showRecent`, `recentColors`, `persistKey`, `storage`, `controller.clearRecent()`, [ADR-0158](../adr/0158-colorpicker-keeps-its-recent-colors-in-the-picker-in-the-browser-through-use-recent-commands-or-in-the-app-over-a-fixed-storage-or-recording-every-drag-step.md)): reuses `useRecentCommands`; unit tests cover the cap, repeats, formats, the app's and the browser's lists, `sessionStorage`, clearing, the dev warning and hydration; a real-browser check presses a swatch, reads the real storage and measures the row (and it fails when the storage write is removed). Not done: the other tab's `storage` event with a real second tab, and a look at the row in the four themes.

## Final review round

Eight findings, all fixed or settled:

- **The panel took an enclosing `ButtonGroup`'s settings.** It is portaled and a context crosses a portal; inside a disabled group its copy button came out disabled. The floating and inline panels are wrapped in `ButtonGroupReset` ([ADR-0102](../adr/0102-overlays-put-their-content-out-of-reach-of-a-button-groups-settings-over-letting-them-cross-the-portal.md)), with a test of a disabled, enlarged group around an open picker (it fails without the wrapper).
- **Development warnings repeated on every render** (the "no accessible name" warning went from one to four while typing three characters). Each is now an effect with its own dependencies and is said once per change, with a test that typing repeats none.
- **Closing a panel opened with `Alt`+`ArrowDown` put focus on the swatch button.** It now returns to where it was opened from: the text entry for the shortcut, the button for the button. The real-browser check asserted the old behavior and was changed.
- **A channel field's visible letter was not a word of its accessible name** ("R" under a field named "Red"; WCAG 2.5.3, [ADR-0112](../adr/0112-an-interactive-controls-accessible-name-holds-its-visible-text-as-whole-words-in-order-over-a-name-that-only-means-the-same.md)). The name is now "R, Red" (a name that already holds the letter, such as "Hex code" under "Hex", is used as it is).
- **A test named for label-in-name only asserted the entry's value.** It now checks that every format button's text and every channel field's letter is a whole word of its name.
- **Dead code:** an unused `brightness` ref is gone, and the unused `formatControlled` snippet has a story ("Format held by the app").
- **This file was out of date**; it is current.
- **Two design questions, settled by documenting them:** with no color chosen the area and sliders rest at a bright red (the field says "No color"); and the area's `touch-action: none`, which a two-dimensional drag needs, means a finger starting on it does not scroll the page, which matters for an inline picker in a long page. Both are on the Docs page.

## Verified

- Unit: 242 tests for the component, its server render and hydration, and the color maths; jest-axe closed, open, inline, at `xs`, in right-to-left and with every option on; the Docs page's token table against the stylesheet; every snippet through the shared guard. The whole unit suite is 12,169 tests.
- Real browser (Chromium, `ColorPicker.checks.stories.tsx`, plus every story's axe run): 47 stories and checks, among them a real mouse drag with the thumb measured to the pixel, the thumb's two rings against black, white, mid-gray and red, text inserted all at once, a real mouse choosing inside a `Dialog`, target sizes, the right-to-left layout, forced colors, the panel's place and font, the format switch, the recent row against the real `sessionStorage`, the copy button's call to the real clipboard API, a phone-pinned and a desktop-pinned presentation, and every option on at once. Every one of these was proved by breaking the code it guards once and watching it fail; three first appeared to survive because the mutation was overridden or the test filter matched nothing, and were redone.
- Live: the Docs page in purple light and emerald dark (all ten sections, 25 canvases, all 27 "Show code" blocks read after settling), and the Playground in all four themes and at 375px with the full-width presentation.
- `pnpm lint` (ESLint and both typechecks), the component bundle-size check (14.14KB JS and 4.27KB CSS against a 15KB JS budget), `check-guidelines` and `check-foundations-token-coverage`.

## Not done

- Safari, Firefox, a real touch screen and a screen-reader pass; the eyedropper was tested with a stub, not the real API.
- A real second tab for `persistKey`'s cross-tab sync.
- The panel on a phone with an on-screen keyboard open, and a real finger dragging the area: the layout was checked at 375px in an emulated viewport only.
- The Docs page in all four themes (two were looked at); the transparency checkerboard's two colors (`bg.track` and `bg.surface`) have not been contrast-checked as a pattern, only seen as a transparency cue.
- The §5 sweep that drives every Controls-panel control of every story through the preview channel (the Playground's were driven).

## Full review (2026-12-14), batch 7e, all fixed

Batch 7's finding for this component (a long `oklch` value under the clear button) and its form reset are fixed (committed). Then a full read-only review: ESLint, 243 unit and 48 story tests, `check-guidelines` and `check-figma-map` pass; Figma has no drift (39 variants, properties, "30 of 52 props", link, Code Connect; token verify not run). Real clicks and keys in Chromium, four themes, forced colours, 320px, 844×390 and right to left; temporary stories removed. Two Docs sentences and one code comment were corrected.

1. The format switch breaks "OKLCH" over two lines in the floating panel (from the `ToggleGroup` wrapping change of 2026-12-14, not yet released).
2. Disabled `fieldset`: the field looks enabled, an open panel stays and still chooses; inline, the area and sliders still change the value. From the code: a panel open when `disabled` turns on comes back when it turns off.
3. The panel is not height limited: 408px tall at 844×390, and keyboard focus leaves the screen.
4. Typing in a channel or hex field commits on every keystroke: `#d92d20` leaves two junk recent colors.
5. `transparent` typed with `alpha` off becomes `#000000`.
6. `Escape` on typed text inside a `Dialog` closes the dialog.
7. A key step on the hue or opacity slider calls `onValueChange` twice.
8. Forced colours: keyboard focus on the chosen swatch does not show.
9. The validity effect clears an app's own `setCustomValidity`.
10. Read-only: the area's two sliders do not say they are read-only.
11. Playground: `defaultValue` and `defaultOpen` controls do nothing.
12. The translated story is German, partly English, with no `lang` (should be Persian, right to left).

All twelve approved and fixed (stays Finalized). What was decided on the way:

- A channel or hex field previews as typed (`onValueChange`) and commits on `Enter`, on leaving the field, or when the panel closes under it.
- A `disabled` `fieldset` is read by `internal/useDisabledByFieldset` and treated as the `disabled` prop; the panel it closes does not come back.
- `transparent` is not a color without `alpha` (`readColor` in `internal/color`).
- `Escape` on typed text is caught on `window` in the capture phase, ahead of a surrounding dialog.
- Format buttons take their width from their names, which matches the Figma set (57, 60, 58, 77px).
- Found while fixing 3: tabbing to the area in a scrolled panel showed only the input's pixel; keyboard focus now reveals the whole area.

Verified: 14,477 unit and 52 story tests, lint and both typechecks, build, manifest, `check-figma-map`, changeset check. New browser checks for 1, 3, 6 and 8, each failing without its fix. Looked at in Chromium: 844×390, a disabled fieldset, the Persian story. The component is 15.36KB of JS; its budget was raised from 15KB to 15.5KB (approved). An inline picker's area is not dimmed when disabled, as before with the `disabled` prop.

## Reads the nearest DirectionProvider (2026-11-06)
Additive, at explicit direction ([ADR-0177](../adr/0177-an-optional-direction-provider-sets-the-text-direction-for-a-subtree-over-reading-the-page-direction-automatically.md), [ADR-0182](../adr/0182-appshell-grows-a-busy-main-a-whole-page-state-and-a-layer-ladder-and-direction-reaches-the-shell-sidebar-and-navbar-through-a-provider.md)): `dir` left out now follows the nearest `DirectionProvider`; with none, nothing changes (the page's direction, or a Radix `DirectionProvider`, still applies as before). The `dir` JSDoc, the Controls description and the Docs text say so; a test covers it. Finalized status is unchanged.

## Accessibility follow-up, phase 1 (2026-12-16), approved

A disabled inline picker's area is dimmed; a read-only one is not.

## Audit finding 035: two copies of Radix in a new install (2026-12-24, approved; stays Finalized)
**Found:** in a new install since 2026-12-17, a swatch could not be pressed inside a `Dialog` or `Drawer`, and Escape closed both. The component's code was not at fault: caret ranges gave the app a second copy of Radix's layer and focus packages, which this repository's lockfile hid.
**Changed:** every Radix dependency is an exact version ([ADR-0273](../adr/0273-every-radix-package-is-asked-for-by-one-exact-version-over-pinning-only-the-overlay-packages-or-leaving-ranges-to-the-lockfile.md)). No code, prop or look changed.
**Verified:** from the packed packages in an empty app with no lockfile, in Chromium, Firefox and WebKit, before (failing) and after: chosen with the mouse, and closed with Escape alone, inside both a `Dialog` and a `Drawer`. `check-fresh-app` now fails on a second copy of any Radix package in a new install, on every push and weekly; its real-browser steps use `Combobox` and `Select` in a `Dialog`, not this component.
**Not verified:** a real iPhone or Android phone, and a screen reader.

## Audit finding 037: focus() on its ref did nothing (2026-12-25, approved; stays Finalized)
**Found:** the `ref` holds a wrapper that can't take focus, so a form library could not move a person to the field when it was wrong.
**Changed:** the ref's `focus()` goes to its first control ([ADR-0279](../adr/0279-a-wrapper-refs-focus-goes-to-the-first-control-inside-over-moving-the-ref-or-an-imperative-handle.md)). The ref still holds the same element.
**Verified:** from the packed packages in an app outside the repository, in Chromium, Firefox and WebKit, before (failing) and after; a unit test covers all twelve components with such a ref, and React Hook Form was run with a `DatePicker`.

## Audit finding 001: the shadow in a dark theme of any name (2026-12-25, approved; stays Finalized)
The shadow is the theme's own `shadow.*` token, and no longer depends on the theme's name ([ADR-0287](../adr/0287-each-theme-sets-its-own-shadows-raised-edge-and-colour-scheme-over-components-reading-the-themes-name.md)). The shipped themes look the same.

## Audit finding 030: field heights in Firefox and Safari (2026-12-26, approved; stays Finalized)
**Found:** its own text input had `Input`'s fault: taller than its line in Firefox and WebKit, and tall letters cut off in Chromium.
**Changed:** the same set height and negative margin as `Input` ([Input](Input.md)). `TagsInput`'s small difference from `Input`'s height is a recorded decision and stays.
**Verified:** every field at every size against a `Button`, in Chromium, Firefox and WebKit (`e2e/browsers.spec.ts`), failing on the old code in all three.
**Not verified:** Safari itself and a phone.
