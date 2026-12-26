# NavigationMenu — review findings

**Status:** Finalized 2026-11-01, declared by the maintainer after the final review round below. Open at finalization: the items under "Not verified" (other browsers, a real finger, a screen reader, the Docs page in two of the four themes, and the primitive's hidden focus stop under an accessibility scan); none changes the component.

## What was built

The site-header navigation with panels: triggers that open panels of grouped links (icons, descriptions, columns) beside plain links. Compound (`NavigationMenu.List`/`Item`/`Trigger`/`Content`/`Link`/`Group`) over Radix `navigation-menu` pinned at 1.2.22 on the shared layer stack, as a disclosure navigation and not `role="menu"` ([ADR-0159](../adr/0159-navigationmenu-wraps-radix-navigation-menu-pinned-at-1-2-22-on-the-shared-layer-stack-as-a-disclosure-navigation-with-one-shared-panel-area-over-a-hand-rolled-menu-role-menu-or-a-panel-under-each-item-only.md)). Drawn `mega` or `stacked`, and inside `Navbar.Links` it follows the bar and is stacked in the menu panel ([ADR-0160](../adr/0160-navigationmenu-is-drawn-stacked-in-the-navbars-menu-panel-and-follows-the-bar-through-a-small-internal-context-over-writing-two-lists-its-own-drawer-or-reading-navbars-private-context.md)).

## Decisions
- Compound parts over a data-driven `items` prop: panels hold arbitrary content, as `Navbar.Group` does.
- One shared, resized panel area by default; `viewport={false}` for a panel under its own item. Two tokens, `navigation-menu.panel-min-width` and `.panel-max-width`; everything else is an existing token. No new colour pairing: the current-page looks are `Navbar`'s and the panel is `Menu`'s surface, border and shadow.
- `NavigationMenu.Link` draws its own `<a>` (and `Slot` for `asChild`) rather than composing `Link` or sharing `Navbar.Link`'s, as `Navbar` and `Sidebar` do. Three components now draw one with the same disabled and external handling; extract a shared guard to `internal/` if a fourth needs it.
- No `controllerRef`: a controlled `value` opens and closes it from outside.
- No indicator arrow in v1 (additive later; it needs a right-to-left offset check).
- Bundle: 6.9KB of JS and 3.7KB of CSS after the second round (4.1KB and 2.8KB at first), inside the default budgets, so no override. `Navbar` went from 20.0KB to 20.05KB of JS against its 22KB.

## What was found while building it
- **The primitive's focus stop fails an accessibility run while a panel is open.** It keeps an `aria-hidden`, `tabindex="0"` span beside an open trigger to hand `Tab` into the panel, and axe reports `aria-hidden-focus` (the real-browser run caught it on a story that started open; jsdom did not). It is the primitive's own and goes when the panel closes, so no story starts open, every check closes its panel and waits for it to be gone, and the Docs page says so. A consumer who runs an accessibility check with a panel open will see it. Checked with real keys on 2026-12-12: `Tab` and `Shift+Tab` go from the trigger through the panel links and back, and focus never rests on the span. No change; the story scan lists it as an exception.
- **A synthetic click re-opens a panel closed within 200ms.** `userEvent.click` moves the pointer over the trigger first, which starts the primitive's hover timer; closing sooner than `delayDuration` is undone by it when it fires. A person can't hover and press `Escape` that fast, so the checks wait 300ms after a press.
- **The slide side is physical.** `data-motion="from-start"` is the left in both directions (a later trigger in right-to-left text, which is on the left, gives `from-start`), so the first version's mirroring custom property double-flipped it. The keyframes now move by a fixed side, checked in a real browser in right-to-left.
- **`Tab` after `Escape` can land in a panel still easing out.** The panel stays in the page for its exit animation (about 150ms), so the checks wait for it to be gone before tabbing on.
- **A key and a click switch panels differently under a synthetic pointer.** The check that moves between panels uses a key; the same step by click opened the second panel and then a hover timer raced it.
- **The viewport's size is applied from a `ResizeObserver`,** which a hidden or throttled page delays; the checks wait for it rather than for a fixed time. In use it resizes within a frame.
- **`onSelect` is the primitive's own event, not a React one,** so `NavigationMenuLinkProps` omits the native `onSelect` and types it as `(event: Event) => void`.

## After the first build
- **The shared panel area shrank to the menu.** It is a flex item of a frame as wide as the menu, so in a bar (where the menu is as wide as its links) it took the frame's width and clipped its own panel, and in a narrow window it narrowed with the nav while its links kept their width. It now keeps the width the primitive measured (`flex: none`, the border added to the measure and not taken from it), and the panel's width is capped by the room from where it hangs to the screen's edge (`--navigation-menu-room`, written from an effect, minus its borders), so its links wrap instead of being cut off. Below 40rem a group's links run in one column.
- **A caller's `onClick` that prevents the default stopped the panel closing.** The primitive composes a handler given to its link, and a composed handler that calls `preventDefault()` (a router's does) skips the primitive's own closing. The caller's handler is now on the element inside the primitive's link, merged by the slot, so a panel closes whatever the click's default. Demo links prevent navigation, so a story keeps its page.

## Second round: what a larger header needs (2026-11-01)
Decisions in [ADR-0161](../adr/0161-navigationmenu-keeps-its-panels-on-the-screen-by-a-measured-room-and-takes-a-split-trigger-a-path-for-the-current-page-and-item-held-disclosure-state-over-a-fixed-width-a-trigger-that-is-one-or-the-other-or-a-route-hook.md). Added: panels kept on the screen by a measured room (width and height, so links wrap and a tall panel scrolls), `panelAlign` `end` and `auto`, `panelSize`, `orientation="vertical"`, a split trigger (`href`), `badge`, `onIntent`, a per-trigger `delayDuration`, `currentPath` and `currentMatch` with a trigger that follows its panel, the stacked form's `exclusive`, `defaultOpen` and current-open start with an animated height, `Feature`, `Footer`, `layout="columns"`, a linked group heading, `descriptionLines`, an indicator, `onOpenChangeComplete`, a `controllerRef`, and `internal/linkGuard.ts` shared with `Navbar` and `Sidebar`.
- **Found while building it:** `useRoom` writes the room from an effect and settles `auto` into state; the stacked form's open state moved from the root to each item so `exclusive={false}` and a current item that starts open work; the primitive's indicator only draws once it has measured a trigger, which a test DOM never does, so it is checked in a real browser; `full` spans the nearest *positioned* ancestor, which a non-sticky `Navbar` header is not, so the checks use a sticky one and the Docs say so.
- **Still open:** the primitive's hidden focus stop still fails an accessibility scan while a panel is open (its own, not patched); a real finger, Safari, Firefox and a screen reader are still not verified; a link wrapped in a component of the caller's is not seen when finding the current page.

## Third round: layout and the demos (2026-11-01)
- **A panel's room ends at the nearest clipping ancestor,** not only the window: the width and height it is capped by are measured against the window narrowed by every ancestor that scrolls or hides its overflow, and re-measured when one resizes, so a panel in a narrower box (a Docs canvas, a scrolling main) wraps its groups and keeps its footer and featured block whole.
- **A split trigger is one surface:** the wrapper carries the hover, open and current-page fill and the caret stretches to the wrapper's height, so a badge that makes the label taller no longer leaves the two halves tinted at different heights.
- **In a vertical menu the current page is a bar on the start edge** (the left in left-to-right text, the right in right-to-left), as in the stacked form, not a line under the text.
- **A split trigger's own address counts toward the current page,** so the trigger is current when its `href` is the page.
- **Demos:** choosing a link makes it the current page (and its section's trigger), going nowhere; every story spreads its live controls and switches off only the ones it fixes or never reads; the Controls panel order is the Properties table's order, held by a docs test; `defaultValue` shows "None" for nothing open; the bar story's landmark takes the Playground's label.
- **Checked by driving every control in the running preview** (an arg update through the channel, comparing the canvas): the ones that did not change the closed canvas are behaviour a closed menu does not show (timers, a panel's size while closed, `exclusive` until something is pressed, `currentMatch` until a path needs it), and each was checked open or in a real-browser check; the `indicator` needs a measured trigger, which the preview pane's throttled layout never gave, so it is checked by the real-browser check that finds its arrow over the open trigger.

## Fourth round: rows and lines (2026-11-01)
- **A link in a panel is the whole width of its column,** so a hover or the current page tints the row; the description (not the link) is what is kept to a line and a half of the least panel width, so a long sentence still doesn't make the panel as wide as itself.
- **A split trigger's current-page line is the wrapper's:** one line under the label and the caret together (a bar on the start edge in a column and in the stacked form), and the link draws none of its own, so the line belongs to the same surface as the hover and the fill.
- Docs page: the related cards' previews are different real components (a bar, a button with a caret, a column of rows, a tab list).

## Checks
- Unit tests, 57 for the component itself (roles, the landmark's name, opening by press and key, arrow keys, names and cues, controlled and uncontrolled `value`, disabled parts, `onSelect`, same-named props not overriding computed attributes on every part, refs and ids, current looks, the stacked form, inside a `Navbar`, jest-axe closed, open, stacked and right to left) and the newer parts (current page from a path, the stacked form's state, split trigger, badge, intent and delay, group heading, feature and footer, controller and completion, vertical, own-panel alignment, a split caret's name, the development warnings), 31 server-render and hydration tests (the plain tree and one with every newer part), and a docs guard of 56 (tokens, Properties tables, Controls order).
- 33 real-browser checks: the panel and pointer (hover open and the gap, a link the top element, the shared area resizing, keyboard in and out, 24px targets at every size and in every panel part, a panel under a sticky bar, a narrow window, a clipping box, a tall panel, `auto` and `end`, the sizes, vertical, the indicator, a split trigger's hover, surface and line, a link filling its column, a chosen demo link becoming the current page), forced colours and reduced motion, right to left (the panel, the indicator, `end` and a split trigger's order, a vertical panel's side, the arrow keys, the start-edge bar), a badge on the solid look, and focus kept across a swap of forms.

## Final review round (2026-11-01)
- **A group heading link was 16px tall** (below the 24px floor): it has the floor now, and the 24px check covers every target in an open panel at the smallest and largest size.
- **A badge vanished on the solid current-page look** (a solid brand pill on a brand fill): it is drawn subtle there, as `Navbar`'s is.
- **The indicator was at the wrong end in right-to-left text:** its stylesheet set a logical inset beside the physical `left` the primitive writes, which in a right-to-left list resolved to the far edge; the inset is gone.
- **Focus dropped when the menu swapped between the mega and the stacked form** (a width map crossing its step): reproduced with a real check, then fixed: the focused stop is remembered by its place among the stops and the same one is focused in the new form, only when focus was lost with the old one.
- **Development warnings** (once per message) for what is ignored: `indicator` without the shared area or in a column or stacked, `exclusive` in the mega form, `defaultValue` with a controlled `value`, `defaultOpen` outside an uncontrolled stacked menu, `forceMount` and the dismissal callbacks in a stacked panel, `panelSize="full"` with no positioned ancestor, and a link or trigger with no name.
- **A split trigger's `aria-label` names its caret** in place of `labels.togglePanel` (and its `ref` and other native props go to the caret, which the JSDoc now says).
- **Every "Show code" snippet was typechecked against the real components** (planting a bad prop first to see it caught), the Playground's is built from the live controls and includes `defaultValue`, and two snippets that marked a current link and gave a `currentPath` at once were made to say one thing.

## Not verified
- Safari, Firefox, a real touch screen (a tap opens by click, which the unit test and the primitive's pointer-type handling cover, but not a real finger), a screen reader, a phone with an on-screen keyboard.
- The Docs page was looked at in Purple light and Emerald dark only. The text, ring, fill and line pairings the menu uses were measured in all four themes (every text pairing is at least 4.5:1, the lowest 4.63:1; the focus ring at least 4.16:1; the underline and brand fills at least 6:1).
- `Shift+Tab` from the first link of a panel back to its trigger was done with real keys in the preview and not in a check: the primitive hands focus through its hidden stop, which a synthetic key doesn't reproduce.
- A panel is capped by the room to the edge of what can show it and its links wrap, so it is not moved to fit; a very narrow room (under the least panel width) still takes that width.
- The primitive's hidden focus stop still fails an accessibility scan while a panel is open; it is the primitive's own and not patched.

## Reads the nearest DirectionProvider (2026-11-06)
Additive, at explicit direction ([ADR-0177](../adr/0177-an-optional-direction-provider-sets-the-text-direction-for-a-subtree-over-reading-the-page-direction-automatically.md)): `dir` left out now follows the nearest `DirectionProvider`, else left to right, as before; inside a `Navbar` the bar's `dir` still applies first. Found by `DirectionProvider.coverage.test.ts`, which fails a component that declares a `dir` and never reads the provider; the earlier passes had missed it. Covered by `DirectionProvider.consumers.test.tsx`. Finalized status is unchanged.

## `currentType` (2026-11-08, at explicit direction, additive, [ADR-0198](../adr/0198-the-tableofcontents-row-is-drawn-by-navigationmenu-and-layout-takes-a-width-map-over-keeping-the-hand-built-pills-and-a-two-element-pattern-only.md))
`currentType` (`"page"` default, or `"location"`) sets the `aria-current` of a current link and of a split trigger's own link, for links to places in one page (`TableOfContents`' row). The review above stands; one unit test covers both values.

## Post-Finalization: the Down arrow does not open a closed trigger (2026-11-11), docs-only fix at explicit direction
Found while reviewing the Marketing Page, whose Docs repeated the claim, and reproduced with real keys (the Chrome DevTools Protocol, and the preview's own key presses) with the pointer parked: the Docs and the JSDoc said "`Enter`, `Space` or the Down arrow opens" a panel, but a Down arrow on a **closed** horizontal trigger opens nothing and moves focus to the next trigger (the primitive's focus group treats it like Right: `@radix-ui/react-navigation-menu` 1.2.22 acts on Down only when the panel is already open, to move into it). `Enter`, `Space` and a click open a panel; with one open, the Down arrow moves focus onto its first link.
- **Corrected, no behaviour changed** (so it stays Finalized, question 2 of the three-question test): the component's JSDoc (`NavigationMenu.tsx`, which feeds the manifest) and two sentences of the Docs page (the opening paragraph and the Keys line, which now says what Down does on a closed trigger).
- **A real-key check:** `EnterAndSpaceOpenAPanelAndDownEntersItButDoesNotOpenOne` (hidden, with the pointer parked): a real Down arrow on a closed Products leaves it closed and focuses Solutions; `Enter` and `Space` each open it, Down then focuses its first link, and `Escape` returns focus to Products. Broken once (a Down handler on the trigger that prevents the default) and it failed, with the existing vertical-menu check.
- **Making the Down arrow open a closed trigger was not done:** it would override the primitive's key handling in a Finalized component, needing an ADR and a handler on every trigger form (split, vertical).

## Pieces drawn inside an `asChild` link, 2026-11-15 (additive; stays Finalized)

At explicit direction ([ADR-0218](../adr/0218-an-aschild-component-draws-its-own-icons-spinner-and-caption-inside-the-slotted-element-with-radix-slottable-over-dropping-them-or-asking-the-consumer-to-put-them-in-the-child.md), adopted here): with `asChild`, `NavigationMenu.Link`'s `icon`, text and description wrappers, `badge` and an external link's icon and cue are drawn inside the slotted element (a router's link), around its own content, with Radix `Slottable`; `SelectableAnchor`'s own slot (inside the primitive's link) finds it as its direct child. An external address is worked out from the slotted element's own `href`, with `target` and `rel` set unless the element sets its own. A new story, "With a router's links (asChild)", opens the panel and checks the icon, the description and the external cue are inside the anchors, then closes it before the accessibility run (the primitive's hidden focus proxy, as for the other panel stories); one unit test added.

## `presentation="auto"`, 2026-12-12 (accessibility audit, additive; [ADR-0268](../adr/0268-navigationmenu-measures-its-own-room-with-presentation-auto-over-wrapping-the-row-or-switching-by-screen-width-alone.md))

A horizontal menu could push a narrow page sideways. `auto` stacks it when the row does not fit. Checked in Chromium (both ways, a wrapper in a flex header, items changing, right-to-left, focus) and server rendering; not checked: Safari, Firefox, a real phone, a screen reader.

## Review after the accessibility fixes, 2026-12-13 (at explicit direction; defects, stays Finalized)

Seven defects, all fixed. Each has a unit test or a real-browser check that failed against the old code.
- A current link in a panel was only drawn for `aria-current="page"`, so `currentType="location"` (and `TableOfContents`' row) showed nothing. The styles match any `aria-current`.
- Split and stacked triggers dropped `onFocus` and the pointer handlers, a stacked trigger never called `onIntent`, and a split caret ignored `delayDuration`. Every form takes the same handlers; a stacked trigger still does not open on hover.
- `viewport={false}` with `panelSize="full"` ran off the screen: the item is no longer the panel's containing block, so it spans the positioned box as the shared panel does. A vertical menu keeps it on the item.
- A vertical menu with `viewport={false}` kept a centred or end panel's alignment and drew it over the triggers.
- `currentPath` did not see an `asChild` link's own `href`, or a group's heading link and a linked featured block. The last two gain a current look.
- A split caret whose label was not a string was named "Menu menu". It reads the text in its children; a component that renders its own text still needs `aria-label`.

**Group heading in capitals, 2026-12-13** (at explicit direction, a look change): as `Menu`'s heading; the text is unchanged. Re-verified design quality (light and dark), responsiveness and function.

## Audit finding 026: right-to-left followed the page's language (2026-12-25, approved; stays Finalized)
**Found:** in an app built with Vite 8 or Next.js 16, the parts drawn with a transform, a gradient or a clip mirrored by `lang` and not by `dir`.
**Changed:** they follow one variable set by the nearest `dir` ([ADR-0284](../adr/0284-components-mirror-from-one-direction-variable-set-by-dir-over-the-dir-selector.md)). The look is unchanged.
**Verified:** by a test that reads every stylesheet and by a right-to-left English page built by Next.js, both failing on the old code, and by a check of nested directions in a real browser. Old and new were compared pixel by pixel in both directions in Chromium, Firefox and WebKit, and are identical.

## Audit finding 001: the shadow in a dark theme of any name (2026-12-25, approved; stays Finalized)
The shadow is the theme's own `shadow.*` token, and no longer depends on the theme's name ([ADR-0287](../adr/0287-each-theme-sets-its-own-shadows-raised-edge-and-colour-scheme-over-components-reading-the-themes-name.md)). The shipped themes look the same.

## Audit finding 011: its parts in a Next.js server file (2026-12-26, approved; stays Finalized)
**Found:** `NavigationMenu` could not be used with its parts in a server file, and with the parts imported by name it was drawn differently there from a client file.
**Changed:** each part has a name of its own, and `NavigationMenu` recognises its parts through one shared helper ([ADR-0292](../adr/0292-every-part-has-a-name-of-its-own-and-a-parent-recognises-it-through-one-helper-over-dotted-names-only-or-a-server-build.md)). The look and the props are unchanged.
**Verified:** `check-fresh-app` compares the HTML of the two files with Turbopack and webpack in Chromium, and fails on the old code.
