# Input in Figma

**What is drawn.** 36 variants: three sizes (`sm`, `md`, `lg`), six states (default, hover, focus, error, error-focus, disabled), empty or filled. Optional prefix and suffix icons, a clear button and a character count, and text properties for the placeholder, the value and the count.

## Decisions

- **Coverage: the defaults.** Sizes `sm`, `md` and `lg`, every state at every size, 36 variants. `xs` and `xl` are listed as undrawn in the map, with the text style, padding, height and icon size to apply ([ADR-0242](../../adr/0242-a-component-set-draws-a-core-of-values-with-every-state-at-every-drawn-size-and-documents-the-rest-over-drawing-every-combination-of-every-value.md)).

- **The text is `Control/Regular/*`** (regular weight at the tight line height, the general role [ADR-0257](../../adr/0257-control-text-is-a-general-role-in-four-groups-in-figma-over-a-text-style-per-control.md); it was `Components/Field/*` until 2026-12-05). `Control/Strong/*` is semibold and `Body/Regular/*` has a 150% line height, which would make a field taller than a Button ([plan §5](../01-plan.md)).
- **Same height as a Button at every size.** The code's `padding-block` is Button's minus the border, a `calc()`, so Figma draws the vertical padding as the number (7, 11, 11, 15, 15), unbound.
- **A fixed height per size.** The code's clear button has a padded hit area that a negative margin hides; Figma cannot do that, so the wrapper has the Button height and the clear icon is centred.
- **`filled` is a variant** because the text colour changes (`text/tertiary` when empty, `text/primary` when filled). It has no code prop of its own.
- **Two text properties, `placeholder` and `value`,** because one text property would force the same text onto empty and filled variants.
- **The focus ring is a layer** drawn on the field's own edge (2 px inside), as the code does, so the box does not change size. The error ring is danger-coloured.
- **The state `error-focus`** exists because the ring stays danger-coloured while the field is invalid.
- **The trailing slot takes the width of what is swapped into it** (set 2026-12-12 on all 36 variants, for NumberInput's side-by-side stepper). The placeholder icon and every existing drawing kept their sizes; an icon swapped in from now on keeps its own size rather than the slot's.
- **Prefix and suffix are booleans with a nested icon** (tone `secondary`), swapped in place; a text affix is typed over the icon. A slot would carry the per-variant property trap.

## Differences from the code

See `deviations` in the map: `filled`, the fixed 280 px width and height, the clear button drawn as its icon only, and the states not drawn.

## Not drawn

Hover on `error` or `disabled` (no style in the CSS), `disabled` with `error`, `readOnly` (no style; a read-only field has no clear button, so a designer turns `clearable` off), and the clear button's own hover.

## Review

2026-11-22 (second, after the coverage rule and the trims to 36 variants): re-reviewed with no findings. Checked: all 36 combinations, defaults, binding (only the derived vertical padding unbound), heights equal to Button's at each size, spacing, text styles, edges, rings and opacity per state, icon tones, the spec frame and its In code, not drawn section against the map, links and the Components row.

2026-11-22: reviewed; a link text that still said Button and two notes (width, clear button) were fixed. The edge colours are a known accessibility shortfall (`border.default` at rest, about 1.35:1; `border.neutral` on hover, 2.3:1), tracked in [open-items](../../open-items.md). Approved by the maintainer 2026-11-23.

2026-11-28 (the maintainer's direction, not a reopened review): made resizable under the rule in [02-component-rules.md](../02-component-rules.md): a minimum width of 224 px on every variant, bound to the existing `field-group/field-min-width` variable. The map's width deviation and the spec frame's anatomy are updated; node ids and Code Connect are unchanged.

2026-11-28 (the maintainer's direction, not a reopened review): prototype interactions: the `default` variants change to `hover` while hovering. Read back; not played, since the API cannot run a prototype.

2026-12-05 (the maintainer's change, not a reopened review): `Components/Field` renamed `Control/Regular` ([ADR-0257](../../adr/0257-control-text-is-a-general-role-in-four-groups-in-figma-over-a-text-style-per-control.md)), with the same values, so nothing looks different; every layer was repointed, and the spec frame and recipes name the new styles. Node ids and Code Connect are unchanged.

2026-12-12: The field edges are `border.neutral-strong` at rest and `border.strong` on hover, which closes the edge-colour shortfall noted above (ADR-0262).
