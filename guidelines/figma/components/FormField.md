# FormField in Figma

**What is drawn.** 9 variants on the Inputs page: three sizes (`md`, `sm`, `lg`) and three states (`default`, `error`, `disabled`). Each field is 320 px wide and resizes (a minimum of 224 px): a FieldLabel, a control in a slot (an Input by default) and a FieldHelperText, or a FieldError in its place when the state is `error`. A boolean shows the helper text; the label, the helper text and the error message are edited on the exposed instances. The ninth molecule built from instances of atoms, and the first whose control is a slot.

## Decisions

- **It is a component, not a recipe.** What FormField does is set the label, the control and the message together from `error` and `disabled`, which a loose frame would leave to the designer ([ADR-0250](../../adr/0250-five-molecules-are-not-drawn-and-are-recipes-built-from-drawn-parts-or-a-plain-frame-over-drawing-them-as-components.md) lists the molecules that are only a frame).
- **The label, helper text and error are exposed instances,** as in ButtonGroup ([01-plan.md](../01-plan.md) §6 item 14): a Figma text property cannot reach text inside a nested instance, so a designer edits them on the exposed FieldLabel, FieldHelperText and FieldError, and `required` is the FieldLabel's own property. The map records them as an `exposed` property, a new kind added to the map checker for this.
- **The control is a slot (the render prop).** It holds an Input at the variant's size and state, preferred components Input, Textarea, Checkbox, Radio and Switch. A control swapped in does not take the state from the field, so a designer sets its state by hand, which the spec frame shows with a Textarea.
- **`state` carries `error` and `disabled`** as one axis, as in the controls themselves. An error replaces the helper text, as in the code, so the `error` variant has a FieldError and no helper text, and the helper boolean applies to the other two. A field that is both is a recipe, shown applied in the spec frame.
- **The control's own states are not drawn on the field.** `hover`, `focus` and `error-focus` come from CSS on the control, not from a prop of the field, and drawing them would multiply the 9 variants by the control's states with no change to the label or the message. A designer sets the Input in the slot to that state; a recipe in the spec frame says so.
- **The Input is set to the field's size.** The code sizes only the label outside a FieldGroup, but a mismatched label and control look wrong, so each variant matches them.
- **The field is resizable:** 320 px by default, a minimum of 224 px bound to `field-group/field-min-width`, and every part fills the width.
- **The sizes are `sm`, `md` and `lg`;** `xs` and `xl` are recipes (see FieldLabel).

## Differences from the code

See `deviations` in the map: the pre-composed parts, the slot with an Input, the matched sizes, the error replacing the helper text, and the default width.

## Not drawn

`xs` and `xl`, a field that is both in error and disabled, a control other than an Input in the slot, and the control's `hover`, `focus` and `error-focus`. Each has a recipe in the spec frame's "In code, not drawn" section.

## Review

2026-11-28: reviewed, with no findings. Checked on all 9 variants: the label size and state, the Input size and state and the message (a FieldError on `error`, a FieldHelperText otherwise) against the variant name, the gap bound to `space/2` and the minimum width bound to `field-group/field-min-width`, 320 px wide with every part filling it, 9 unique names with the default as the top-left cell with no overlaps, the 18 exposed instances, the helper boolean bound on the non-error variants, the slot's five preferred components, a resized instance holding at 224 px and filling at 900 px, the matrix labels, the spec frame's texts (tier set to molecule, no Input spec content left), links, Tokens used, the not-modelled line (6 of 14), the description and documentation link, and the Section fill. Code Connect reads back as `FormField` at its source path, with the nested FieldLabel, FieldHelperText, FieldError and Input mapped. Approved by the maintainer 2026-11-28. Not checked: the dark and Emerald themes, a pixel comparison with Storybook, and a control other than an Input in the slot.
