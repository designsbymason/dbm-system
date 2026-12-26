# Tree in Figma

**What is drawn.** Four sets on the Data Display page: `Tree` and three hidden parts, `.Tree.Row`, `.Tree.Arrow` and `.Tree.Check`. A fixed-anatomy organism (the code takes a `nodes` array, not children). Size `md` only.

`Tree` has 12 variants: three selection modes (`selectionMode`: `none`, `single`, `multiple`), `checkable` off and on, and `empty` off and on. Each holds the same example (`src` open holding `components` open holding `Button.tsx` and `Card.tsx`, then `App.tsx`, then `docs` closed and `README.md`) with its rows already set: the selected rows, the check marks (half-checked parents) and the open and closed folders. A `isLoading` boolean shows three placeholder rows after the rows, and the `emptyText` property is the message of the empty variants.

`.Tree.Row` has 18 variants: six states (`default`, `hover`, `focus`, `selected`, `disabled`, `placeholder`) at three levels. The label, description and failure are text properties; `showCheck`, `showIcon`, `showDescription`, `showFailure` and `showTrailing` are booleans; `trailing` is a slot (Badge preferred). Its `Arrow`, `Check` and `Icon` are exposed.

`.Tree.Arrow` has 5 variants (`kind`: `collapsed`, `expanded`, `leaf`, `loading`, `error`) and `.Tree.Check` has 3 (`checked`: `false`, `true`, `indeterminate`). 38 variants in all.

## Decisions

All were the plan's recommendations or the maintainer's choices, 2026-12-06.

- **Size `md` only** (maintainer): `size` is `fixed` in the map with a recipe for `xs`, `sm`, `lg` and `xl`.
- **Fixed anatomy with a hidden row part.** The Tree is a list of rows it hands a look to, so it is pre-composed. The hidden parts are not public (the code has no `Tree.Row`), and the Tree exposes none of them ([ADR-0255](../../adr/0255-a-pre-composed-component-with-dozens-of-nested-instances-exposes-none-and-says-to-select-them-over-exposing-every-child.md)): a row is selected inside an instance, where its own properties show.
- **The arrow and the check box are their own hidden sets,** so the row is 18 variants, not 300 (state, level, arrow kind and check state crossed).
- **`selectionMode`, `checkable` and `empty` are variants of the `Tree`,** not booleans, because the rows are pre-composed: each variant presets every row's selected look, check box and arrow.
- **`level` is drawn at 1 to 3;** each level above 1 adds an `Indent` of `icon-size/md` to the row's `Lead`. Deeper levels are a recipe.
- **The row's edge, indent and padding are a `Lead` frame** (a `border-width/4` edge that a selected row fills with `border/brand`, then `space/1`, then the indents), so the transparent-border rule is met without a stroke.
- **The check box is drawn,** as in the code (a 16 px box, `border/neutral-strong`, `radius/xs`), not the `Checkbox` atom.
- **Interactions:** the three default rows change to `hover` while hovered.

## Differences from the code

See `deviations` in the map:
- a hidden row part that the Tree does not expose, with rows preset in each variant;
- the `empty` variant is named for the code's `empty` prop, which is the message;
- an open folder draws a down caret where the code turns the right one;
- the example has no folder glyph, since the Icon set has none;
- the label and description clip without an ellipsis;
- the placeholder's text is plain;
- the loading rows are a hidden frame with fixed bar widths.

## Not drawn

The following are not drawn:
- sizes `xs`, `sm`, `lg` and `xl`, and right-to-left;
- `maxHeight` and `windowed` (scrolling, windowing), `loadingCount` other than 3, renaming (`renamable`), and `highlightQuery`;
- levels below 3, a selected and disabled row, and hover or focus on a row inside a Tree;
- every behaviour prop: the id lists (`defaultExpandedIds`, `defaultCheckedIds`, `defaultValue`), the callbacks, `controllerRef`, `expandOnClick`, `selectOnFocus`, `renderLabel`, `validateRename`, `formatNumber` and `labels`.

Each has a recipe in the spec frame.

## Review

Drawn and reviewed 2026-12-06; approved by the maintainer 2026-12-06. The review found nothing to change: every fill, stroke, spacing and text is bound, every variant has a minimum width, and an instance resized to 200 px and 900 px shows no overflow (at the 160 px minimum two layers pass the edge by their bounds, the clipped label and description). Contrast was not measured separately: the Tree uses the same text and fill variables as the Timeline.

**Code Connect.** `Tree` is mapped to `packages/components/src/organisms/Tree/Tree.tsx` (name `Tree`), read back with `get_code_connect_map`: all 12 variants. The hidden `.Tree.*` parts have no code component and are not mapped. 30 of 41 props in code are not modelled.

2026-12-26 (approved by the maintainer, not a reopened review): the property `loading` is now `isLoading`, as in the code ([ADR-0293](../../adr/0293-a-boolean-that-is-not-html-says-is-or-has-so-loading-becomes-isloading-and-a-list-that-failed-is-hasloaderror-over-keeping-both-names.md)). Nothing drawn changed, and the instances in the file kept their values.
