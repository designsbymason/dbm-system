# Breadcrumb in Figma

**What is drawn.** 36 variants on the Navigation page, a new page: three layouts (`trail`, `collapsed` and `compact`), three sizes (`sm`, `md`, `lg`), the `info` tone, `underline` off or on, and a `chevron` or `slash` separator. A trail is five levels (Home, Library, Components, Navigation and the page); the collapsed layout is Home, a "…" button, Navigation and the page; the compact layout is a back arrow and the parent link. The four links are exposed Link instances and the page is a text property `page`. The fourth molecule built from instances of atoms, after ButtonGroup, AvatarGroup and List, and the first to need a new category page.

## Decisions

- **The variants are pre-composed and the links exposed,** as in ButtonGroup ([01-plan.md](../01-plan.md) §6 item 14): a Figma property on the trail cannot set a nested Link's size or colour, so each variant holds its Link instances set to its size, tone and underline, and each is exposed on the instance, where its label and state show. The current page is a text layer directly in the component, so it is a text property.
- **`layout` is one property for three structures,** as Card's `layout` is: the trail, the collapsed trail (`maxItems`) and the compact trail (`compact`). The code has no such prop. `compact` auto is the trail on a wide viewport and the compact layout on a narrow one, so it is a recipe, not a value.
- **`underline=false` is a text style override.** The Link set draws only the underlined look, as a text style (`Body/Link/*`). A trail whose links are underlined on hover only draws each nested Link's label in the `Body/Regular/*` style of its size, which has no underline; the Link set itself is unchanged. This was proved on four prototypes before the set was built.
- **Only the `info` tone is drawn (the maintainer's change, 2026-11-27).** The set first drew `info`, `brand` and `neutral` (108 variants). `info` is the Link set's own `text/link`, so it needs no override; `brand` and `neutral` were each a text fill on the nested Link labels (`text/brand`, `text/secondary`), so they are now recipes in the map and the spec frame, which shows each applied, and `tone` keeps one value, as Button's and IconButton's do. The set has 36 variants.
- **The slash is a text character in `text/secondary`.** The code draws the separator in `icon/default`, which cannot fill text (an icon variable is scoped to shapes). The two tokens have the same value in all four themes (checked), so no stand-in colour is needed.
- **The current page is `Body/Strong`** (`xs` to `lg`, semibold at the normal line height), the shared role [ADR-0256](../../adr/0256-medium-semibold-and-underlined-body-text-are-shared-body-roles-in-figma-over-a-text-style-per-component.md); it had its own `Components/BreadcrumbPage` styles until 2026-12-05. `xs` and `lg` are there for the recipes.
- **The "…" button is the drawn IconButton `sm`, not `xs`.** The code uses `xs` (30 px), which the IconButton set does not draw, so a collapsed trail is about 9 px taller than the code's. The recipe is the IconButton `xs` recipe on the expand instance.
- **The 12 compact variants are 6 identical pairs.** A compact trail has no separator, but `separator` is an axis of the other two layouts, so the set keeps both values rather than being sparse.
- **Five levels.** The trail needs five for the collapsed layout to be honest (the code collapses only when two or more levels would hide, and keeps one before the button and two after).
- **The sizes are `sm`, `md` and `lg`.** The Link set has no `xs`, so a breadcrumb `xs` is a recipe, and `xl` (Link `lg`) is one too.

## Differences from the code

See `deviations` in the map: the five drawn levels, the `layout` property, the underline as an override on the nested links, the info tone only, the "…" button's size, the slash's colour, the current page's text style, the separator between every pair, and the states, the leading icon and RTL left as recipes or deferred.

## Not drawn

`xs` and `xl`, the `brand` and `neutral` tones, `compact` auto, a custom separator, a count other than five levels, a leading icon, `truncate`, hover, focus and disabled links, `dir`, and the IconButton at `xs`. Each has a recipe in the spec frame's "In code, not drawn" section.

## Review

2026-11-27: reviewed, with no findings, twice: on the 108-variant set, and again after the maintainer dropped the `brand` and `neutral` tones to recipes (36 variants). Checked on the 36: every gap (36) and icon size (54) bound to a variable, every text on a style with a variable fill, the Link label's text style against `underline` on all 84 exposed links (no mismatch) with every link filled `text/link`, the `page` text property bound on the 24 trail and collapsed variants, 12 expand buttons, 36 unique names with the default as the top-left cell, the matrix labels, the spec frame's texts, links, Tokens used and not-modelled line (11 of 18), the tone recipes applied in the spec matrix (`text/brand` and `text/secondary`), no matrix instance pointing at a removed variant, the description and documentation link, and the Section fill. Code Connect reads back as `Breadcrumb` at its source path, with the nested links mapped to `Link`. Approved by the maintainer 2026-11-27. Not checked: the dark and Emerald themes, a pixel comparison with Storybook, and the recipes.

2026-11-28 (the maintainer's direction, not a reopened review): made resizable under the rule in [02-component-rules.md](../02-component-rules.md): the trail layouts wrap onto more lines when an instance is narrower, with a gap of `space/1` between lines (the collapsed and compact layouts stay on one line, as in the code). The map's deviation is updated; node ids and Code Connect are unchanged.

2026-12-02 (the maintainer's change, not a reopened review): the one-value `tone` property is dropped from the set ([ADR-0253](../../adr/0253-a-property-drawn-at-one-value-is-not-a-figma-property-and-stays-in-the-map-as-fixed-over-a-one-value-variant-property.md)): every variant name lost `tone=info`, the spec frame's Properties row reads `info only (not a Figma property)`, and the map keeps `tone` as `fixed`; node ids, instances and Code Connect are unchanged.

2026-12-05 (the maintainer's change, not a reopened review): `Components/BreadcrumbPage` merged into the shared `Body/Strong` text styles and `Components/Link` became `Body/Link` ([ADR-0256](../../adr/0256-medium-semibold-and-underlined-body-text-are-shared-body-roles-in-figma-over-a-text-style-per-component.md)), with the same values, so nothing looks different; every layer was repointed, and the spec frame and recipes name the new styles. Node ids and Code Connect are unchanged.
