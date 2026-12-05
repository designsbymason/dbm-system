# Stat in Figma

**What is drawn.** 108 variants on the Data Display page: three variants (`ghost`, `outlined`, `filled`), six tones (`neutral`, `brand`, `info`, `success`, `warning`, `danger`), three sizes (`sm`, `md`, `lg`) and two orientations (`vertical`, `horizontal`). Each stat is an icon, a label, a value with a trend, and a description: 280 px wide (340 px at `lg`). Booleans show the icon, the label, the trend and the description; `label`, `value`, `change` and `description` are text properties; the icon and the trend arrow are exposed on the instance. The sixth molecule built from instances of atoms, and the first with its own type: three families of text styles.

## Decisions

- **The variants are pre-composed and the icons exposed,** as in ButtonGroup ([01-plan.md](../01-plan.md) §6 item 14): the badge glyph and the trend arrow are Icon instances set on each variant with the tone of that variant, and exposed so a designer swaps the glyph in place.
- **Eight new text styles.** Nothing existing matches the stat's type, so `Components/Stat/Value/2xl` to `6xl` (Nunito bold at the tight line height), `Components/Stat/Label/sm`, `base` and `md` (medium, upper case, at the normal line height) were added to `scripts/figma-sync.mjs` and sent, and the trend number uses `Body/Medium/xs`, `sm`, `base` and `md` (medium, normal; the shared role [ADR-0256](../../adr/0256-medium-semibold-and-underlined-body-text-are-shared-body-roles-in-figma-over-a-text-style-per-component.md), its own `Components/Stat/Trend` styles until 2026-12-05). The description reuses `Body/Regular/sm` and `Body/Regular/base`, which equal its values. `2xl`, `6xl`, `sm` (label), `xs` and `md` (trend) are there for the `xs` and `xl` recipes.
- **The edge keeps every variant the same size.** The code gives every variant a 1 px border, transparent on `ghost` and `filled`. The stat is a frame with 1 px of padding (bound to `border-width/1`) round a content frame that has the padding of the size; the `outlined` stroke is inside that 1 px and does not count in the layout. No derived number is needed ([01-plan.md](../01-plan.md) §6 item 12).
- **The trend is drawn in the positive look only.** `Stat.Trend` takes a signed value and picks the arrow and colours from it (up and green, down and red, flat and grey, and `goodDirection` flips which direction is good), so a negative or flat trend is a recipe, shown applied in the spec frame.
- **The badge is a round frame with a glyph in it.** Light (`bg/<tone>-subtle`, the tone's icon) on `ghost` and `outlined`, solid (`bg/<tone>`, the `on-` icon tone) on `filled`, as the code does it. In the horizontal orientation there is no badge: a plain glyph sized to the label's font-size variable sits before the label, as the code's `1em` does.
- **The value row aligns on the baseline.** A horizontal auto layout with its children aligned to the text baseline holds the value and the trend; the trend centres its arrow and number inside itself.
- **`lg` is 340 px wide by default.** At 280 px the 5xl value and its trend overflow the card; the code overflows too when its container is that narrow, so the minimum width of each size is the narrowest that keeps them inside.
- **The glyph is the `Users` icon,** the code's own example, as a placeholder to swap in place.
- **The sizes are `sm`, `md` and `lg`;** `xs` and `xl` are recipes.

## Differences from the code

See `deviations` in the map: the pre-composed parts, the trend's one look, the padded edge, the fixed width, the placeholder glyph, the horizontal glyph sized to a variable, the upper case in the style, the baseline row, and `announce`, `role` and `fitValue`.

## Not drawn

`xs` and `xl`, a negative or flat trend, `fitValue`, and other counts or orders of parts. Each has a recipe in the spec frame's "In code, not drawn" section.

## Review

2026-11-28: reviewed, with no findings. Checked on all 108 variants: every fill, stroke, badge fill, icon tone, label and value colour against the code's variant and tone rules (no mismatch), every padding, gap, radius, badge size and icon size bound to a variable, every text on a style with a bound fill, 108 unique names with the default as the top-left cell, all 216 nested icons exposed, 432 booleans and 432 text properties bound, the sizes (280 wide, 340 at `lg`), the matrix labels, the spec frame's texts, links and Tokens used, the not-modelled line (10 of 15), no matrix instance pointing at a removed variant, the description and documentation link, the Section fill and the Section positions on the page. The negative-trend recipe was read back after it was applied. Code Connect reads back as `Stat` at its source path. Approved by the maintainer 2026-11-28. Not checked: the dark and Emerald themes, a pixel comparison with Storybook, and the recipes.

2026-11-28 (the maintainer's direction, not a reopened review): made resizable under the rule in [02-component-rules.md](../02-component-rules.md): a minimum width on every variant that keeps the value and its trend inside (224, 256 and 304 px at `sm`, `md` and `lg`). The map's width deviation and the spec frame's anatomy are updated; node ids and Code Connect are unchanged.

2026-12-05 (the maintainer's change, not a reopened review): `Components/Stat/Trend` merged into the shared `Body/Medium` text styles ([ADR-0256](../../adr/0256-medium-semibold-and-underlined-body-text-are-shared-body-roles-in-figma-over-a-text-style-per-component.md)), with the same values, so nothing looks different; every layer was repointed, and the spec frame and recipes name the new styles. Node ids and Code Connect are unchanged.
