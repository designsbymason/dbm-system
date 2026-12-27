# Stepper in Figma

**What is drawn.** Two sets on the Navigation page: `Stepper` and its step, `Stepper.Step`. The first organism of batch D. Size `md` and tone `brand` only.

`Stepper` has 30 variants:
- the steps (`compact=never`) at two looks (`variant`: `filled`, `outlined`), three layouts (`orientation=horizontal` with the text beside the indicator, `labelPlacement=bottom` with it under, `orientation=vertical`) and three step counts (`steps`: 4, 3, 5): 18;
- the compact summary (`compact=always`) at the same two looks, horizontal and vertical, and the three step counts: 12.

Each variant holds its steps already set (the first complete, the second current, the rest upcoming) and the last one's connector off. The steps are exposed on the set, so a step's status, text and booleans are set on the instance. A `buttons` boolean shows Back and Next in the compact summary.

`Stepper.Step` has 168 variants: seven statuses (`current`, `upcoming`, `complete`, `started`, `error`, `warning`, `skipped`) at two looks and three layouts at the default state (42), and `hover`, `focus` and `disabled` at every one of those (126). The title, description and number are text properties; `connector`, `optional`, `showDescription`, `icon`, `busy` and `labels` are booleans; the glyph of the icon is set on its exposed `Icon`.

## Decisions

All were the plan's recommendations or the maintainer's choices, 2026-12-06.

- **Size `md` and tone `brand` only.** The maintainer cut the plan's three sizes and two tones: 495 variants became 93 with the states cut, and the states were then drawn in full (198), so every look, status and layout has its own hover, focus and disabled. `size` and `tone` are `fixed` in the map with recipes for `xs`, `sm`, `lg`, `xl`, `neutral`, `info` and `highlight`.
- **Pre-composed, with the steps exposed.** The code takes steps as children, but they are a handful (three to five) and the Stepper hands each its look, so it is drawn like Tabs, not as an open container ([01-plan.md](../01-plan.md) section 6 item 14, [ADR-0255](../../adr/0255-a-pre-composed-component-with-dozens-of-nested-instances-exposes-none-and-says-to-select-them-over-exposing-every-child.md)).
- **`steps` is a variant (4, 3, 5), not booleans,** so the last step's connector is right at every count; it is named for what it shows, since the code has no such prop. Six or more steps is a recipe.
- **`Stepper.Step` is a public part** that carries its own line to the next step, so the line's fill follows the step's status (filled once the step is complete, dashed once it is skipped).
- **The busy and icon states are discs laid over the indicator,** shown by booleans, because a boolean cannot hide the number or mark beneath. A disc takes the indicator's fill (`bg/preview` on the outlined look).
- **The compact summary is drawn as variants** (`compact=always`) because it is a shape change at a breakpoint ([02-component-rules.md](../02-component-rules.md) section 4); `compact=auto` is a recipe with one instance per breakpoint frame. Its text is a plain layer per variant.
- **Back and Next are tertiary IconButtons at `sm`, rebound to `icon-button/size/xs`** (30 px), the `xs` size the code uses.
- **Vertical layouts fill their height** (maintainer, 2026-12-06): in the vertical steps, each `Step n` fills the Stepper's height with a minimum of 56 px (40 for the last), and inside a `Stepper.Step` the box, rail, text column and the space under the text fill, so the line stretches; in the vertical compact summary the segments column and each segment fill, with a 16 px minimum per segment.
- **Interactions:** the 42 default `Stepper.Step` variants change to `hover` while hovered.

## Differences from the code

See `deviations` in the map:
- the step is a public part with its own line, and `steps` is named for what it shows;
- the busy and icon discs;
- the dash patterns of the started ring and the skipped line;
- no tabular figures;
- the compact summary's text as a plain layer;
- the compact buttons as rebound `sm` IconButtons;
- a vertical step's space under its text goes with its connector boolean.

## Not drawn

The following are not drawn:
- sizes `xs`, `sm`, `lg` and `xl`, and tones `neutral`, `info` and `highlight`;
- `rounded` off, `colorful`, a dashed connector, `compact=auto` and `labelAlignment=center`;
- a breakpoint map for `orientation`;
- `interactive` (a step's `state` shows its hover, focus and disabled looks) and `showLabels` as one property (it is each step's `labels` boolean);
- every behaviour prop: `value`, `defaultValue`, `onValueChange`, `controllerRef`, `announce`, `formatNumber`, `labels`, and on a step `value`, `textValue`, `asChild` and `onClick`.

Each has a recipe in the spec frame.

## Review

Drawn and reviewed 2026-12-06; approved by the maintainer 2026-12-06. The review's two findings are fixed: every zero spacing on the step's connector, track and gap is bound to `space/0`, and each `Stepper` variant has a minimum width (4, 3 or 5 steps at 56 px each when horizontal, 160 px vertical, 200 px compact). The disabled step title is under 4.5:1 in all four modes, which is exempt for a disabled control. The last vertical step hugs its content so nothing follows it.

**Code Connect.** `Stepper` and `Stepper.Step` are mapped to `packages/components/src/organisms/Stepper/Stepper.tsx` (names `Stepper` and `Stepper.Step`), read back with `get_code_connect_map`: 30 and 168 variants. 23 of 43 props in code (on Stepper and Stepper.Step) are not modelled.
