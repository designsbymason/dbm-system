# FileUpload in Figma

**What is drawn.** Two sets on the Inputs page: `FileUpload` and its file row, `FileUpload.Item`. The third organism of batch C.

`FileUpload` has 22 variants:
- the drop area at two looks (`variant`: `dashed`, `filled`), two sizes (`md`, `sm`) and five states (`default`, `hover`, `dragging`, `error`, `disabled`): 20;
- the button layout (`layout=button`) at sizes `md` and `sm`, at the default state: 2.

Booleans show the hint (`showHint`), the summary (`showSummary`), the refused-file messages (`showRejections`) and the file list (`showFiles`); text properties set the hint, the prompt and the summary; two slots hold the messages (`rejections`, FieldError) and the file rows (`files`, `FileUpload.Item`). The Trigger Button and the drop area's Icon are exposed.

`FileUpload.Item` has 18 variants: `status` (`idle`, `uploading`, `done`, `error`) at sizes `md` and `sm`, `default` and `disabled`: 16, and a preview (`preview=true`) at `idle`, default, in the two sizes: 2. A `name` text property and a `showRetry` boolean; its icons, progress bar and buttons are exposed.

## Decisions

All six were the plan's recommendations, approved by the maintainer 2026-12-06.

- **Not an open container.** The code takes children, but the visuals are the drop area and the rows, so the default composition is drawn and the two open areas are slots; `FileUpload.Item` is a small public part, like `ColorPicker.Swatch`.
- **The area is an outer frame with the edge and an inner Content frame with the code's padding,** so a look with no edge at rest (the ghost recipe) keeps the same size through a border-width/1 padding and gains a real stroke on a drag or an error. The dashed edge is a 3 and 3 pattern.
- **The Trigger is a secondary Button with the FileArrowUp icon,** exposed, so its label, icon and look are set on the field (`triggerIcon` and the Button's own props).
- **The Item's buttons are IconButton with recipes:** the neutral tone (`bg/neutral-subtle`, icon tone default) on every Item, and at size `sm` the `xs` IconButton and `xs` ProgressBar recipes, named `Retry (size=xs)`, `Remove (size=xs)` and `ProgressBar (size=xs)`.
- **`prompt` is bound in every state but `dragging`,** which says "Drop to add", because a text property has one default.
- **The preview is drawn at idle only,** the layout button at the default state and the `dashed` look only, which the layout ignores.
- **The slots start hidden,** shown by `showRejections` and `showFiles`, with a FieldError and two Items as default content.
- **Interactions:** the 12 default drop-area variants change to `hover` while hovered.

## Differences from the code

See `deviations` in the map:
- the area's outer frame and padding, and the dash pattern;
- the layout button drawn at one look and one state;
- the unbound-at-rest `prompt`;
- the hidden slots;
- the Item's recipes (neutral IconButton, `xs` button and bar at `sm`);
- the status line edited in the layer;
- the retry button as part of the error status;
- the preview at idle only;
- read-only as a recipe.

## Not drawn

The following are not drawn:
- the `outlined` and `ghost` looks;
- sizes `xs`, `lg` and `xl`, on the field and on the Item;
- read-only;
- the Item's preview at other statuses and its phone padding;
- `showPreviews` on the field (set `preview=true` on each Item);
- every behaviour prop: the checks (`accept`, `maxSize`, `minSize`, `maxFiles`, `validate`, duplicates, folders), the callbacks and the labels.

Each has a recipe in the spec frame.

## Review

Reviewed 2026-12-06 and again after the rework; the findings were fixed: zero spacings bound to `space/0`, the stale rows in Tokens used, and two stale texts in the spec frame. The maintainer dropped the `outlined` and `ghost` looks and size `lg` to recipes (63 variants to 22, the Item's 27 to 18). Approved by the maintainer 2026-12-06.

**Code Connect.** `FileUpload` and `FileUpload.Item` are mapped to `packages/components/src/organisms/FileUpload/FileUpload.tsx` (names `FileUpload` and `FileUpload.Item`), read back with `get_code_connect_map`: 22 and 18 variants. 31 of 42 props in code are not modelled.
