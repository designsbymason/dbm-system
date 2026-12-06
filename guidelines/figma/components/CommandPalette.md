# CommandPalette in Figma

**What is drawn.** 17 variants in two sets on the Navigation page. `CommandPalette` (9) is the open panel at sizes `lg` (the default, 672 px), `sm` (384 px) and `md` (512 px), in the states `default`, `loading` (a Spinner in the search row) and `error` (a note under the list). Each panel has:

- the search row with its focus ring;
- a `commands` slot of rows under a Suggested heading;
- the `placeholder` text;
- a footer shown by `showFooter`, with the key hints (`showHints`) and a `footer` slot;
- the close button (`showCloseButton`);
- the Back button and page Tag shown inside a list (`inList`).

Beside it is the hidden part the list is built from, `.CommandPalette.Item` (8): four states (`default`, `highlighted`, `disabled`, `loading`), each with and without a description. Its `label` and `description` are text properties, and five booleans show its icon and the end of the row: `matchHint`, `shortcut`, `opensList` and `enterHint`. The group headings are Combobox's `.Combobox.GroupLabel`.

The spec frame has nine starter examples:

- a typed search with bold matches and a keyword hint;
- no results;
- loading with no commands yet;
- Recent and Suggested groups with a "Show 3 more" row;
- inside a list;
- asking for a value;
- a mode reached by a prefix;
- a disabled command;
- full screen on a phone.

It is the last organism of batch B, after Menu, Combobox and MultiSelect.

## Decisions

All five were the plan's recommendations, approved by the maintainer 2026-12-05.

- **A row part of its own.** `.CommandPalette.Item` is a hidden set, named `Parent.Part` with a leading period, cloned from `.Combobox.Option`'s `md` rows. The code draws both lists with one shared stylesheet (the same height, padding, radius and highlight), but a palette row ends in things Combobox's row does not have and has no selected state with a check. Adding an end area to `.Combobox.Option` would have changed an approved component. The row ends in:
  - the keyword it was found through (a new text style, `Components/CommandPalette/MatchHint/xs`: Nunito italic, xs, at the row's tight line height, in `text/secondary`, cut at `command-palette/match-hint-max-width`);
  - its shortcut keys (two exposed `Kbd`);
  - the arrow into a list (`Icon` `CaretRight`, sm, secondary);
  - the Enter key, on the highlighted rows only.

  A `loading` row is a command that is running, with a Spinner at size xs in place of the row's end. The row is drawn at `md` only, because the code fixes the palette's list at that size.
- **The panel is drawn with Dialog's tokens, not as a Dialog instance.** The palette puts its own sections straight into Dialog's panel, with no Dialog header and no body padding. Dialog's set has a padded body slot and header and footer frames, which an instance cannot remove. So the panel is a frame with:
  - `bg/surface`, a `border/default` inside stroke counted in the size, `radius/lg` and `Elevation/light/lg`;
  - a width bound as its maximum to `dialog/max-width/sm`, `md` or `lg`.
- **The footer is two booleans and a slot.** In code the footer shows when `showHints` or `footer` is set. A Figma boolean shows one layer, so `showFooter` shows the row, and inside it `showHints` shows the key hints (Kbd and `Body/Regular/xs` in `text/tertiary`). The `footer` slot holds the app's content at the end.
- **The Enter key's room.** The code keeps an invisible Enter key on every row that can run, so a label does not move as the highlight does. Figma draws the key only on the `highlighted` variants (`enterHint`).
- **A typed search is an example,** not a `filled` variant: the same placeholder layer in `text/primary`, with bold matches set on the rows' labels.
- **`inList`** was added during the build. A hidden layer with no property cannot be shown on an instance, so the Back `IconButton` and the page `Tag` are shown by a boolean. The exposed search icon is hidden by hand beside them, because the code shows one or the other.
- **`size`** defaults to `lg`, as in the code. `placement` (`top`) and `fullScreen` (`false`) are drawn at one value each and recorded as `fixed` ([ADR-0253](../../adr/0253-a-property-drawn-at-one-value-is-not-a-figma-property-and-stays-in-the-map-as-fixed-over-a-one-value-variant-property.md)).
- **The search row's focus ring** is drawn in every variant: a 2 px `border/focus` inside stroke with the panel's top corners, because a focused text field always shows it.
- **One new text style:** `Components/CommandPalette/MatchHint/xs`, added to `scripts/figma-sync.mjs` and sent on its own. The search field is `Control/Regular/lg` and the error note and footer text `Body/Regular/xs`. There are no new tokens. `command-palette/page-tag-max-width` is a percentage (40%) and is not a Figma variable, so the page Tag's cap is a recipe.

## Differences from the code

See `deviations` in the map:

- the panel drawn with Dialog's tokens, alone, without the page or the scrim;
- the row part of its own;
- the footer and the list state shown by booleans that have no prop;
- the Enter key only on the highlighted rows;
- the close button's position as a fixed number;
- the light shadow in every theme;
- the examples (with the mode hints in the footer slot).

## Not drawn

Not drawn:

- sizes `xs` and `xl`;
- placement `center`;
- `fullScreen` (true and responsive);
- the scrim and its blur;
- the layout on a device with no mouse or trackpad (no hints or shortcut keys);
- right-to-left;
- `highlightTone`;
- the page Tag's 40% cap.

Each has a recipe in the spec frame's "In code, not drawn" table, and the map's `undrawn` values carry the sizes, placement and full screen.

## Review

2026-12-05: reviewed after the build. Three findings, all fixed:

- at 300 px the footer overflowed, because the key hints kept their width and pushed the `footer` slot out; the hints now fill the row and wrap;
- the `footer` slot had no preferred values; it now offers `Link` and `Kbd`;
- the footer's 36 key caps were all named "Kbd"; they are now named for their place (Up key, Down key, Enter key and Escape key).

Checked:

- every fill, stroke, padding, gap, radius and size of both sets' own layers is bound (every zero spacing to `space/0`), and every text is on a text style;
- the variant names are unique, with the default (`lg`, `default`) top-left;
- the properties and defaults match the map;
- the row part's two hover reactions are at 0.12 s;
- the slots have no fill, do not clip, and have preferred values;
- an instance stays inside its bounds at 300 px and stops at its maximum width when widened;
- contrast in the four Semantic modes: only the disabled row's text is under 4.5:1;
- the spec frame: an instance of the master, a 21-row matrix, 33 of 43 props not modelled;
- the Storybook links, the Components row and nothing past the Section.

Not checked: a pixel comparison with Storybook, the prototype playing, and Code Connect, which waits for a publish.

Code Connect reads back as `CommandPalette` at its source path (`packages/components/src/organisms/CommandPalette/CommandPalette.tsx`) on the default variant and on `sm` with an error, with the nested Icons and the shortcut Kbds mapped (Figma added a generated snippet, which is not used). The rows are the hidden `.CommandPalette.Item` part, which a publish leaves out, so they have no mapping of their own. Approved by the maintainer 2026-12-05.
