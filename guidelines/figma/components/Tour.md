# Tour in Figma

**What is drawn.** 5 variants on the Overlay page: one step's card, anchored on each `side` of its element (`bottom`, the default, `top`, `start` and `end`) with Popover's arrow on the facing edge, and docked across the bottom of a phone. The card holds the progress, Skip, the step's title and text, and Back and Next. Booleans show the arrow, the progress text, the progress bar, Skip, the more button, the content, the media and the footer; `progressLabel`, `title` and `content` are text properties; the media, the footer and the actions are slots. `align` `start` and `end`, the dimmed page and its spotlight, other progress counts and right-to-left are recipes or examples. The fifth organism, after [Dialog](./Dialog.md), [AlertDialog](./AlertDialog.md), [Drawer](./Drawer.md) and [Toast](./Toast.md), with its arrow from [Popover](./Popover.md).

## Decisions

- **The card only.** A tour step is drawn as its open card ([02-component-rules.md](../02-component-rules.md) §1). The dimmed page with its spotlight, the scroll into view, the flip to the other side and the step transitions are the overlay's and behaviour; the spec frame shows an anchored step over a page with the spotlight cut out, and a docked step on a phone.
- **`presentation` and `side` are the variant properties** (the maintainer's choice, 2026-12-05). `side` is a step's (`steps[].side`), but it is what moves the arrow, so all four are drawn. A docked card has no side and no arrow, so it is drawn once, as `presentation=docked, side=bottom`.
- **`align` is fixed at `center`.** `start` and `end` move only the arrow along its edge, which an instance cannot do, so they are detach recipes.
- **Progress is two booleans,** the text (`Body/Regular/xs`, `text/secondary`) and the bar, over a four-value property: both on is `both` and both off is `none`. The bar is four `space/1` segments, `space/1` apart and `radius/full`, two reached in `bg/brand` and two hollow with a `border/strong` edge.
- **The top row** puts the progress text before Skip and the more button. Skip is a tertiary `sm` Button drawn with Button's `xs` recipe (padding `space/2` and `space/3`, `Control/Strong/xs`), since the Button set has no `xs`; the more button is a ghost brand IconButton rebound to `icon-button/size/xs` with the `DotsThree` glyph, hidden by default, as `dismissals` is empty by default.
- **The card** is `bg/surface` with a `border/default` edge, `radius/md`, the light `md` shadow, padding `space/4` and a gap of `space/2`. The anchored card is 320 px wide with a minimum of 200 px and `popover/max-width` as its maximum; the docked card fills its frame less the `space/4` gutter.
- **The title** is `Heading/md` and the content `Body/Regular/sm` in `text/secondary`, as the code's Heading and Text.
- **The slots.** `media` (preferred `Image`) and `footer` (preferred `Checkbox` and `Link`) are hidden by default; `actions` holds a secondary `sm` Back and a primary `sm` Next aligned to the end and wrapping (preferred `Button`). The first step's hidden Back and the last step's Finish are overrides in that slot.
- **The arrow is Popover's**, absolutely placed on the facing edge; `start` uses Popover's `left` arrow and `end` its `right` one.

## Differences from the code

See `deviations` in the map: the card drawn alone with the overlay as examples, side and align as a step's, docked drawn at one side, progress as two booleans, the four-segment bar, Skip at Button's `xs` recipe, Finish and the first step's Back as overrides, the widths, Popover's arrow, and the focus ring, dark shadow, the more menu and right-to-left as recipes or deferred.

## Not drawn

`align` `start` and `end`, a step without a target (the centred card is `showArrow` off), other progress counts, the first and last steps, the more menu open, `scrimOpacity` other than 0.6, the spotlight's padding, the dark theme and right-to-left. Each has a recipe in the spec frame's "In code, not drawn" table, and the map's `undrawn` values carry the ones that are values of a property.

## Review

2026-12-05: reviewed after the build. One finding, fixed: 115 zero paddings and gaps were unbound and are now bound to `space/0`. Checked: every fill, stroke, padding, gap and visible radius bound and every text on a text style, the arrow on the facing edge of each anchored variant, Skip and the more button exposed in every variant, the default `presentation=anchored, side=bottom` top-left, resizing with every boolean on (an anchored instance stops at 200 px and 384 px, a docked one stretches from 200 to 900 px, nothing overflowing), the description and link, the Section's fill, bounds and the 400 px gaps on the page, and the spec frame (the master's instance, every text property filled, the two examples as instances, Tokens used read from the set's own bindings, 25 of 29 props not modelled, matching the map). Contrast was not measured again: the card's colours are Popover's and Button's pairs, checked there.

Code Connect reads back as `Tour` at its source path (`packages/components/src/organisms/Tour/Tour.tsx`) on the anchored `bottom` and docked variants, and the nested instances as `Button`. Approved by the maintainer 2026-12-05.
