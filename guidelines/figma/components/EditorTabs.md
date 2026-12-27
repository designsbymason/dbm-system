# EditorTabs in Figma

**What is drawn.** Two sets on the Navigation page. `EditorTabs` has 84 variants:
- the looks `underline`, `subtle`, `outlined` and `solid`, at sizes `md`, `sm` and `lg`;
- `horizontal` or `vertical`;
- `rounded` on the three looks that have a shape;
- `overflow` `scroll` or `menu`, which adds the tab list button.

Each variant holds five tabs, already set to its look, size and orientation and not exposed, with the first selected (select a tab inside the instance to edit it, [ADR-0260](../../adr/0260-a-pre-composed-component-exposes-its-nested-instances-only-while-they-add-a-short-list-of-properties-counted-in-properties-over-counting-instances.md)). `showTab4` and `showTab5` show the last two tabs, `showAdd` shows the add button, and under or beside the bar is a `panel` slot, shown by `showPanel`.

The tab is Tabs' hidden `.Tabs.Trigger` (192 variants), which gained the booleans `showClose`, `dirty`, `showStatus` and `showSpinner`; EditorTabs shows its close cross by default.

A fixed-anatomy organism, pre-composed as Tabs is: its code takes the tabs as data (`tabs`), and the only children are the panels. The spec frame has eight starter examples: a strip with an unsaved and an error tab, a pinned tab, an overflowing strip with its fade and scroll button, the tab list menu open, the tab menu open, a tab with its tooltip, a drag in progress, and a vertical strip.

## Decisions

All seven were the plan's recommendations, approved by the maintainer 2026-12-07.

- **Fixed anatomy, pre-composed, not an open container.** The code's `children` take only `EditorTabs.Panel`; the tabs are the `tabs` array. As in Tabs, each variant holds its five tabs already set, not exposed, and `showTab4` and `showTab5` show the last two; six or more is a recipe.
- **The tab is `.Tabs.Trigger`, extended, not a part of its own.**
  - The status mark, the unsaved dot, the 24 px close box and a label with a maximum width were added to the trigger in every variant, hidden and off by default, so Tabs looks as it did. They sit after the label, with the close and dot drawn over the tab's end as the code does.
  - Figma cannot override a nested frame's maximum width on an instance, so the label's maximum width had to be in the trigger. That cuts a Tabs label over about 150 px too, which the code does not do (a deviation in both maps).
  - Each tab instance in EditorTabs sets its minimum and maximum width from the editor-tabs variables. The vertical tabs fill the bar.
  - An earlier build used a separate hidden `.EditorTabs.Tab`; it was replaced on 2026-12-07 so there is one tab to keep in step.
- **The tab's end.** The code lays a 24 px box over the tab's end padding, 4 px from the edge, with room of `space/6` + `space/2` at the end.
  - Each variant has a `Close` and a `Dirty` frame of `space/4` (`space/3` at `lg`) whose 24 px box sits 4 px from the tab's end, so the tab's width is the code's.
  - The cross (`Icon` `xs`, tone `default`, `on-brand` on a selected solid tab) and the dot (8 px, `icon/brand`, `icon/on-brand` on a selected solid tab) are separate booleans, `showClose` and `dirty`; the dot replaces the cross, so a dirty tab has `showClose` off. The code's swap of the dot for the cross while the tab is hovered is a recipe.
- **The status is two booleans, not a property.** `showStatus` shows an `Icon` (`WarningCircle`, tone `danger`) and `showSpinner` a Spinner, both at the tab's icon size, after the label. A four-value `status` property would have taken the part to about 264 variants. Warning is a recipe on the exposed Status instance (glyph `Warning`, tone `warning`).
- **Lifted, dragging and the drop marker are undrawn.** They are transient, and drawing them as states would take the part to 288 variants. Each has a recipe in the map and the spec frame, and one example shows a drag.
- **The label is cut with an ellipsis.** It sits in a frame (`Label box`) with a maximum width of the tab's largest width less its padding, the end room, and the icon and status, so a long name never passes `editor-tabs/tab-max-width`. That number is derived and unbound. A fill-width label in a hugging tab collapsed to one letter per line, which is why the frame has the maximum width instead.
- **The add and tab list buttons** are ghost `IconButton` instances at the strip's size with the `Icon` in tone `default` and the neutral rest fill `bg/neutral-subtle`, as Tabs' close action is, because the code's neutral tone is not drawn.
- **`overflow` is a variant property,** not a boolean, since it is an enumerated prop; `menu` adds the tab list button. `showAdd` defaults to on, which the code does not (it shows the button only when `onAdd` is given), so the strip reads as an editor strip.
- **`rounded` is an override set by the root,** as Tabs does: the `rounded=true` variants set each tab's corners to `radius/full`, and the buttons are drawn rounded.
- **The properties come from the code's props.** `onClose` is `showClose`, `onAdd` is `showAdd`, and `children` is the panel slot; `tabs` is the five tabs, selected inside the instance.

## Differences from the code

See `deviations` in the map:
- the pre-composed tabs and the two booleans for the count;
- the shared `.Tabs.Trigger` with the label's derived maximum width, which also cuts a Tabs label;
- the cross and dot as booleans, with the hover swap a recipe;
- the status as two booleans;
- the derived label width (an unbound number);
- the add and tab list buttons' fill;
- `overflow=scroll` drawn without the fade;
- the undrawn lifted, dragging and drop states.

## Not drawn

Sizes `xs` and `xl`, the lifted, dragging and drop states, the warning status, the dot's swap for the cross on hover, six or more tabs, the scroll fade and buttons (an example), right-to-left, and the tab menu's sheet (`menuPresentation`, Menu's `presentation=sheet`). The tab menu and the tab list menu are examples built from `Menu` instances.

## Review

Drawn 2026-12-07. Reviewed 2026-12-07; approved 2026-12-07. Findings fixed: a minimum width (added, then removed, since the code has none), 672 unbound zero spacings in the spec Matrix, and old wording about the hidden tab part. The tab was moved onto `.Tabs.Trigger` (shared with Tabs, which gained four booleans and a label box) and the five tabs are no longer exposed ([ADR-0260](../../adr/0260-a-pre-composed-component-exposes-its-nested-instances-only-while-they-add-a-short-list-of-properties-counted-in-properties-over-counting-instances.md)). Checked the bindings, the hover reactions (48 on the trigger), the exposed Icon and Status, resizing at 200 to 900 px, contrast in the four Semantic modes (5.83:1 lowest), the values against the CSS, the spec frame and the Section bounds. Code Connect reads back as `EditorTabs` at `packages/components/src/organisms/EditorTabs/EditorTabs.tsx` on all 84 variants.

2026-12-27 (approved by the maintainer, not a reopened review): the spec frame's "Full props, types and defaults" link opened the Tabs page; it opens EditorTabs. Nothing drawn changed.
