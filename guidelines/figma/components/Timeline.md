# Timeline in Figma

**What is drawn.** Four sets on the Data Display page: `Timeline` and its three public parts, `Timeline.Item`, `Timeline.Group` and `Timeline.End`. An open container ([ADR-0252](../../adr/0252-a-component-that-holds-other-components-in-the-users-own-arrangement-is-drawn-for-its-own-visuals-with-one-example-and-a-recipe-over-a-fixed-pre-composed-arrangement-or-no-drawing-at-all.md)). Size `md` and tone `brand` only.

`Timeline` has 2 variants (`orientation`: `vertical`, `horizontal`), an `events` slot holding the parts, and booleans for the loading rows (`isLoading`), the Show more button (`showMore`) and the Load more button (`loadMore`). Its default content is a group, an icon event, a dot event, a pending event and an end bar.

`Timeline.Item` has 36 variants: two looks (`variant`: `filled`, `outlined`), three markers (`marker`: `dot`, `icon`, `pending`) and four layouts (vertical with the time above (`top`) or beside (`side`), horizontal with the time under (`same`) or above (`opposite`) the marker) at the default state (24), plus `hover` and `focus` at the vertical `top` layout (12). The title, time and description are text properties; `showTime`, `showDescription`, `line`, `showBody`, `showDetail` and `open` are booleans; `body` and `detail` are slots; the marker's `Icon` and `Spinner` and the detail `Button` are exposed.

`Timeline.Group` has 4 variants, one per layout, with a `title` text. `Timeline.End` has 8: a `bar` or an `icon` marker at the four layouts, with a `label` text and a `showLabel` boolean.

## Decisions

All were the plan's recommendations or the maintainer's choices, 2026-12-06.

- **Size `md` and tone `brand` only** (maintainer): the plan's four sizes and seven tones would have made thousands of variants. `size` and `tone` are `fixed` in the map with a recipe for every other value.
- **An open container with public parts.** The code takes `Timeline.Item`, `Timeline.Group` and `Timeline.End` as children in the user's order, so the `Timeline` draws only its own structure (orientation, the loading rows, the two buttons) and an `events` slot with the parts as preferred values.
- **The look is set on each item,** as the code's `Timeline` hands it down: `variant`, `marker`, `orientation` and `timePlacement` are properties of the part, not of the container.
- **`marker` is named for what it shows** (`dot`, `icon`, `pending`): the code has an `icon` prop, a `pending` prop and a `marker` prop for a node of your own, which is a recipe.
- **`Timeline.Item` carries its own line** to the next event and a gap under its text, both tied to the `line` boolean, so the last event has nothing after it.
- **The hover title is underlined by a text style** (`Components/Timeline/base`, `Body/Strong/base` underlined), because text linked to a property takes one format in every variant.
- **The dashed line is drawn on a pending event only;** `connector=dashed` on other events is a recipe.
- **The placeholders are three rows** of a Skeleton circle and two lines, a hidden frame shown by `isLoading`; `loadingCount` is a recipe.
- **Interactions:** the six default vertical-`top` item variants change to `hover` while hovered.

## Differences from the code

See `deviations` in the map:
- the look is set on each item;
- `marker` is named for what it shows;
- the item's line and gap follow its `line` boolean;
- the underline text style;
- one row for Show more and Load more, with a space of `space/2` under the events when both are off;
- the time and description use `Body/Regular/sm` with its own line height;
- the horizontal `Timeline` hugs its content so the Show more and Load more rows show when turned on (maintainer, 2026-12-06); the code's row scrolls, so a fixed width clips;
- the body and detail booleans are `showBody` and `showDetail`, since a slot of the same name owns `body` and `detail`.

## Not drawn

The following are not drawn:
- sizes `xs`, `sm`, `lg` and `xl`, and tones `neutral`, `info`, `success`, `warning`, `danger` and `highlight`;
- `align=alternate`, `colorfulConnector`, `connector` dashed on a non-pending event or `none`, and a node marker (an `Avatar`);
- `maxVisible` beyond one example, `loadingCount` other than 3, and the `empty` state (an `EmptyState`);
- hover and focus at the side, same and opposite layouts, a breakpoint map for `orientation`, and right-to-left;
- every behaviour prop: `expanded`, `defaultExpanded`, `onExpandedChange`, `announce`, `formatNumber`, `labels`, and on the parts `defaultOpen`, `onOpenChange`, `statusText`, `dateTime` and `level`.

Each has a recipe in the spec frame.

## Review

Drawn and reviewed 2026-12-06; approved by the maintainer 2026-12-06. The review's two findings are fixed: every zero spacing is bound to `space/0`, and each variant has a minimum width (200 px for the `Timeline`, 160 px for the vertical parts; the horizontal item and end already had one). The horizontal `Timeline` hugs its content (maintainer) so the Show more and Load more rows show when turned on. Text contrast is at least 6.08:1 in all four modes.

**Code Connect.** `Timeline` and its three parts are mapped to `packages/components/src/organisms/Timeline/Timeline.tsx` (names `Timeline`, `Timeline.Item`, `Timeline.Group` and `Timeline.End`), read back with `get_code_connect_map`. 32 of 61 props in code (on `Timeline`, `Timeline.Item`, `Timeline.Group` and `Timeline.End`) are not modelled, and each part's are named in the spec frame.

2026-12-26 (approved by the maintainer, not a reopened review): the property `loading` is now `isLoading`, as in the code ([ADR-0293](../../adr/0293-a-boolean-that-is-not-html-says-is-or-has-so-loading-becomes-isloading-and-a-list-that-failed-is-hasloaderror-over-keeping-both-names.md)). Nothing drawn changed, and the instances in the file kept their values.
