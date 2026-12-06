# Image in Figma

**What is drawn.** 21 variants on the Media page: `radius` of `none`, `md` and `full`, each at seven `aspectRatio` values (`16:9`, `9:16`, `4:3`, `3:4`, `5:4`, `4:5`, `1:1`), 320 px on the long edge, with a `fallback` boolean that shows or hides the placeholder over the picture layer.

## Decisions

- **`fallback` is a boolean, on by default.** The code's default look, with no `src`, is the fallback. The Fallback frame is `bg/neutral-subtle` with an `Icon` (`Image`) instance (bold, tone `default`) centred at `icon-size/xl` (32 px), as the stylesheet draws it. It sits over the picture layer and the boolean is bound to its visibility. This replaced the `content` variant (`fallback` or `image`), on 2026-12-06, so one set holds both looks.
- **The picture layer is a flat placeholder.** No picture ships with the library, so the layer is a rectangle in `bg/neutral` that a designer replaces by changing its fill, as for Avatar's image. `src` is therefore not modelled.
- **`aspectRatio` is a variant property of seven values,** both orientations of each ratio (`16:9` and `9:16`, and so on), mapping one to one to the code's number prop. Each variant is 320 px on the long edge with its ratio locked (320 by 180 at `16:9`, 180 by 320 at `9:16`, 320 by 240 at `4:3`, 240 by 320 at `3:4`, 320 by 256 at `5:4`, 256 by 320 at `4:5`, 320 by 320 at `1:1`). A value with a colon is accepted by Figma.
- **Three of the nine radii are drawn.** `none`, `md` and `full`; `xs`, `sm`, `lg`, `xl`, `2xl` and `3xl` are recipes in the spec frame (the `md` variant with the four corner radii bound to `radius/<value>`). FileUpload's two thumbnails use the `radius=sm` recipe, named `Image (radius=sm)`. A map `coverage` entry records the departure.
- **`width` and `height` are the instance's size.** The drawn long edge is a placeholder for a size the code does not set.
- **`objectFit` and `position` are Figma's fill scale modes.** Fill is cover, Fit is contain and Stretch is fill; the crop handles set the position.
- **A custom fallback is a recipe,** not a slot: replace the nested icon with your own icon, initials or other content.
- **The frame clips its content,** with the corner radius bound to the `radius/*` variable of its variant, as the code's wrapper does with `overflow: hidden`.
- **The fallback icon is 6.59:1 to 7.47:1** on `bg/neutral-subtle` across the four themes, measured from the variables.

## Differences from the code

See `deviations` in the map: the flat placeholder for the picture (and `src` not modelled), the fallback as a boolean, the recipes for custom fallback content and for the fill modes, and the placeholder size.

## Not drawn

The `xs`, `sm`, `lg`, `xl`, `2xl` and `3xl` radii, other aspect ratios, the picture itself, `objectFit` and `position`, and custom fallback content. Each has a recipe in the spec frame's "In code, not drawn" section.

## Migration

On 2026-12-06 the 48 instances of the old `content=image` variants (HoverCard's 36, EmptyState's 6, FileUpload's 2, four in Carousel's samples) were swapped to the new variants with `fallback` off, keeping their layer names, and none changed in size or fill. The instances of the `fallback` variants kept their look. After the library was re-published, Code Connect reads back on all 21 variants as `Image` from `packages/components/src/atoms/Image/Image.tsx`.

## Review

2026-11-26: reviewed, no findings, and approved by the maintainer the same day (12 variants, `content` and `radius`). 2026-11-28 (the maintainer's direction): the aspect ratio of every variant was locked.

2026-12-06: redrawn at the maintainer's direction as `radius` (3), `aspectRatio` (7) and the `fallback` boolean (21 variants). Reviewed: one finding, the Fallback frame's zero padding and gap not bound to `space/0` on all 21 variants, fixed the same day. Checked the variants, bindings, locked ratios, icon, resizing at 40 and 900 px, the spec frame, the map and the migrated instances. Code Connect read back on all 21 variants after the re-publish. Not checked: a dark-theme render. Approved by the maintainer 2026-12-06.
