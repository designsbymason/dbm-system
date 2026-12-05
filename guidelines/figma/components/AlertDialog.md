# AlertDialog in Figma

**What is drawn.** 4 variants on the Overlay page: the open panel at size `sm` (the code's default) in each `tone`, `neutral`, `info`, `warning` and `danger`. `title` and `description` are text properties; `showIcon`, `showDescription` and `showBody` switch parts; the body and the footer are slots. Sizes `xs`, `md` and `lg`, `busy`, the stacked footer below `sm` and the scrim are recipes. The second organism, after [Dialog](./Dialog.md), whose panel it shares.

## Decisions

- **The open state only.** An overlay is drawn as a static open state ([02-component-rules.md](../02-component-rules.md) §1). `open`, `defaultOpen`, the trigger, the enter and exit animation and the `nudge` pulse are behaviour.
- **Every tone, one size.** `tone` is what the alert is about, so all four are drawn. Size changes only the panel's width cap, so the set is drawn at `sm`, the code's default (the maintainer's choice, 2026-12-05, over drawing every tone at `md`), and `xs`, `md` and `lg` are the instance's width and maximum width bound to `dialog/max-width/<size>`, as Dialog's `xs` and `xl` are. The width and maximum width are bound to `dialog/max-width/sm`, with a minimum of 288 px; the height hugs.
- **The icon** is an `Icon` instance at size `md` in the tone's colour, weight `bold`, with the tone's glyph (`Note`, `Info`, `Warning`, `WarningOctagon`), in a 30 px medallion (`icon-button/size/xs`, `radius/full`) filled with `bg/<tone>-subtle`. It is exposed, so another glyph (the code's `icon` prop) is set on its `Glyph`; `showIcon` off is `icon={false}`. There is no swap property ([ADR-0251](../../adr/0251-icon-is-one-component-over-a-single-glyph-set-with-the-glyph-and-weight-on-a-hidden-set-and-the-size-and-tone-on-the-wrapper-over-a-component-set-for-every-glyph.md)).
- **The sections use the code's own spacing.** An alert always has its header, so, unlike Dialog, the header carries its own padding (`space/6` at the top and sides, `space/4` below), the body `space/2` above and below and `space/6` at the sides, and the footer `space/4` above and `space/6` at the sides and bottom.
- **The title and the description.** The title is `Components/OverlayTitle/xl`, shared with Dialog; the description is `Body/Regular/base` in `text/primary` (an alert's message is its main text, unlike Dialog's secondary description). The header row aligns the medallion to the top.
- **The slots.** `body` is hidden by default (`showBody`), since most alerts have none, and holds a paragraph; its preferred values are `FormField`, `Input`, `List` and `Checkbox`, the parts a typed confirmation and "Don't ask me again" need. `footer` (preferred `Button`, `ButtonGroup`) holds a secondary Cancel and the Action, `primary`, or `destructive` for `danger` as the code makes it; it is aligned to the end with the gap `space/3` and wraps.
- **Fixed, with recipes:** the footer's `align` is `end` and the title's `size` is `xl`.
- **Busy** is not a property: the recipe sets the Action to `state=loading` and the Cancel to `opacity/40`, which is what the code's stylesheet does.
- **The scrim is not in the set.** The spec frame shows the panel on a frame filled with `Backdrop/60`, the code's default opacity.
- **ConfirmDialog** is a recipe on this set ([ADR-0258](../../adr/0258-four-organisms-are-not-drawn-and-are-recipes-built-from-drawn-parts-over-drawing-them-as-components.md)); the spec frame's typed-confirmation example is that recipe's body.

## Differences from the code

See `deviations` in the map: the open state only, sizes as recipes, the scrim outside the set, the 288 px minimum width, the stacked footer below `sm` (an instance cannot change the footer's direction, so the recipe detaches it), busy as overrides in the footer slot, the icon set on the exposed `Icon`, the light shadow, the nudge and `closeOnEscape` as behaviour, and right-to-left.

## Not drawn

Sizes `xs`, `md` and `lg`, another icon, `busy`, the stacked footer below `sm`, the footer's other alignments, the title's other sizes and its level, the scrim's opacity and blur, the closed state, `closeOnEscape` and the nudge, the dark theme and right-to-left. Each has a recipe in the spec frame's "In code, not drawn" table, and the map's `undrawn` values carry the ones that are values of a property.

## Review

2026-12-05: reviewed after the build. Two findings, fixed: cells in the spec frame's Properties table (the defaults of `title`, `body` and `footer`) and in the "In code, not drawn" table (part-qualified property names) were cut off, and are now short. Checked: every fill, stroke, padding, gap, size and stroke weight bound (216 spacing and radius values; the zero radii of the four fill-less layout frames are unbound, as in Dialog), every text on a text style, the `Icon` exposed in each variant with the tone's `size`, `tone`, glyph and `bold` weight, the Action `destructive` only for `danger`, the slots one property each with no fill and no clipping and their preferred values, the default `tone=neutral` top-left, the minimum (288 px) and maximum (384 px) width when an instance is resized, the description and link, the Section's fill and bounds and the 400 px gaps on the page, and the spec frame (the master's instance, every text property filled, instances in Variants with a header row, Tokens used read from the set's own bindings, 89 of 99 props not modelled, matching the map). Text contrast in the four Semantic modes: all pass, the lowest 5.10:1.

The Section was then laid out as the other Overlay Sections: the spec frame at the top and the set with its labels below it. Code Connect reads back as `AlertDialog` at its source path (`packages/components/src/organisms/AlertDialog/AlertDialog.tsx`) on the `neutral` and `danger` variants, and the nested instances as `Icon` and `Button`. Approved by the maintainer 2026-12-05.
