# Menu — review findings

Fifth organism, built 2026-10-11 with the `06-engineering-standards.md` §9 checklist applied as it was written, then a full review pass. **Finalized 2026-10-12**, with the items under "Open at Finalization" accepted as open: none changes the component.

## Decisions
- Wraps Radix DropdownMenu pinned on the Radix release train, holds its own open state, is modal by default and opens on ArrowUp: [ADR-0064](../adr/0064-menu-wraps-radix-dropdown-menu-on-the-pinned-release-train-holds-its-own-open-state-is-modal-by-default-and-opens-on-arrowup.md).
- Item styles live in `Menu`'s own stylesheet for `ContextMenu` and `Menubar` to import; indicators align with `:has()`; the shortcut hint is a `<kbd>` drawn as quiet text, not the `Kbd` atom: [ADR-0065](../adr/0065-menu-draws-its-item-parts-in-its-own-stylesheet-for-contextmenu-and-menubar-to-import-and-aligns-indicators-with-has.md).

## What was found while building it
- **Radix's `Sub` closes itself on focus outside**, so `defaultOpen` on a submenu can't work; `Menu.Sub` has `open` and `onOpenChange` only.
- **Radix lets a consumer's `role`, `aria-checked`, `aria-expanded` and `aria-haspopup` replace its own**; each part states them again after the spread, which is why the root holds the open state.
- **Radix handles only ArrowDown, Enter and Space on a trigger**; ArrowUp-to-last is the wrapper's.
- **Disabled items are skipped by the arrow keys** (not focusable), and Tab does nothing inside an open menu.
- **The highlight fill is a quiet tint** (about 1.04:1 against the panel in light mode, as a `Select` option's is), so keyboard focus also gets a 2px inside ring in `border.focus` (3.99:1 or more in every theme and mode). Radix focuses an item as the pointer passes over it, which showed the ring on hover; the panel now records its last input (`data-input`) and the ring is held back while it is `pointer`.
- **Contrast** measured for every new pairing (text, icon and focus ring on the panel and on each highlight, Purple and Emerald, light and dark): all clear their floors.

## Checks run
- 124 unit tests: opening and closing, every key, items, checkbox and radio state, groups and labels, submenus (including right-to-left), the attribute-precedence probe on every part, nesting inside a `Dialog`, `StrictMode`, axe, server render and hydration, and the Docs-token test.
- 58 real-browser tests (Chromium): 14 hidden sub-part stories for the Properties tables and 44 checks. The checks cover an item chosen with a real mouse in a menu opened from inside a `Dialog` (the top element at its point, the dialog left open), the 24px target and no overflow at every size, a 28-item list capped to the viewport and scrolling with the focused item kept in view, a flip above a trigger at the bottom edge, the panel's width between its caps with a long label wrapping, one left edge for every label beside indicators, the highlight and danger-highlight fills and the keyboard ring, the separator, ArrowUp opening on the last enabled item and Escape returning focus, a right-to-left submenu opening to the left with its caret mirrored, forced colours drawing an outline, and an `IconButton` with a tooltip and a `Toolbar` item both working as triggers.
- Full unit suite (141 files, 7517 tests), `pnpm lint` (eslint and both typechecks), the build, the component bundle-size check (Menu JS 2.84KB, CSS 1.31KB, within budget) and `check-guidelines`.

## Found by the checks
- **Axe reports `aria-hidden-focus` for any story that holds a modal menu open**, because the page behind it, trigger included, is hidden while the trigger stays focusable (focus is trapped in the panel and Tab does nothing, so it is unreachable). The checks file carries `a11y: { test: "todo" }` with that reason, and the docs-only sub-part stories use `modal={false}`. The same markup is axe-checked open, with every kind of part, in the unit tests.
- **The first failing story left the rest timing out**, so a single annotation cleared 27 failures; nothing in the component changed.

## Storybook controls
- Every visible story's controls drive its canvas; a control that a story fixes is `control: false` (`Sizes`: `size` and `defaultOpen`; `Responsive side`: `side`; `Opened from inside a Dialog`: all). `RowActions` takes `align: "end"` as its own arg instead of fixing it, and `RightToLeft` follows `dir`.
- The Playground and Properties tables follow content → visual → behavioural → advanced; a part's `asChild` goes last. Props a story can't drive show "–": handlers, `collisionBoundary`, `container`, and `asChild` on the trigger and item (a single element child is what it needs). `icon` is a select over a few real icons, on each item story's own `argTypes`, not the meta-level ones.

- **Closing with the mouse showed a focus ring on the trigger.** Radix gives focus back with a plain `focus()`, which Chromium drew a ring for after a pointer. The root now records the last input (trigger, panel and an outside press) and, after a pointer, returns focus with `focus({ focusVisible: false })`; after the keyboard it leaves Radix's own focus and its ring. Checked with a real mouse and a real keyboard, and the check fails without the fix.

## Feature pass: five gaps (2026-10-11)
Decisions and alternatives are in [ADR-0066](../adr/0066-menu-items-take-a-promise-a-close-on-select-setting-a-reason-for-being-disabled-and-a-description-and-a-menu-reports-when-it-has-closed.md).
- **An item that opens a confirmation** is a recipe: the dialog beside the menu, opened from state. Run with a real mouse and with the keyboard. It exposed two things in the dialogs, both fixed there ([ADR-0067](../adr/0067-overlays-return-focus-to-the-element-that-opened-them-when-they-have-no-trigger-and-a-closing-scrim-lets-presses-through.md)): a dialog with no trigger returned focus to `body`, and a press just after one closed landed on its fading scrim.
- **`closeOnSelect`**, false by default for checkbox and radio items.
- **A promise from `onSelect`:** busy item, spinner, no layout shift (checked by measuring the row), the menu closes when it resolves; `onSelectError`.
- **`disabledReason`:** focusable, `aria-disabled`, tooltip above the menu, announced as a description.
- **`description` and `trailing`**, and **`onOpenChangeComplete`**.
- Built and removed: `onSelectAfterClose`, which the real-browser flow showed was not needed.
- Checks added: 17 unit tests and 5 real-browser checks.

## Scroll affordance (2026-10-11)
A menu taller than the room there is scrolled with no sign of more (the scrollbar is overlay-only on some platforms). The panel keeps its border, surface and corners still and the items scroll in an inner viewport, with a fade in the panel's surface colour at each end that has more behind it (`useScrollEdges`, as `Tabs` and `Toolbar` do), dropped in forced colours. The fades take no pointer events. Real-browser checks: top and bottom fades swap as the list is scrolled to its end, nothing shows on a short list, the focused item ends fully in view, and the fades are not drawn in forced colours.

## Used by `Toolbar` (2026-10-12)
`Toolbar`'s `overflow="menu"` draws what doesn't fit as a `Menu` ([ADR-0068](../adr/0068-toolbar-moves-what-doesnt-fit-into-a-menu-reading-its-parts-as-they-register-over-a-data-driven-item-list.md)): checkbox, radio and plain items and labelled groups, opened from a button that is itself an item in the bar's arrow-key order. Nothing in `Menu` changed for it.

## Final review pass (2026-10-12)
The §9 checklist run against the finished component, with its findings fixed:
- **`Menu.Separator`'s role and orientation could be replaced by a same-named prop** (Radix spreads what it is given after its own); restated after the spread, and the probe now covers the separator and the submenu panel.
- **An `asChild` item with a `disabledReason` pointed `aria-describedby` at an element it never drew;** the reference is dropped there, and development warns that the reason is shown but not announced.
- **A pending item widened the panel** when it was the one that set its width and had nothing for the spinner to replace (284 to 315px measured). The spinner now takes the icon's own box when there is an icon, and sits over the end of the row, outside the layout, when there is none, with the trailing content and shortcut hidden but still taking their room. The check measures the panel, the row and the label, and fails without the change.
- **The Docs page said `Menu.Content` took `dir` as a native attribute,** which its type omits; the direction is set on `Menu`.
- **Radix props were not redeclared on `Menu.SubContent`** (`sideOffset`, `avoidCollisions`, `collisionBoundary`, `hideWhenDetached`, `sticky` and the four dismissal callbacks) **and `Menu.Content` lacked `sticky`;** declared, documented and ordered.
- **`aria-keyshortcuts` and `aria-describedby` are redeclared on items,** as the docs already told the reader to pass them.
- **`disabledReason` without `disabled` now warns in development** instead of doing nothing silently.
- **A real-pointer check with a `Popover` as the host** (the checklist names it beside `Dialog`) and **the server-render tree covers a description, trailing content, a reason and an async item.**
- **`Menu.Separator` does not compose the `Divider` atom, deliberately.** `Divider` draws its line as a background, which forced colours replaces with the page's colour (measured: `rgb(222, 221, 229)` becomes `rgb(255, 255, 255)`, invisible on a white page); the menu's separator is a border, which forced colours keeps (`05` §6). Recorded as a finding on `Divider`, not fixed here.
- **Arrowing through every item of a 28-item menu in a 420px-tall viewport** kept each focused item clear of the fades (the viewport's `scroll-padding`), and a menu inside a `Popover` and one on a 375px phone stay inside the viewport.

## Open at Finalization
- **Themes looked at live:** the default (Purple, light) and Emerald dark, by computed values; Purple dark and Emerald light are covered by the contrast measurements (every pairing clears its floor in all four) and by the tokens, not by a look.
- **Not verified:** a real touch device (submenu hover-intent has no equivalent there), a screen reader's announcement of the menu, its groups, the checked state and a busy item, Safari and Firefox (`focus({ focusVisible: false })` falls back to the ringed focus where unsupported), and Windows high contrast on a real machine (forced colours was emulated).
- **Known gaps, named and not built:** a phone presentation as a bottom sheet, and the submenu's `defaultOpen`, which Radix's submenu closes on focus outside (ADR-0064).

## Post-Finalization follow-up (2026-10-19, at explicit direction): its content is out of reach of a button group's settings
A `Button` or `IconButton` in this component's content took the settings of a `ButtonGroup`, a `Toolbar` or `Navbar.Actions` the overlay was opened from, because a React context crosses a portal (found in `Navbar`'s review: an `xs` bar's popover held `xs` buttons). The consumer's content is now wrapped in `ButtonGroupReset`, so it reads no group ([ADR-0102](../adr/0102-overlays-put-their-content-out-of-reach-of-a-button-groups-settings-over-letting-them-cross-the-portal.md)). A defect fix with no change to the output outside a group, so `Menu` stays Finalized. `Navbar.overlays.test.tsx` holds it: the case for `Menu` fails when the wrapper is removed (checked for `Popover`).

## Post-Finalization addition (2026-10-24, at explicit direction): `presentation` and `labels`
A sheet presentation for touch: `presentation` (`"menu"` or `"sheet"`, or a width map) draws the same Radix menu across the bottom edge with 48px rows and a scrim, and a submenu covers it under a Back row whose text is `labels.back` ([ADR-0121](../adr/0121-menus-sheet-is-the-same-radix-menu-pinned-to-the-bottom-edge-by-the-stylesheet-with-a-back-row-for-a-submenu-over-a-drawer-with-items-of-its-own.md)). Purely additive: with the default `"menu"` nothing is drawn differently (the three-question test of `06` §9 step 1, "no"), so `Menu` stays Finalized, and the new surface got its own pass: JSDoc, hidden Root story entries, two stories and snippets, ten unit tests and four real-browser checks (a sheet's rectangle against the viewport and its 48px rows, a real press on the scrim, a submenu and Back with focus kept, a phone-width responsive map and a desktop-width one), the Docs-token rows for the five tokens it adds, and a look at it at 375px.

A change to the item parts and the stylesheet made for `ContextMenu` ([ADR-0119](../adr/0119-menus-item-parts-draw-with-the-radix-parts-a-context-supplies-so-contextmenu-shares-them-over-copying-them-or-extracting-them-early.md)) needed no change to output. The sheet's `max-block-size`, its override of Radix's position wrapper and its upward-clear bottom padding (`env(safe-area-inset-bottom)`) are the only values not read from a token.
Found: choosing Back first closed the whole menu, because an item's default on select closes it; the row now prevents that. The unit test of it does not fail without the fix in jsdom, and the real-browser check does.
Not verified: a real touch device, and VoiceOver and TalkBack on a sheet.
Follow-up (2026-10-24): the menu under a sheet's submenu was left in the accessibility tree, so a screen reader could swipe past the submenu into it. It is now `inert` while the submenu is open, with focus moved into the submenu first (a press leaves it on the trigger, which is about to be inert) and returned to the trigger when the submenu closes. A defect in the sheet's own output, so `Menu` stays Finalized; two unit tests and the real-browser check (inert, focus inside the submenu, then back on the trigger) hold it.

## Post-Finalization addition (2026-11-01, at explicit direction): shortcut hints written with `mod`
A hint written with `mod` (`shortcut="mod+s"`, `"mod+shift+z"`) is drawn for the platform: `⌘S` on an Apple platform, `Ctrl+S` elsewhere ([ADR-0164](../adr/0164-menubar-gets-a-controller-opt-in-hotkeys-an-action-part-disabled-reasons-platform-drawn-shortcut-hints-a-sticky-option-an-overflow-menu-and-a-trigger-icon-over-leaving-each-to-the-app.md)). Any other text is drawn as written, so nothing that existed changes (the three-question test of `06` §9, step 1: no change to existing output): `Menu` stays Finalized. The platform is read through a store with a server snapshot, so the server render and the first client render agree. The shared item parts, `Menu` and `ContextMenu` each got one unit test, and the `shortcut` description and Docs page say so.

## Reads the nearest DirectionProvider (2026-11-06)
Additive, at explicit direction ([ADR-0177](../adr/0177-an-optional-direction-provider-sets-the-text-direction-for-a-subtree-over-reading-the-page-direction-automatically.md), [ADR-0182](../adr/0182-appshell-grows-a-busy-main-a-whole-page-state-and-a-layer-ladder-and-direction-reaches-the-shell-sidebar-and-navbar-through-a-provider.md)): `dir` left out now follows the nearest `DirectionProvider`; with none, nothing changes. The `dir` JSDoc, the Controls description and the Docs text say so; a unit test and a real-browser check (`DirectionProvider.checks.stories.tsx`) set the direction only with a provider. Finalized status is unchanged.

## Item pieces drawn inside an `asChild` item, 2026-11-15 (additive; stays Finalized)

At explicit direction ([ADR-0218](../adr/0218-an-aschild-component-draws-its-own-icons-spinner-and-caption-inside-the-slotted-element-with-radix-slottable-over-dropping-them-or-asking-the-consumer-to-put-them-in-the-child.md), adopted here): with `asChild`, a `Menu.Item`'s `icon`, `shortcut`, `description`, `trailing` content and the pending spinner are drawn inside the slotted element, around its own content, in the same item body a plain item draws (shared with `ContextMenu` and `Menubar` in `internal/menu/menuParts.tsx`). An item with none of those pieces uses the element's content as it is, so an element drawn in full (a `Navbar.Link` or `Sidebar.Item` in a group's menu, a router link) keeps its own layout. A `disabledReason` is now announced from inside the element too, so the warning that it wasn't, and the warning that the pieces have no effect, are removed. The link-items story and snippet pass an icon and a shortcut; three unit tests replace the two that asserted the warnings.

## A router link left the menu open (2026-12-13, defect fix; stays Finalized)

Found in `Menubar`'s review and fixed at direction. A router's `Link` prevents the click's default, and Radix then skips selecting the item, so the menu stayed open over the new page. The shared `Item` now treats a click that the link itself prevented as chosen: an `asChild` anchor with an `href`, not disabled. An item's own `onClick` that prevents the default still keeps the menu open, as do `closeOnSelect={false}` and `preventDefault` in `onSelect`. Also `ContextMenu` and `Menubar`, which draw the same part. Four unit tests and a real-browser check in `Menubar.checks.stories.tsx`.

## Review and fixes (2026-12-13, at direction; stays Finalized)

A §9 pass; all findings approved and fixed.

- **A disabled link item was still followed** (with or without a reason). The press is now cancelled in the capture phase, so a router's handler sees it prevented; a middle press too.
- **A radio item disabled with a reason changed the value:** Radix hands the value to the group even when the select is prevented. The item now tells its group to ignore that choice.
- **`aria-label` on `Menu.Content` and `SubContent` was outranked** by Radix's `aria-labelledby`, which is now dropped when a label is given.
- **The routed link's `onSelect` event had no target** (from the fix above this section); it is now sent from the link.
- A stale doc comment moved to `MenuViewport`.
- **Added:** `description`, `trailing` and `disabledReason` on `SubTrigger`. Radix would open a focusable trigger, so `Menu.Sub` refuses the open while its trigger has a reason.

Not verified: a screen reader, Safari, Firefox, touch.

Figma (same day, approved): `Menu.SubTrigger` took `description`, `showDescription`, `showTrailing` and a `trailing` slot, as `Menu.Item` has; the spec frame's "not modelled" line says 73 of 107. Not published.

## Audit finding 040: a press sent as a click alone did not open it (2026-12-25, approved; stays Finalized)
**Found:** VoiceOver's press command, a voice command and `click()` send a click with no pointer or key event, and the trigger ignored it.
**Changed:** a click that comes alone toggles the menu. A mouse, a finger and the keyboard open it once, as before. The fault is in Radix, and has not been reported there.
**Verified:** from the packed packages in an app outside the repository, in Chromium, Firefox and WebKit, before (failing) and after: `click()`, a real click, Enter and Space, twice each.
**Checked with VoiceOver** in Safari (the maintainer, 2026-12-25): VO+Space opens the menu and its first item is read.

## Audit finding 001: the shadow in a dark theme of any name (2026-12-25, approved; stays Finalized)
The shadow is the theme's own `shadow.*` token, and no longer depends on the theme's name ([ADR-0287](../adr/0287-each-theme-sets-its-own-shadows-raised-edge-and-colour-scheme-over-components-reading-the-themes-name.md)). The shipped themes look the same.

## Long lists open slowly (2026-12-26, found while fixing audit finding 056; stays Finalized)
Every item is drawn when the menu opens: 1,000 took 121 ms in Chromium and 641 ms on a processor slowed six times, as in `Select`. The Docs page now sends a long list to `Combobox`. No code changed.
