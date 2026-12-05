# Dialog in Figma

**What is drawn.** 3 variants on the Overlay page: the open panel at `size` `sm`, `md` and `lg`. Booleans switch the header, the description, the close button and the footer; `title` and `description` are text properties; the body and the footer are slots. Sizes `xs` and `xl`, `divided` and `fullScreen` are recipes. The first organism, and the first of batch A ([README](./README.md), Organism build order).

## Decisions

- **The open state only.** An overlay is drawn as a static open state ([02-component-rules.md](../02-component-rules.md) §1). `open`, `defaultOpen`, the trigger and the enter and exit animation are behaviour.
- **`size` is a variant property, drawn at `sm`, `md` and `lg`** (the default coverage). Size changes one thing, the panel's width cap (`dialog/max-width/<size>`), so the panel's width and maximum width are bound to that variable, with a minimum of 288 px, and its height hugs. `xs` and `xl` are an `sm` or `lg` instance with its width and maximum width bound to `dialog/max-width/xs` or `xl`.
- **`divided`, `fullScreen` and sizes `xs` and `xl` are recipes, not variants,** at the maintainer's direction (2026-12-05), after a first build drew them as 12 variants. Each was tried as overrides on an instance before the variants were removed, and all hold: `divided` is a stroke on the header's bottom and on the footer slot's top (inside, `border/default`, `border-width/1`, in the layout) with `space/4` paddings on each side of the line, and `fullScreen` is the instance resized to the viewport with its minimum and maximum width cleared, `radius/none`, no border and the body slot filling the height. Only full screen's stacked footer (below the `sm` breakpoint) needs the instance detached, because an instance cannot change a nested layer's direction. Both stay in the map as `fixed` (`divided` drawn as `auto` at rest, `fullScreen` as `false`), with these recipes as their `undrawn` values.
- **The gaps between the sections are the body's padding.** In code the header has `space/4` below it and the body `space/2` above it, but the body takes the full `space/6` when there is no header. A boolean cannot change a padding, so the header's bottom padding and the footer's top padding are `space/0` and the body's are `space/6`: the space is the code's whether the header and footer are on or off.
- **The close button** is a `CloseButton` at size `sm` (39 px), absolutely placed `space/3` from the top and end, exposed so its `state` can be set (busy sets it to `disabled`). `showCloseButton` is bound to it and to a 35 px clearance at the end of the header (12 + 39 + 8 px from the edge, less the header's `space/6`), a derived number left unbound.
- **The title and the description.** The title is `Components/OverlayTitle/xl` (Lora, bold, at the tight line height, added for this component and shared with AlertDialog and Drawer), the description `Body/Regular/sm` in `text/secondary`; both are text properties.
- **The slots.** `body` (preferred `FormField`, `Input`, `Select`, `List`, `DescriptionList`) holds a paragraph in `Body/Regular/md` by default; `footer` (preferred `Button`, `ButtonGroup`) holds a secondary Cancel and a primary Save, aligned to the end with the gap `space/3`, and wraps. Each slot was made in every variant before combining, so it is one property.
- **Fixed, with recipes:** `placement` is `center` (`top` is the panel 64 px down from `sm` up), the footer's `align` is `end` (`start`, `between` and `stretch` have recipes), and the title's `size` is `xl`.
- **The scrim is not in the set.** `Backdrop` is provided as Figma styles, so the spec frame shows the panel on a frame filled with `Backdrop/60`, at both placements; `modal={false}` is the panel with no scrim.
- **The shadow** is `Elevation/light/lg`; a recipe switches it to `Elevation/dark/lg` with a dark Semantic mode.
- **The spec frame's matrix** shows the three sizes and the scrim at both placements; the examples of switched-off sections, states and the dark theme were removed at the maintainer's direction, and their recipes stay in the "In code, not drawn" table.

## Differences from the code

See `deviations` in the map: the open state only, the recipes for `xs`, `xl`, `divided` and `fullScreen`, the scrim outside the set, the section spacing, the close-button clearance in the body when the header is off, busy as an override on the exposed close button, the light shadow, the unbound 35 px clearance and right-to-left.

## Not drawn

Sizes `xs` and `xl`, `divided` (and `auto` once scrolled), `fullScreen` and a responsive one, `placement` `top`, `busy`, `modal={false}`, the scrim's opacity and blur, the footer's other alignments, the title's other sizes and its level, the closed state, the dark theme and right-to-left. Each has a recipe in the spec frame's "In code, not drawn" table, and the map's `undrawn` values carry the ones that are values of a property.

## Review

2026-12-05: reviewed, three findings, fixed: no maximum width (each variant's is now bound to `dialog/max-width/<size>`), unbound zero spacings (120 bound to `space/0`) and the spec frame's not-modelled count (62 of 75, matching the map). Checked then on the 12-variant set: every fill, stroke, padding, gap and radius bound, every text on a text style, the slots as one property each with no fill and no clipping, the defaults and grid, the description and link, the Section fill and bounds, and the spec frame. Text contrast in the four Semantic modes: all pass, the lowest 6.08:1. The set was then cut to 3 variants as described above, and checked again.

Code Connect reads back as `Dialog` at its source path (`packages/components/src/organisms/Dialog/Dialog.tsx`) on the default `md` variant and on `lg`, and the nested instances as `Button`, `CloseButton` and `Icon`. Approved by the maintainer 2026-12-05.
