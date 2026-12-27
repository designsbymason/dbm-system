# TableOfContents in Figma

**What is drawn.** Two sets on the Navigation page.

`TableOfContents` has 15 variants: the list layout in the `brand` tone at sizes `md`, `sm` and `lg`, in five structures:
- open, with its title;
- folded behind an "On this page" button, closed or open;
- folded into a dropdown that names the current entry, closed or open.

Each variant holds six entries at levels 1, 2, 2, 1, 2 and 1, already set to its size and exposed on the instance, with the second current.

The entry is a hidden part of 96 variants, `.TableOfContents.Entry`:
- size, four states, current or not, and levels 1 to 4;
- a label and a number;
- the `highlightActive`, `showIcon`, `showNumber`, `showTrailing` and `showGroupToggle` booleans;
- a `trailing` slot.

The second component of the Navigation batch.

## Decisions

- **The brand tone only,** at the maintainer's direction after the first review: `neutral` changes only the current entry, so it is a recipe and `tone` is `fixed` at `brand` in the map, not a Figma property ([ADR-0253](../../adr/0253-a-property-drawn-at-one-value-is-not-a-figma-property-and-stays-in-the-map-as-fixed-over-a-one-value-variant-property.md)). The recipe sets the current entry's label to `text/primary`, its marker to `border/neutral-strong`, its highlight to `bg/neutral-subtle` and its icon to tone `default`. The set was first drawn in both tones, 30 and 192 variants, and the neutral variants were removed.
- **The list now, the row later** (the maintainer's choice). The code builds `layout="row"` on `NavigationMenu`, an organism that is not drawn yet. The list does not depend on it, so the row is a recipe until NavigationMenu is drawn, and `layout` is `fixed` at `list` in the map ([ADR-0253](../../adr/0253-a-property-drawn-at-one-value-is-not-a-figma-property-and-stays-in-the-map-as-fixed-over-a-one-value-variant-property.md)).
- **Pre-composed, as Tabs is,** not an open container.
  - The code draws its entries from `items` or the page's headings, and hands the size to each.
  - Each variant holds six entries already set, and each is exposed: an entry's label, level, state and whether it is current are set on it.
  - Fewer entries is a layer hidden on the instance. Seven or more is a recipe.
- **The entry is a hidden part,** with a leading period, and its label is text, not a `Link` instance. The code draws each entry with Link (`underline="none"`) but replaces its colour, padding, radius and box, so a Link instance would be overrides on overrides. Link is named in the spec frame's Built from.
- **The entry's look follows the stylesheet:**
  - **Line and marker:** a `border-width/2` left edge in `border/default`, which counts in the layout as the code's border does. On the current entry it is `border/brand`.
  - **Link box:**
    - padded `space/1` top and bottom, `space/2` right, and `space/3` left plus one indent step per level;
    - an indent step is a frame bound to `space/3`, or `space/4` at `lg`;
    - at least `space/6` tall, `radius/sm`.
  - **Content:** `space/2` apart: an Icon, the number, the label (`Body/Regular/sm`, `base` or `md`, wrapping) and the `trailing` slot.
  - **Label colours:** `text/secondary` at rest, `text/primary` on hover, and `text/brand` on the current entry.
  - **Hover:** the link box is filled with `bg/brand-subtle`.
  - **Highlight:** a current entry with `highlightActive` is tinted `bg/brand-subtle`.
  - **Focus:** Link's ring, `border-width/2` `border/focus` at a `space/1` offset round the link box.
  - **Disabled:** `opacity/40` on the link box.
- **The icon's tone:** the code's Icon takes no tone there and inherits the text colour. The Icon set has no such tone, so it uses the nearest:
  - `secondary` at rest;
  - `default` on hover;
  - `brand` for the current entry.
- **The group toggle** is a tertiary `sm` IconButton set to `icon-button/size/xs` (30 px) with no padding and an `xs` caret, as Tabs' close action is.
- **The title** is **`Body/Strong/sm`, `base` and `md`** (semibold at the normal line height), the shared role [ADR-0256](../../adr/0256-medium-semibold-and-underlined-body-text-are-shared-body-roles-in-figma-over-a-text-style-per-component.md); it had its own `Components/TableOfContentsTitle` styles until 2026-12-05.
- **Folded:**
  - The toggle is an exposed `secondary` Button at the outline's size, filling the width, with a trailing caret (CaretDown closed, CaretUp open).
  - The dropdown's button names the current entry, its content spaced between.
  - Open, the dropdown is a `Popover` (side bottom, align start, no arrow) `space/1` below the button, padded `space/2` as the code's panel is, holding the list in its `content` slot.
  - The title is hidden while folded, as in the code.
- **The trailing slot** offers `Badge` as its preferred value.
- **Interactions:** the 24 `default` entries change to `hover` while hovered.
- **The spec frame** holds:
  - the outline at each size, with `highlightActive` on and off;
  - the four folded forms;
  - the entry's states, current or not, and its levels;
  - five starter examples:
    1. numbered;
    2. icons with a Badge in a trailing slot;
    3. collapsible groups;
    4. a disabled entry;
    5. the sticky folded bar on `bg/surface` with its rule.

## Differences from the code

See `deviations` in the map:
- the pre-composed entries;
- the entry part drawn without Link;
- the props set on each entry rather than once;
- the indent frames;
- the icon's tone;
- the group toggle's size;
- the dropdown's panel;
- the number's width;
- the row layout;
- what is not drawn.

The entry's own properties are listed there as `Entry: …`.

## Not drawn

The following are not drawn:
- the neutral tone;
- the row layout;
- sizes `xs` and `xl`;
- `collapse="auto"`;
- `sticky` as a property (it is an example);
- the moving marker;
- `minLevel` and `maxLevel`;
- closed groups;
- `formatNumber`;
- right-to-left;
- seven or more entries.

Each has a recipe in the spec frame.

## Review

2026-12-02: reviewed. Two findings were fixed during the build or the review:
- The indent frames were sized before their steps were added, so levels 3 and 4 drew at the level-2 indent. They now hug their steps: 12, 24 and 36 px at `sm` and `md`, and 16, 32 and 48 px at `lg`.
- The empty indent and step frames clipped, and are now unclipped.

Checked on the two sets:
- **Bindings:** no unbound fill, stroke, padding, spacing or radius on their 2,262 layers, and every text has a text style and a bound colour.
- **Exposure:** the 138 exposed entries, toggles and dropdowns.
- **Slots:** the `trailing` slot's Badge preference.
- **Interactions:** the 48 hover interactions on the `default` entries.
- **Defaults:** each matches the code's.
- **Configuration:** the descriptions and documentation links, the Section fill bound to `bg/preview`, and no layer outside the Section, which sits between Breadcrumb and Tabs, 400 px apart.
- **Spec frame:** no matrix cell overflows, and the Badge reached the first entry's slot in the example.
- **Components page:** the row links to `Spec: TableOfContents`, Drawn, 61 of 91.

After the review, the neutral tone was dropped at the maintainer's direction: its 15 root and 96 entry variants were deleted, `tone` was taken out of every variant name, the grids and labels were re-laid, and the spec frame's neutral column and rows became `highlightActive` off, the neutral recipe and a disabled-entry example. The neutral contrast below is kept for the recipe.

Throwaway instances at 160 and 400 px: the entries fill the width and the labels take the rest.

Contrast in the four Semantic modes:
- **Entries:** `text/secondary` on `bg/surface`, 6.9:1 and 10.5:1.
- **Current entry:** `text/brand` on `bg/brand-subtle`, 5.8:1 to 8.3:1; `text/primary` on `bg/neutral-subtle`, 9.7:1 to 13.5:1.
- **Marker:** `border/brand`, 6.1:1 to 8.5:1; `border/neutral-strong`, 4.7:1 to 6.1:1.
- **Focus ring:** `border/focus`, 4.2:1 to 6.5:1.

Not checked: a pixel comparison with Storybook.

Code Connect reads back as `TableOfContents` at `packages/components/src/molecules/TableOfContents/TableOfContents.tsx` on all 15 variants, with the toggles as `Button`, the dropdown as `Popover` and the carets as `Icon`. `.TableOfContents.Entry` is hidden, so it is not published and has no mapping of its own. Approved by the maintainer 2026-12-02.

2026-12-05 (the maintainer's change, not a reopened review): `Components/TableOfContentsTitle` merged into the shared `Body/Strong` text styles ([ADR-0256](../../adr/0256-medium-semibold-and-underlined-body-text-are-shared-body-roles-in-figma-over-a-text-style-per-component.md)), with the same values, so nothing looks different; every layer was repointed, and the spec frame and recipes name the new styles. Node ids and Code Connect are unchanged.

2026-12-26 (the maintainer's direction, not a reopened review): the link box of the 24 `hover` entries is filled with `bg/brand-subtle`, as the code now does (audit finding 013). Node ids and Code Connect are unchanged.
