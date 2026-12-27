# Tabs in Figma

**What is drawn.** Two sets on the Navigation page. `Tabs` has 63 variants:
- the looks `underline`, `subtle`, `outlined` and `solid`, at sizes `md`, `sm` and `lg`;
- `horizontal` or `vertical`;
- `rounded` on the three looks that have a shape;
- `fullWidth` on a horizontal list.

Each variant holds five tabs, already set to its look, size and orientation and not exposed, with the first selected (select a tab inside the instance to edit it, [ADR-0260](../../adr/0260-a-pre-composed-component-exposes-its-nested-instances-only-while-they-add-a-short-list-of-properties-counted-in-properties-over-counting-instances.md)). `showTab4` and `showTab5` show the last two tabs. Under or beside the tabs is a `panel` slot, shown by `showPanel`.

The tab is a hidden part of 192 variants, `.Tabs.Trigger`:
- the same looks, sizes and orientations;
- four states (`default`, `hover`, `focus`, `disabled`), selected or not;
- a `label` text property and the `showLabel`, `showIcon` and `showAction` booleans;
- the booleans `showClose`, `dirty`, `showStatus` and `showSpinner`, which Tabs leaves off and EditorTabs uses, and a label box that cuts a label over about 150 px.

The first component of the Navigation batch after Breadcrumb.

## Decisions

- **Pre-composed, as ToggleGroup is** ([01-plan.md](../01-plan.md) §6 item 14). The component rules call Tabs a fixed-anatomy component, not an open container ([02-component-rules.md](../02-component-rules.md) §4).
  - The code styles its triggers from the root's `variant`, `size`, `rounded` and `orientation`.
  - A slot of tabs would stop restyling them once edited, as ToggleGroup's slot did.
  - So each variant holds its tabs already set, and each tab is selected inside the instance, not exposed: a tab's label, icon, close action, state and whether it is selected are set on the tab.
- **Five tabs, the last two shown by booleans,** at the maintainer's choice. A `tabs` count variant (2 to 5) would have made 252 root variants. Six or more is a recipe.
- **The tab is a hidden part** with a leading period, as `.ToggleGroup.Item` is: it lives only inside Tabs. The code has no tab outside a `Tabs.List`, and a custom list is a detached instance.
- **`rounded` is an override set by the root,** not a property of the tab.
  - The `rounded=true` variants set each tab's corners to `radius/full`.
  - It was tried on a throwaway instance first: the override survives a change of the tab's state, selected, look and size.
  - This keeps the part at 192 variants instead of 384.
- **`fullWidth` is a variant, not a boolean,** because it changes how the tabs size themselves (they fill the row), which a boolean cannot do. It is drawn on horizontal lists only: the code gives it no effect on a vertical one.
- **`align` is `fixed` at `start`** ([ADR-0253](../../adr/0253-a-property-drawn-at-one-value-is-not-a-figma-property-and-stays-in-the-map-as-fixed-over-a-one-value-variant-property.md)). `center` and `end` are recipes.
- **The tab's look follows the stylesheet:**
  - **Height:** at least `icon-button/size/<size>`.
  - **Padding:** `space/4` (`space/5` at `lg`).
  - **Label:** **`Control/Medium/sm`, `base` and `md`**: medium weight, tight line height ([ADR-0257](../../adr/0257-control-text-is-a-general-role-in-four-groups-in-figma-over-a-text-style-per-control.md); its own `Components/Tabs/*` styles until 2026-12-05).
  - **Corners:** `radius/none` on `underline` and `radius/md` on the others.
  - **Colours:**
    - at rest, the label is `text/secondary` on no fill;
    - hover fills `bg/brand-subtle` and turns the label `text/primary`;
    - a selected tab is `text/brand`, or `text/on-brand` on the `solid` fill.
  - **Icon:** `Icon` tone `default`, `brand` when selected, or `on-brand` when selected solid. It stays `default` on hover, as in the code.
  - **The underline bar:** a `border-width/2` `bg/brand` rectangle along the tab's bottom edge, or along its panel side when vertical, overlapping the list's line.
  - **The list's line:** a `border-width/1` `border/default` rectangle behind the tabs.
- **The focus ring is inside the tab,** as in the code (the list clips anything outside): a `border-width/2` stroke at `radius/sm`.
  - Its colour is `border/focus`.
  - On `outlined`, and on a selected `solid` tab, it is `bg/brand-hover`, set one border width further in on `outlined`. A `bg` variable binds to a stroke through the plugin API.
- **The close action** is the tab's `showAction`, the code's `Tabs.Item`.
  - The code's stories use an `xs` `neutral` ghost IconButton. Neither `xs` nor `neutral` is drawn, so this is an `sm` ghost IconButton set to `icon-button/size/xs` (30 px), with no padding and its Icon at `xs` in tone `default`, at the maintainer's choice.
  - It sits 4 px from the end. A spacer of `space/4` (`space/3` at `lg`) gives the room the code's end padding makes.
  - It keeps the ghost look's rest fill, set to `bg/neutral-subtle`, the `neutral` tone's, as the stories' button has. The fill was first cleared on the mistaken reading that a ghost button is transparent at rest, and was restored on 2026-12-03 (see Review).
- **The lists:**
  - A horizontal list fills the width and clips tabs that do not fit, as the code's scrolling list does.
  - A vertical list is as wide as its widest tab, and its tabs fill it, starting at the left.
  - Under `underline` the vertical list has a `border-width/1` padding on its panel side for the line.
  - The list's gap is `space/1` in `subtle`, `outlined` and `solid` (the code's `listFilled`), and none in `underline`.
- **The panel** is a slot holding a `Body/Regular/base` paragraph. It sits `space/4`, `space/5` or `space/6` from the list, the code's margin for each size.
- **Interactions:** the 48 `default` tabs change to `hover` while hovered. Selection is set on the instance, since a click cannot deselect the other tabs in a pre-composed list.
- **The spec frame** holds:
  - the four looks at `md` in both orientations;
  - rounded and full width;
  - sizes `sm` and `lg`;
  - every tab state;
  - five starter examples:
    1. an overflowing list with the `bg/surface` fade (a gradient whose stops are bound to the variable) and a scroll button;
    2. closable tabs;
    3. tabs with icons;
    4. icon-only tabs;
    5. a vertical list with its panel.

## Differences from the code

See `deviations` in the map:
- the pre-composed tabs and the two booleans;
- the hidden tab part;
- `rounded` as an override;
- the close action's size;
- the ring;
- the fixed vertical width;
- the clipped horizontal list;
- the dropdown order of `orientation`;
- what is not drawn.

The map lists the props of the four code parts (`partProps`). The tab's own properties are listed there as `Trigger: …`.

## Not drawn

The following are not drawn:
- sizes `xs` and `xl`;
- `align` `center` and `end`;
- a breakpoint map for `orientation`;
- the scroll fade and buttons as a property (they are a starter example);
- the panel's focus ring and its arrival;
- the bar's growth from the middle;
- right-to-left;
- a Badge in a tab;
- six or more tabs.

Each has a recipe in the spec frame.

## Review

2026-12-02: reviewed. Four findings were fixed during the build or the review:
- The close action's ghost IconButton drew its `bg/brand-subtle` rest fill, which was then cleared. That was a mistake, found on 2026-12-03 when a verify run's visual-test names led to the IconButton stylesheet: a ghost IconButton has a rest fill in code (`bg/brand-subtle`, or `bg/neutral-subtle` in the `neutral` tone). The action now has `bg/neutral-subtle` in all 192 tab variants.
- The 192 empty "Action space" spacers clipped, and are now unclipped.
- The outlined lists were drawn with no gap, read from the stylesheet's comment; the code gives `outlined` the same `space/1` gap as `subtle` and `solid`, which the maintainer caught, and the 18 outlined variants now have it.
- The spec frame's not-modelled line said 38 of 49 props; it now matches the map, 36 of 49, since `showTab4`, `showTab5` and `showPanel` map the root's and the list's `children`.

Checked on the two sets:
- **Bindings:** no unbound fill, stroke, stroke weight, padding, spacing or radius on their 1,608 layers, and every text has a text style and a bound colour.
- **Clipping:** no clipping frame but the lists, which clip on purpose.
- **Exposure and slots:** the 315 tabs are not exposed (ADR-0260), and the 63 panel slots are unclipped and merged into one `panel` property.
- **Interactions:** the 48 hover interactions on the `default` tabs.
- **Defaults:** each matches the code's.
- **Configuration:** the descriptions and documentation links, the Section fill bound to `bg/preview`, and no layer outside the Section.
- **Spec frame:** no matrix cell overflows; the Properties rows, 11 recipes and the starter examples are in place.
- **Components page:** the Tabs row links to `Spec: Tabs`, Drawn, 60 of 91.

Throwaway instances:
- at 260 px the horizontal list cuts its third tab;
- at 900 px `fullWidth` stretches three tabs to fill the row;
- at 360 px a vertical instance gives its panel the rest of the width.

Contrast in the four Semantic modes:
- **Labels:** `text/secondary` on `bg/surface`, 6.9:1 and 10.5:1; `text/brand` on `bg/surface`, 6.1:1 to 7.5:1; `text/brand` on `bg/brand-subtle-hover`, 4.6:1 to 6.5:1, the lowest; `text/on-brand` on `bg/brand`, 6.1:1 to 8.5:1.
- **Focus ring:** `border/focus` on `bg/surface` and `bg/brand-subtle`, 4.0:1 to 7.2:1.

Not checked: a pixel comparison with Storybook.

Code Connect reads back as `Tabs` at `packages/components/src/molecules/Tabs/Tabs.tsx` on all 63 variants. `.Tabs.Trigger` is hidden, so it is not published and has no mapping of its own. Approved by the maintainer 2026-12-02.

2026-12-05 (the maintainer's change, not a reopened review): `Components/Tabs` merged into `Control/Medium` ([ADR-0257](../../adr/0257-control-text-is-a-general-role-in-four-groups-in-figma-over-a-text-style-per-control.md)), with the same values, so nothing looks different; every layer was repointed, and the spec frame and recipes name the new styles. Node ids and Code Connect are unchanged.

2026-12-07: `.Tabs.Trigger` gained `showClose`, `dirty`, `showStatus` and `showSpinner` (off in Tabs) and a label box with a maximum width, so EditorTabs can share it; its five tabs are no longer exposed ([ADR-0260](../../adr/0260-a-pre-composed-component-exposes-its-nested-instances-only-while-they-add-a-short-list-of-properties-counted-in-properties-over-counting-instances.md)). Reviewed again 2026-12-07; the change approved by the maintainer 2026-12-07.
