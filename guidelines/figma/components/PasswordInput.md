# PasswordInput in Figma

**What is drawn.** 72 variants on the Inputs page: three sizes (`md`, `sm`, `lg`), six states (`default`, `hover`, `focus`, `error`, `error-focus`, `disabled`), empty or filled, and hidden or visible. Each field is 280 px wide and resizes (a minimum of 224 px): an exposed Input with its trailing icon on, which is an eye while the text is hidden and an eye with a slash while it shows. A filled hidden field draws its text as bullets. The placeholder, value, leading icon, clear button and count are edited on the exposed Input. The twelfth molecule built from instances of atoms, and the second, after SearchInput, whose only part is one other component.

## Decisions

- **It is a component, not a recipe.** The trailing toggle icon and the masked text are the component's own behaviour, which an Input with an eye suffix would leave to the designer, and NumberInput will follow the same pattern. [ADR-0250](../../adr/0250-five-molecules-are-not-drawn-and-are-recipes-built-from-drawn-parts-or-a-plain-frame-over-drawing-them-as-components.md) lists the molecules that are only a frame.
- **The Input is an exposed instance,** as in SearchInput ([01-plan.md](../01-plan.md) §6 item 14), so the placeholder, value, `prefix`, `clearable` and `showCount` are set on it, and the map records them as an `exposed` property.
- **`visible` is a variant property with no code prop,** because the code keeps whether the text shows as internal state. It is a variant, not a boolean, because it swaps the Input's trailing icon in place (Eye or EyeSlash at weight bold and tone `default`, which is `icon.default` as in the code) and the masked text. It combines with every state and with empty or filled.
- **A masked value is bullets.** A filled hidden variant sets the exposed Input's `value` to eight bullets; a visible one keeps `Value`. A designer who edits the value on a masked variant types their own bullets.
- **The trailing slot is the toggle's,** so the exposed Input's suffix stays on; the Input's own caret there is swapped for the eye, as SearchInput swaps the leading magnifier.
- **No click interaction on the eye:** a click on the variant would flip `visible` anywhere on the field. The `default` variants change to `hover` while hovering, as every set with a `state` property does.
- **The sizes are `sm`, `md` and `lg`;** `xs` and `xl` are recipes (see Input).

## Differences from the code

See `deviations` in the map: the pre-composed Input, `visible` with no code prop, the bullets, `filled`, the toggle's hover fill, hit area and focus ring, the default width, and what is not drawn.

## Not drawn

`xs` and `xl`, a field that is both in error and disabled, the toggle's hover fill and focus ring, hover on `error` or `disabled` (no style in the CSS) and `readOnly` (no style). Each drawable one has a recipe in the spec frame's "In code, not drawn" section.

## Review

2026-11-28: reviewed, with no findings. Checked on all 72 variants: the wrapper (a minimum width of 224 px bound to `field-group/field-min-width`, no fill or stroke, 280 px wide, the height of the Input at each size), the one exposed Input named `Input` and set to the variant's size, state and filled with `suffix` on and `prefix`, `clearable` and `showCount` off, the trailing icon against `visible` (Eye or EyeSlash at weight bold and tone default, at 16, 20 and 24 px), the text against filled and visible (placeholder, bullets or `Value`), 72 unique names with the default as the top-left cell and no overlaps, the properties and defaults against the map, the 12 hover interactions (120 ms smart animate to the hover sibling), the set's description and documentation link, the Section fill bound to `bg/canvas`, the matrix labels, the spec frame (texts, matrix, links, Tokens used, the not-modelled line of 18 of 26 props), the Components row and count, a resized instance holding at 224 and 900 px, and every text and icon against `bg/surface` in the four Semantic modes (none under contrast). Code Connect reads back as `PasswordInput` at its source path, with the nested Input mapped (read on the default variant). Approved by the maintainer 2026-11-28. Not checked: a pixel comparison with Storybook, Code Connect on the other 71 variants, and the exposed Input's `suffix`, which a designer can still toggle off.
