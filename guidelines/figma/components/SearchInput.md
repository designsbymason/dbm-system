# SearchInput in Figma

**What is drawn.** 72 variants on the Inputs page: three sizes (`md`, `sm`, `lg`), six states (`default`, `hover`, `focus`, `error`, `error-focus`, `disabled`), empty or filled, and loading or not. Each field is 280 px wide and resizes (a minimum of 224 px): an exposed Input with its leading icon on, which is a magnifier, or a Spinner when `isLoading` is on. The placeholder, value, trailing icon and clear button are edited on the exposed Input. The eleventh molecule built from instances of atoms, and the first whose only part is one other component.

## Decisions

- **It is a component, not a recipe.** The fixed magnifier, the spinner swap and the sizes that follow the field are the component's own behaviour, which an Input with a prefix would leave to the designer (and TableToolbar reuses it). [ADR-0250](../../adr/0250-five-molecules-are-not-drawn-and-are-recipes-built-from-drawn-parts-or-a-plain-frame-over-drawing-them-as-components.md) lists the molecules that are only a frame.
- **The Input is an exposed instance,** as in FormField ([01-plan.md](../01-plan.md) §6 item 14): a Figma text property cannot reach text inside a nested instance, so the placeholder, value, `suffix` and `clearable` are set on the exposed Input, and the map records them as an `exposed` property with the code props they set.
- **`isLoading` is a variant property,** not a boolean: it swaps the Input's leading icon for a Spinner in place (tone `default`, at the field's icon size), which a boolean that shows or hides a layer cannot do. It combines with every state, so the matrix is 3 sizes by 6 states by `filled` by `isLoading`; an empty loading field is drawn because the code allows it.
- **The magnifier is the Input's own prefix** (Icon MagnifyingGlass, tone `secondary`, at the library's default weight), which the Input draws when its `prefix` is on; the variants only turn it on, and swap it for the Spinner when loading.
- **`filled` is a variant** with no code prop of its own, as on Input: it changes the text colour.
- **The sizes are `sm`, `md` and `lg`;** `xs` and `xl` are recipes (see Input), with the Spinner at `xs` or a 32 px ring at `xl`.
- **The field is resizable:** 280 px by default, a minimum of 224 px bound to `field-group/field-min-width`, and the Input fills the width. The `default` variants change to `hover` while hovering, as every set with a `state` property does.

## Differences from the code

See `deviations` in the map: the pre-composed Input, `isLoading` as a variant, `filled`, the prefix and count the exposed Input offers but the code does not, the default width, and what is not drawn.

## Not drawn

`xs` and `xl`, a field that is both in error and disabled, hover on `error` or `disabled` (no style in the CSS) and `readOnly` (no style). Each drawn-able one has a recipe in the spec frame's "In code, not drawn" section.

## Review

2026-11-28: reviewed, with no findings. Checked on all 72 variants: the wrapper (a minimum width of 224 px bound to `field-group/field-min-width`, no fill or stroke, 280 px wide, the height of the Input at each size), the one exposed Input named `Input` and set to the variant's size, state and filled with `prefix` on and `suffix`, `clearable` and `showCount` off, the leading icon against `isLoading` (the magnifier at weight bold and tone secondary, or the Spinner at tone default, at 16, 20 and 24 px), 72 unique names with the default as the top-left cell and no overlaps, the properties and defaults against the map, the 12 hover interactions (120 ms smart animate to the hover sibling), the set's description and documentation link, the Section fill bound to `bg/canvas`, the matrix labels, the spec frame (texts, matrix, links, Tokens used, the not-modelled line of 20 of 28 props), the Components row and count, a resized instance holding at 224 and 900 px, and every text and icon against `bg/surface` in the four Semantic modes (none under contrast). Code Connect reads back as `SearchInput` at its source path, with the nested Input mapped (read on the default variant). Approved by the maintainer 2026-11-28. Not checked: a pixel comparison with Storybook, Code Connect on the other 71 variants, and the exposed Input's `prefix` and `showCount`, which a designer can still toggle.
