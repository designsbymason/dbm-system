# FieldGroup in Figma

**What is drawn.** 54 variants on the Inputs page: three looks (`ghost`, `outlined`, `filled`), three sizes (`md`, `sm`, `lg`), three states (`default`, `error`, `disabled`) and two orientations (`vertical`, `horizontal`). Each group is 480 px wide stacked and 720 px side by side, and resizes from 224 px: a legend with an optional required marker, a description, three FormFields in a slot and a group error. Booleans show the legend, the required marker and the description; `legend` is a text property; the description and the error message are edited on the exposed FieldHelperText and FieldError. The tenth molecule built from instances of atoms, and the first built from another molecule.

## Decisions

- **It is a component, not a recipe.** The three looks, the error edge and accent, and the way the group's size and disabled reach every field are the group's own behaviour, which a loose frame would leave to the designer.
- **The fields are a slot of FormFields,** pre-set to the variant's size and state, as the code hands them down. A field a designer adds takes its size and state by hand, which the spec frame says. The slot's preferred component is FormField.
- **The edge keeps every boxed variant the same size.** The boxed looks are a frame with 1 px of padding (bound to `border-width/1`) round a content frame with `space/6` of padding; the outlined edge is an inside stroke that does not count in the layout, and an error recolours it to `border/danger` ([01-plan.md](../01-plan.md) §6 item 12).
- **The plain group's error is an accent in the gutter.** The code draws a 4 px bar beside the group so an appearing error does not move the fields; it is an absolute layer 20 px outside the frame, with its width and stroke bound to `border-width/4`.
- **Side by side, the fields wrap.** The slot is a wrapping row and each field grows from a 224 px minimum, so a narrower group puts the next field on its own line, as the code does; the matrix shows a group resized to 480 px.
- **The legend is `Body/Strong/base`, `md` and `lg`** (semibold at the normal line height, the shared role [ADR-0256](../../adr/0256-medium-semibold-and-underlined-body-text-are-shared-body-roles-in-figma-over-a-text-style-per-component.md); its own `Components/FieldGroupLegend` styles until 2026-12-05), because `Label` has the snug line height ([01-plan.md](../01-plan.md) §5). The sizes follow the code: `sm` draws the legend at base, `md` at md and `lg` at lg.
- **The description is absent in the error state,** as in the code; the group error below the fields replaces it.
- **The sizes are `sm`, `md` and `lg`;** `xs` and `xl` are recipes.

## Differences from the code

See `deviations` in the map: the pre-composed parts and the fields set by each variant, the default widths, the padded edge, the gutter accent, the legend styles, and the recipes.

## Not drawn

`xs` and `xl`, `columns`, `gap` and `columnGap`, `legendSize`, and a group that is both in error and disabled. Each has a recipe in the spec frame's "In code, not drawn" section.

## Review

2026-11-28: reviewed, with no findings. Checked on all 54 variants: the legend style and fill against the size and state, the edge (outlined `border/default`, boxed error `border/danger`, none on ghost) and the fill (filled `bg/neutral-subtle`) against the variant, the width (480 or 720 px) and the minimum width bound to `field-group/field-min-width`, the three FormFields at the group size and state, the wrap on the side-by-side slot, the description present only outside the error state and the FieldError only in it, the ghost error accent on exactly the ghost error variants, every text on a style with a bound fill, 54 unique names with the default as the top-left cell with no overlaps, the booleans, the legend text and the slot's preferred FormField, a side-by-side group resized to 300 px (wrapping, 319 px tall) and to 1000 px, the matrix labels, the spec frame's texts, links, Tokens used and not-modelled line (11 of 21), the description and documentation link, and the Section fill. The last field of the large group was clipped in the spec matrix until slot clipping was turned off in the FieldGroup and FormField sets. Code Connect reads back as `FieldGroup` at its source path on five sampled variants (the lookup of the whole set times out), with the nested FormField, FieldLabel, FieldHelperText, FieldError and Input mapped. Approved by the maintainer 2026-11-28. Not checked: the dark and Emerald themes, a pixel comparison with Storybook, the other 49 variants' Code Connect mapping, and a field added to the slot by hand.

2026-12-05 (the maintainer's change, not a reopened review): `Components/FieldGroupLegend` merged into the shared `Body/Strong` text styles ([ADR-0256](../../adr/0256-medium-semibold-and-underlined-body-text-are-shared-body-roles-in-figma-over-a-text-style-per-component.md)), with the same values, so nothing looks different; every layer was repointed, and the spec frame and recipes name the new styles. Node ids and Code Connect are unchanged.
