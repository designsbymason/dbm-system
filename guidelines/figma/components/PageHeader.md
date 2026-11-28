# PageHeader in Figma

**What is drawn.** 6 variants on the Layout page: three sizes (`md`, `sm`, `lg`) with and without the line under the header (`bordered`). Each header is 960 px wide: a Breadcrumb trail, a title, a description and a meta row (a Badge and a text) at the start, and a secondary and a primary Button at the end. Booleans show the breadcrumbs, the title, the description, the meta and the actions; `title`, `description` and `meta` are text properties; the trail, the Badge and the two Buttons are exposed on the instance. The eighth molecule built from instances of atoms, and the first to use a molecule (Breadcrumb) inside it.

## Decisions

- **The variants are pre-composed and the nested instances exposed,** as in Alert and EmptyState ([01-plan.md](../01-plan.md) §6 item 14): the Breadcrumb, the Badge and the two Buttons are set on each variant and exposed, so a designer edits the trail, a label or a glyph on an instance.
- **Three new text styles for the title.** The Heading atom draws Lora, bold, at the tight line height, which no existing style matches (`Heading/*` is Nunito and `Display/*` is Lora medium), so `Components/PageHeaderTitle/xl`, `2xl` and `3xl` were added to `scripts/figma-sync.mjs` and sent (93 text styles). The description reuses `Body/sm`, `base` and `md`, which equal its values.
- **`bordered` is a variant property.** The code draws no border and no padding unless it is set, so the root has none, and `bordered` adds `space/4` of bottom padding and a bottom-only inside stroke of `border-width/1` in `border/default`, counted in the layout. That makes the bordered variant taller, as in the code.
- **The space round the trail and the facts is a padding on their frames** (`space/2` below the trail and above the meta), on top of the text gap, as the code adds a margin there.
- **The header wraps (the maintainer's change, 2026-11-28).** The root is a wrapping horizontal auto layout, 960 px wide by default, and the text column has a minimum width of 375 px, so resizing an instance narrower puts the actions under the text, as the code does, with no recipe or detaching. The maintainer's rule from this change: components are built as responsive as Figma allows (minimum and maximum widths, fill and wrapping) to leave the end user as little work as possible. The 375 px minimum is an unbound number, where the code's basis is two `space/32` steps (256 px).
- **The breadcrumb's page text is `Invoices`** on every variant, so the trail agrees with the title; its other links keep the Breadcrumb set's placeholder text.
- **The sizes are `sm`, `md` and `lg`,** all the values the code allows, so nothing is undrawn.

## Differences from the code

See `deviations` in the map: the pre-composed parts, the default width and the wrapping with its minimum, `bordered` as a variant, the title style, the example meta row, and `as`.

## Not drawn

Another trail, and other counts of buttons or facts. The actions under the text come from resizing the instance. Each has a recipe in the spec frame's "In code, not drawn" section.

## Review

2026-11-28: reviewed, with no findings, after the maintainer made the header wrap. Checked on all 6 variants: the title and description styles against the size, every padding, gap and stroke weight bound to a variable, every text on a style with a bound fill, the bordered variants' bottom-only stroke counted in the layout and the others without one, 6 unique names with the default as the top-left cell with no overlaps, the booleans and the three text properties bound, the exposed Breadcrumb, Badge and Buttons, the spec frame's texts (no EmptyState or Stat content left), links, Tokens used and not-modelled line (5 of 8), the description and documentation link, and the Section fill. Code Connect reads back as `PageHeader` at its source path, with the nested Breadcrumb, Badge and Buttons mapped. Approved by the maintainer 2026-11-28. Not checked: the dark and Emerald themes, a pixel comparison with Storybook, the Lora Bold title against the browser, and the gaps the maintainer set unevenly between variants when making it wrap (flagged, left as set).
