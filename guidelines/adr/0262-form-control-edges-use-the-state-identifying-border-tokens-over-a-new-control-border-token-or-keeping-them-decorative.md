# 0262 — Form control edges use the state-identifying border tokens, over a new control-border token or keeping them decorative

**Status:** Accepted · **Date:** 2026-12-12

## Context
The edge of a boxed field is how it is found, and WCAG 1.4.11 asks 3:1 of it. The fields drew `border.default` at rest (about 1.35:1 in the light themes) and `border.neutral` on hover (2.32:1); `ToggleGroup` rested on `border.neutral`.

## Decision
A form control's edge is `border.neutral-strong` at rest and `border.strong` on hover, the pair `Checkbox` and `Radio` already use. It applies to `Input`, `Textarea`, `Select`, `TagsInput`, `PinInput`, `TimePicker`, `DatePicker`, `ColorPicker` (field, chip and swatches), the controls built on them, and the outlined and solid `ToggleGroup` items. `border.default` and `border.neutral` stay for lines that do not identify a control: cards, tables, dividers, popups and navigation.

## Alternatives considered
- **A new `border.control` token that only just clears 3:1.** A lighter look, but no gray step sits close to 3:1, so it needs a new primitive step as well.
- **Keep the edges and record an exception.** Fails a strict reading of 1.4.11.

## Consequences
Forms look heavier. A new control's edge uses `border.neutral-strong`. Error, focus and disabled states are unchanged.

## Related
`03-token-system-spec.md` (border tokens).
