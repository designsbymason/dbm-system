# Toast in Figma

**What is drawn.** 45 variants on the Feedback page: one open toast in each `tone` (`info`, `success`, `warning`, `danger`, `neutral`), `variant` (`subtle`, `outlined`, `solid`) and `size` (`sm`, `md`, `lg`). Each is 384 px wide (`toast/width`): a tone icon, a title, a description, one action Button and a dismiss button. Booleans show the icon, the loading spinner, the dismiss button, the title, the description and the action; `title` and `description` are text properties; the icon, the action and the dismiss icon are exposed on the instance. Sizes `xs` and `xl`, the other actions, hover and focus, the repeat count and the provider's placements and fanned stack are recipes. The fourth organism, after [Dialog](./Dialog.md), [AlertDialog](./AlertDialog.md) and [Drawer](./Drawer.md), and built on [Alert](./Alert.md)'s colours.

## Decisions

- **Built from Alert's variants.** The code draws a toast with Alert's tone, variant and size tables, so the 45 variants were cloned from Alert's and changed where Toast differs: the width bound to `toast/width` with a minimum of 280 px, the `Elevation/light/lg` shadow, one action instead of two, a hidden Spinner in the icon box, and the dismiss button shown by default (the code's `dismissible` is `true`). Every colour, stroke, padding, text style and icon tone is Alert's, checked there in the four themes.
- **All five tones and three variants, at `sm`, `md` and `lg`** (the maintainer's choice, 2026-12-05), as Alert: a toast's size changes the padding, the gap, both text styles, the icon, the dismiss glyph and the action, so it is not one instance override, unlike Dialog's or Drawer's.
- **`isLoading` is a boolean** that shows a `Spinner` in the icon box at the toast's size and in the icon's tone, over a `state` property that would double the set. Figma cannot make one boolean hide another layer, so a loading toast also has `icon` turned off; the spec frame's list example shows one. On a solid neutral toast the Spinner is `on-brand`, which is the code's `on-neutral` colour in all four themes and the recipe the Spinner set already records for it.
- **The action is one primary Button** at the toast's size, recoloured on each variant as Alert's primary is (filled with the tone, inverted on solid), labelled "Undo". The secondary and tertiary are recipes that recolour the exposed Button.
- **The repeat count is a recipe** (append ×2 to the title), since it comes from `mergeDuplicates` and no prop of the toast shows it.
- **The provider is shown, not drawn.** The spec frame has two examples: a region at `top-end` with three toasts, newest first, one of them loading, and the ghost "Clear all" Button below them; and a toast on a phone, an instance set to fill a 375 px frame less the `space/4` gutter. The other placements and the fan are recipes.
- **The Feedback page's row was re-laid** to 400 px gaps (it had 200) when the Toast Section was added.

## Differences from the code

See `deviations` in the map: one toast drawn open with the provider's region as examples, the pre-composed icon, spinner, action and dismiss button, the recoloured action, `isLoading` beside `icon`, the `on-brand` Spinner on solid neutral, the dismiss button's margin, the solid edge, the unbound icon box, the fixed width, the action's spacing, and the count, focus ring, dark shadow and right-to-left as recipes or deferred.

## Not drawn

Sizes `xs` and `xl`, the secondary and tertiary action, the dismiss button's hover and focus, the toast's focus ring, the repeat count, `icon` and `isLoading` both off, the placements other than `top-end`, the fanned stack, the dark theme and right-to-left. Each has a recipe in the spec frame's "In code, not drawn" table, and the map's `undrawn` values carry the ones that are values of a property.

## Review

2026-12-05: reviewed after the build. One finding, fixed: the zero paddings and gaps of the frames cloned from Alert were unbound, and all 810 are now bound to `space/0`. Checked: every fill, stroke, padding and gap bound and every text on a text style, the dismiss glyph at `xs` for `sm` and `sm` for `md` and `lg` in all 45 variants, the icon, action and dismiss icon exposed in every variant, the defaults (`subtle`, `info`, `md`) with the default variant top-left, an instance narrowed to its 280 px minimum and widened to 700 px with nothing overflowing, `loading` with `icon` off showing the Spinner, the Section's fill, bounds and the 400 px gaps on the page, and the spec frame (the master's instance at `tier=organism`, every text property filled, the two examples as instances, Tokens used read from the set's own bindings, 13 of 20 props not modelled, matching the map). Contrast was not measured again: the colours are Alert's pairs, checked in the four themes there.

Code Connect reads back as `Toast` at its source path (`packages/components/src/organisms/Toast/Toast.tsx`) on all 45 variants, and the nested instances as `Icon` and `Button`. Approved by the maintainer 2026-12-05.

2026-12-26 (approved by the maintainer, not a reopened review): the property `loading` is now `isLoading`, as in the code ([ADR-0293](../../adr/0293-a-boolean-that-is-not-html-says-is-or-has-so-loading-becomes-isloading-and-a-list-that-failed-is-hasloaderror-over-keeping-both-names.md)). Nothing drawn changed, and the instances in the file kept their values.
