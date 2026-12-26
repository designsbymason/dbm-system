#!/usr/bin/env node
/**
 * Per-component bundle-size tripwire for the published `@dbm-system/
 * components` package — closes the "remains open" success metric in
 * `01-vision-and-goals.md` §11 ("bundle size per component"), previously
 * tracked nowhere. Same "cheap custom script over a new dependency"
 * approach as `check-storybook-bundle-size.mjs`: this reuses `tsup`
 * (already a real devDependency, the exact bundler the real package build
 * itself uses) rather than adding a bundle-analysis package.
 *
 * What "per-component size" means here: for every top-level export in
 * `src/index.ts` (one per component folder), build a single-entry ESM
 * bundle containing *only* that component — external `react`/`react-dom`
 * (consumers already have these), minified, no code-splitting between
 * entries (each output file is fully self-contained, matching what a
 * consumer who imports *just* this one component actually pays for, the
 * same metric tools like bundlephobia/size-limit report). Gzip size is
 * what's budgeted, since that's what actually crosses the wire.
 *
 * This does NOT run as part of `pnpm build` — it builds its own isolated,
 * throwaway bundles into `dist/.bundle-size-check/` (gitignored via the
 * existing `dist/` rule) and removes that directory when done, regardless
 * of pass/fail. Run standalone (`pnpm check-component-bundle-size`) or in
 * CI after the real `pnpm build` step, for the same narrative-ordering
 * reason `check-foundations-token-coverage` sits there.
 */

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { build } from "tsup";

/* eslint-disable no-console -- this CLI script's whole job is printing a
   human-readable size report; console.log is the intended output here,
   not debug residue left behind by mistake. */

const PACKAGE_ROOT = fileURLToPath(new URL("..", import.meta.url));
const SRC_INDEX = join(PACKAGE_ROOT, "src/index.ts");
const OUT_DIR = join(PACKAGE_ROOT, "dist/.bundle-size-check");
const DIST_INDEX = join(PACKAGE_ROOT, "dist/index.js");

// What a consumer actually imports is the package entry, `dist/index.js`, not a component's own source. A component
// imported through it must cost about what it costs alone: if it costs much more, the build stopped letting a bundler
// leave out the components an app doesn't use (until 0.1.2 every import carried the whole library, ADR-0219). A few
// small and large components are enough to see that; the allowance covers the entry's own few bytes.
const THROUGH_ENTRY_COMPONENTS = ["Button", "Badge", "Navbar", "DataTable"];
const THROUGH_ENTRY_ALLOWANCE = { factor: 1.25, extraKb: 1 };

// (Sizes are for a production build: see `define` below, and 06-engineering-standards.md.)
// Deliberately generous headroom over the real baseline measured
// 2026-08-16 (50 components; largest gzipped was Avatar at 1.88KB JS /
// 1.04KB CSS, median well under 1KB for both) — a tripwire for one
// component ballooning (an accidentally-bundled dependency, a lost
// tree-shake), not a tight limit tuned to today's exact numbers. Revisit
// the numbers themselves (not just raise them blindly) if a real,
// justified increase trips this.
const PER_COMPONENT_JS_BUDGET_KB = 10;
const PER_COMPONENT_CSS_BUDGET_KB = 5;

// A component whose bundle legitimately holds other components gets its own JS budget, with the reason beside it. Not a way
// to excuse growth: the default stands for every other component, and an override is sized to the measured number plus a
// little headroom, so it still trips if the component balloons.
//   TimeRangePicker (2026-10-03): composes two `TimePicker`s (8.0KB on their own, wheels included) and adds the shared
//   popover (`Popover`, `IconButton`, a second set of wheels), 10.58KB measured.
//   Calendar (2026-10-05): the one month grid the date pickers will be built on, so it holds what they would otherwise each
//   carry: the month, year and week grids, several months side by side, the month and year fields (it imports `Select`),
//   range and multiple-date choosing with drag, the footer, the markers, week numbers and the key. 9.01KB before the year
//   and month views and the week mode, 10.26KB measured with them (10.54KB after the final review). Sized at the user's direction
//   (2026-10-05) to about 12KB.
//   Toolbar (2026-10-12): `overflow="menu"` draws the items that don't fit as a `Menu` (the panel, the item kinds, the
//   scroll fades, and the tooltip and spinner an item can carry), 5.7KB before it and 11.12KB with it. A molecule
//   holding an organism is the cost of the feature (ADR-0068), paid by every bar whether or not it uses the mode.
//   Toolbar, TableToolbar and EditorTabs (2026-12-13, at the user's direction): all three hold the shared menu parts, which
//   gained a submenu trigger's second line, trailing content and reason, and the guards on an item that can't be chosen
//   (13.31KB, 25.20KB and 16.04KB measured). Raised to 13.5KB, 25.5KB and 16.5KB.
//   ColorPicker (2026-10-31): a field, a trigger-less Popover layer, the hand-rolled color maths (parsing and four formats), the saturation and
//   brightness area, two Radix sliders, the swatches and eyedropper: 8.96KB. The opt-in format switch draws with `ToggleGroup`, which the bundle then
//   holds: 10.08KB against the default 10KB. The CSS color names (a 148-entry table), the channel number fields (`Input`), the swatch tooltips
//   (`Tooltip`), the copy button and the controller bring it to 13.31KB; the recent colors row and `useRecentCommands` take it to 14.14KB,
//   budgeted at 15KB (ADR-0156, ADR-0157, ADR-0158).
//   DatePicker (2026-10-17): a field and a popover around `Calendar`, so its bundle holds the whole 10.55KB calendar (the
//   month, year and week grids, the footer, the markers) plus `Popover` (1.4KB) and its own segment entry, validation and
//   `commitOn` code, 14.37KB measured. The calendar is the larger part and is the reason a date field is a date field.
//   With its own anchored panel, presets, reasons, bounds relative to today and the month grid (ADR-0083, ADR-0084): 15.39KB, and 15.85KB with the announcement, `container` and the review fixes.
//   DataTable (2026-10-17): a table that draws with `Table` (2.38KB), `TableToolbar` (6.40KB), `Pagination` (5.10KB), `Select`,
//   `Checkbox` and the windowing hook, plus its own sort, selection, paging and announcement code, 17.08KB measured. The parts it
//   composes are most of it, and an app that wants a table with a toolbar and paging would pay for them either way (ADR-0085).
//   With the column menu (a `Menu` and a `Button`, 5KB and more), sorting by several columns, select all across pages and resizing
//   columns (ADR-0087, ADR-0088): 23.59KB measured. The menu is the largest part, and every table pays for it whether or not it uses one.
//   Sidebar (2026-10-19): the phone panel is a `Drawer` and a group in the rail opens a `Menu`, an item's text in the rail is a
//   `Tooltip`, and a group opens with `Collapse`, so its bundle holds those four and their stylesheets plus the `Badge`, `Icon` and
//   `IconButton` it draws with, 16.80KB measured (the same parts as `Navbar`'s 19.50KB, less its search sheet and rows).
//   Sidebar (2026-10-21): shared group and section state, `peek`, the account part, group counts, the skeleton (the `Skeleton` atom) and the
//   rail flyout's measured offset, 20.70KB measured; the budget is 22KB, the same as `Navbar`'s.
//   Sidebar (2026-11-15): an `asChild` item draws its icon, label, description, badge and external cue inside a router's link (Radix
//   `Slottable`, ADR-0218), worked out from the link's own text and `href`: 21.87KB to 22.11KB. The budget is 23KB.
//   FileUpload (2026-10-24): draws with `Button`, `IconButton`, `FieldError`, `ProgressBar`, `Icon`, `Image` and `Text`, and holds the
//   drop, paste, folder-reading, duplicate, cancel and preview code of its own, 10.24KB measured against the default 10KB. The budget is 14KB.
//   DataTable (2026-10-24): a row's context menu (`rowContextMenu`) brings `ContextMenu` with it, which draws `Menu`'s item parts that the column
//   menu already carries: 26.42KB measured against the 26KB set before it. The budget is 32KB.
//   MultiSelect (2026-10-25): the option list it shares with `Combobox` (the panel, the rows, the matching and the windowing, about 6KB), the
//   chip row and chip keys of `TagsInput` (the `Tag`, its tooltip and the width measuring), the select-all, limit, create and controller code
//   of its own and the Popover layer, 12.45KB measured against the default 10KB. With reordering (the `useSortable` hook, drag and keys, and the chip's moving styles), the group and remote Select all rows and typed values (separators, paste, validation): 14.58KB. With the footer (the `Button` atom), pasting a list, the summary and locked chips: 15.63KB; with tap-to-move, the length limit and the development warnings: 16.69KB. The budget is 18KB, the same as `DatePicker`'s.
//   DateRangePicker (2026-10-25): two `DatePicker`s (16.01KB on their own, the whole `Calendar` included) and a range panel of its own: the
//   `Popover` layer, the range calendar's presets, limits and reasons, two `IconButton`s and the held-pick and focus code, 19.74KB measured
//   against the default 10KB (ADR-0129). The budget is 22KB.
//   CommandPalette (2026-10-25): a `Dialog` (the panel, its scrim, the close button and the overlay sections) with the option list rows it shares
//   with `Combobox`, the `IconButton`, `Tag`, `Kbd`, `Spinner` and `Highlight` it draws with, and its own ranking, hotkey, pages, recent and
//   running-a-command code, 14.75KB of JS and 6.11KB of CSS measured (with searching inside lists, the keyword a row matched through and a list's own text) against the defaults of 10KB and 5KB (ADR-0132, ADR-0133, ADR-0134).
//   With the highlight report, values asked for in the search field, modes reached by a prefix, capped and suggested groups, the Enter
//   hint and platform keys (ADR-0135): 16.02KB of JS and 6.12KB of CSS. The budgets are 18KB and 7KB.
//   AppShell (2026-11-06): a template. Its own bundle holds the `Sidebar` provider and the `Drawer` its phone panel and aside are drawn with
//   (the `Sidebar` is 21.87KB of JS and 10.12KB of CSS on its own), the `EmptyState`, `ProgressBar` and `Stat` of its busy bar and states, and
//   the rail, resize, remembered-layout, banner and measuring code of its own: 27.10KB of JS and 12.30KB of CSS measured against the defaults
//   of 10KB and 5KB. The budgets are 29KB and 13KB, a little above the `Sidebar`'s plus the shell's own code.
//   Carousel and ConfirmDialog (2026-11-06): each reads the nearest `DirectionProvider` for its `dir` (Carousel directly, ConfirmDialog through the
//   `Dialog` body's `ScrollArea`), which adds the provider's context, about 0.2KB, and took both a hair over the default 10KB (10.00KB measured). The
//   budget is 11KB for each.
//   PageShell (2026-11-07): a template. With its aside, its bundle holds the `Drawer` the aside becomes below a step (through the shared `AsideDrawer`),
//   the `IconButton` of its toggle, the `Container` of its body, the header-height measuring, and one collapse rule per breakpoint step in the CSS
//   (plus the `Drawer`'s seven-breakpoint side classes): 11.26KB of JS and 6.59KB of CSS measured against the defaults of 10KB and 5KB. The budgets
//   are 12KB and 7KB.
// TableOfContents (2026-11-08): `layout="row"` draws with `NavigationMenu` (7.59KB of JS and 3.84KB of CSS on its own, ADR-0198), which the bundle then
// holds: 15.30KB of JS and 6.56KB of CSS measured against the defaults of 10KB and 5KB, budgeted at 17KB and 7.5KB. A molecule holding an organism is the
// cost of the feature, paid by every outline whether or not it uses a row, as `Toolbar`'s overflow menu is (ADR-0068).
// TableToolbar (2026-11-09): `TableToolbar.Filters` draws one bottom sheet with `Drawer` (ADR-0199), which the compound's bundle then holds, paid by every bar
// whether or not it uses the part, as `Toolbar`'s overflow menu and `TableOfContents`' row are: 23.95KB of JS and 10.81KB of CSS measured against the
// defaults of 10KB and 5KB, budgeted at 25KB and 11.5KB. `DataTable` draws the bar, so it holds it too: 38.31KB and 14.16KB against 32KB and 10KB, budgeted
// at 40KB and 15KB.
// DataTable (2026-12-12): the accessibility fixes, among them resizing a column by tapping (ADR-0264), take its JS to 40.49KB, so the budget is 41KB.
// DataTable (2026-12-13, at the user's direction): it holds `Toolbar`, whose overflow menu gained guards for what a group holds, a toggle's own state,
// a link's text and keeping focus: 40.96KB before and 41.16KB after. Raised to 41.5KB.
//   The DataTable review fixes (naming an icon heading, drawing missing data, the resize handle's maximum and text, and the
//   pinned-header and portaled-press fixes in Table and ContextMenu): 41.61KB. Raised to 42KB.
//   The Table review fixes it draws (letting wide pinned columns go, and keeping focus clear of them): 42.12KB. Raised to 42.5KB.
// AppShell (2026-12-13, at the user's direction): the review fixes (keeping a stored width within its limits, warning about a limit it can't use,
// finding whether the column scrolls so the resize handle keeps clear of the scrollbar, and saying the width was reset): 28.97KB before and 29.31KB
// after. Raised to 29.5KB.
// ImageViewer (2026-12-13, at the user's direction): the review fixes (arrows placed under the toolbar's measured height, swiping away from a
// failed image, keeping focus through "Try again", announcing a failure, a caption that scrolls by keyboard) take its JS to 13.39KB. Raised to 13.5KB.
// Button (2026-12-13, at the user's direction): its review fixes (keeping keyboard focus while loading, a size that doesn't change when it
// starts loading) add 0.32KB of JS and 0.19KB of CSS to every bundle that draws it. Raised: Toolbar 13.5KB to 14KB of JS (13.79KB measured)
// and 5.1KB to 5.3KB of CSS (5.19KB), TableToolbar 25.5KB to 26KB (25.64KB), DataTable 42.5KB to 43KB (42.54KB), PageShell 12KB to 12.25KB
// (12.00KB, a few bytes over), and DateRangePicker's CSS 5KB to 5.2KB (5.03KB).
//   IconButton (2026-12-13, at the user's direction): its review fixes (the spinner at the icon's size, outlines and states in
//   forced colours, a reset box) add CSS to every bundle that draws it: DataTable 15.03KB against 15KB, raised to 15.2KB, and EditorTabs
//   5.05KB against the 5KB default, raised to 5.1KB.
//   Icon (2026-12-13, at the user's direction): a toned icon takes the text's system colour in forced colours, which puts
//   Toolbar's CSS 2 bytes over 5.3KB (5429 bytes gzipped). Raised to 5.35KB.
// The field review fixes (2026-12-13): `Input` reads its count and clear button again after a form reset, which `Navbar`
// carries through its `SearchInput`: 22.04KB against 22KB. Raised to 22.25KB.
// The Select and ToggleGroup review fixes (2026-12-14, at the user's direction): `Select` handles a form reset itself and draws a 24px
// hit area for its clear button. `DataTable` went to 43.02KB of JS (raised to 43.2KB) and 15.41KB of CSS (raised to 15.5KB), and
// `DateRangePicker` to 5.25KB of CSS (raised to 5.3KB).
// The ColorPicker full review fixes (2026-12-14, at the user's direction): the disabled-fieldset state, commit on Enter or leaving
// for the channel fields, the dialog-safe Escape, the validation message kept for the app and the area revealed on keyboard focus:
// 15.36KB of JS against 15KB. Raised to 15.5KB.
// The reflow and shared field fixes (2026-12-16): `Popover.Content` measures whether it has to scroll (`useMarkScrolls`), the time
// pickers, `Select`, `Combobox` and `MultiSelect` close under a disabled `fieldset`, fields hold `Escape` on typed text
// (`useHoldEscape`), `Combobox` follows a form reset, and `Popover`, `ToggleGroup`, `Heading` and `Text` gained reflow rules.
// Every bundle that holds them grows. Raised: TimeRangePicker 12KB to 12.5KB of JS (12.32KB measured), DataTable 43.2KB to
// 43.5KB (43.39KB), Navbar 22.25KB to 22.4KB (22.27KB), TableToolbar 11.5KB to 11.65KB of CSS (11.59KB), Toolbar 5.45KB to
// 5.55KB (5.48KB).
// `TimePicker` holds `Escape` on a time not yet reported and puts it back, so a surrounding `Dialog` stays open
// (2026-12-16). Raised: TimeRangePicker 12.5KB to 12.75KB of JS (12.57KB measured).
// DataTable CSS (2026-12-17, approved): 15.54KB against 15.5KB after the recent accessibility and short-screen fixes; raised to 15.6KB.
// ToggleGroup `orientation="auto"` (2026-12-16, approved): the hook that measures the row adds about 0.2KB of JS to every bundle that draws a ToggleGroup.
//   Raised by 0.5KB each: DataTable 43.5KB to 44KB (43.63KB), TableToolbar 26KB to 26.5KB (26.16KB), ColorPicker 15.5KB to 16KB (15.68KB), Toolbar 14KB to 14.5KB (14.11KB).
// The accessibility fixes (2026-12-25, audit findings 034, 037, 040 and 044) are a few lines in shared code: the menu trigger's lone click,
// focus returned to the page, a wrapper ref's `focus()`, the shell's sidebar region. Four bundles already at their budget went over by at
// most 0.15KB: `AppShell` 29.65KB, `Navbar` 22.49KB, `ImageViewer` 13.52KB, `TimeRangePicker` 12.78KB. Raised to 29.8, 22.6, 13.6 and 12.9KB.
// A dialog takes focus itself before its first control (2026-12-25, ADR-0283): `CommandPalette` went to 18.01KB. Raised to 18.1KB.
// Every component with words of its own reads the nearest `LabelsProvider` (2026-12-25, ADR-0285), at most 0.3KB, in the bundles that hold many:
// `DataTable` 44.30KB, `AppShell` 29.87KB, `TableToolbar` 26.63KB, `Navbar` 22.65KB, `CommandPalette` 18.11KB, `ColorPicker` 16.02KB, `ImageViewer`
// 13.61KB, `TimeRangePicker` 12.91KB. Raised to 44.5, 30, 26.8, 22.8, 18.3, 16.2, 13.8 and 13.1KB.
// 2026-12-26: `Select` sends its value from the server's HTML (`internal/useServerFormValue`, audit finding 057), 0.2KB of JS in it and in what
// holds one. `Calendar` was at 11.99KB of 12KB, `DatePicker` at 17.87KB of 18KB and `DateRangePicker` at 21.97KB of 22KB; they are 12.17KB,
// 18.04KB and 22.15KB. Raised to 12.3, 18.2 and 22.3KB.
// 2026-12-26: a parent recognises its parts in a Next.js server file (`internal/partType`, ADR-0292), 0.1KB in each bundle that does, and every
// part is exported by name, which this measure counts as used. `DataTable` 44.67KB, `TableToolbar` 26.84KB, `Navbar` 22.86KB, `Sidebar` 23.12KB,
// `EditorTabs` 16.58KB and `PageShell` 12.29KB were at their budget already. Raised to 44.8, 27, 23, 23.3, 16.7 and 12.4KB.
// The four pickers read an input method's text once, with a hook they share (`useSegmentComposition`, 2026-12-26):
// `DatePicker` 18.44KB, `DateRangePicker` 22.57KB, `TimeRangePicker` 13.29KB. Raised to 18.5, 22.7 and 13.4KB.
// `Text` and `Heading` take a brand colour and a monospace font (2026-12-26, audit finding 004): 0.02 to 0.05KB in every bundle that holds
// them. Two were within 0.04KB of their budget: `AppShell` 30.08KB and `ConfirmDialog` 11.00KB. Raised to 30.2 and 11.1KB.
const JS_BUDGET_OVERRIDES_KB = { TableToolbar: 27, AppShell: 30.2, Calendar: 12.3, Carousel: 11, ConfirmDialog: 11.1, ColorPicker: 16.2, CommandPalette: 18.3, DataTable: 44.8, DatePicker: 18.5, DateRangePicker: 22.7, PageShell: 12.4, EditorTabs: 16.7, FileUpload: 14, ImageViewer: 13.8, Menubar: 12, MultiSelect: 18, Navbar: 23, Sidebar: 23.3, TimeRangePicker: 13.4, Toolbar: 14.5, TableOfContents: 17, Tour: 16 };

// `EditorTabs`'s bundle holds `Tabs`, the `Menu` and `ContextMenu` its tab list and per-tab menus open, the `IconButton` and `Tooltip` of its
// add button and tabs, the `Spinner`, and `useSortable`: 12.21KB measured first, 14.49KB with the tab menu, status, tooltips, shortcuts and the vertical strip,
// against the 10KB default. Budget 16KB.
//
// `Tour`'s bundle holds Radix Popper, `FocusTrap`, the card's `Button`s and `Heading`, the spotlight and focus code, and the `Menu`
// and `IconButton` of its dismissals menu: 8.9KB measured without the menu, 14.7KB with it. Budget 16KB.
//
// `ImageViewer`'s bundle holds Radix Dialog with the shared overlay hooks, the `Image`, `Icon` and `Spinner` it draws with, its gesture hook
// (wheel, pinch, pan with give and a coast, swipe, double tap), the maths, the thumbnail strip with its window, the slideshow, history and
// origin handling and the inline form: 8.89KB at first, 11.97KB with those. Budget 13KB.
//
// `Menubar`'s bundle holds the shared menu item parts (as `ContextMenu`'s does), a `Tooltip` for a reason, the `Affix` of a sticky bar, the
// overflow measurement and the hotkey and shortcut code: 6.16KB measured first, 10.34KB with the controller, `hotkeys`, `Menubar.Action`, reasons,
// platform-drawn hints, `sticky`, the trigger icon and the More menu. Budget 12KB.
//
// The same for CSS. `DataTable`'s bundle holds the stylesheets of the `Table`, `TableToolbar`, `Pagination`, `Select`,
// `Checkbox` and `Menu` parts it draws with (6.30KB measured against 3.45KB for `TableToolbar`, the largest of them), plus its own; 8.10KB
// with the resize handle, the pinned columns, the expand column and the detail row.
//
// `Navbar`'s bundle holds the `Drawer` its menu panel is and the `Menu` its groups open, with the `SearchInput` and the second `Drawer` of its search sheet (and the `IconButton`, `Container` and `Affix`
// it draws with, and the `Badge` of its links' badges): 17.48KB of JS and 8.35KB of CSS first measured, 19.60KB and 10.00KB with the link
// sizes, weights and cases, the columns, the frosted variant and the badge, the CSS being mostly the `Drawer`'s seven-breakpoint side classes. CSS budget 11KB.
//
// `Sidebar`'s bundle holds the `Drawer`'s seven-breakpoint side classes, as `Navbar`'s does, with the `Menu`, `Tooltip` and `Collapse` stylesheets
// and its own: 8.52KB measured. CSS budget 10KB.
//
// `Menu`'s stylesheet grew by about 0.4KB with the sheet presentation (2026-10-24), which every bundle that holds a `Menu` carries:
// `Sidebar`'s CSS went from 9.75KB to 10.12KB against its 10KB, so its budget is 11KB, and `Toolbar`'s overflow menu took its JS to 11.98KB
// against 12KB, so its budget is 13KB.
// `Button`'s stylesheet grew a little when `secondary` took the same height as the other variants (2026-11-22): each size's block padding is
// the token minus the border `secondary` adds. `Toolbar` bundles it and went to 5.01KB against its 5KB, so its budget is 5.1KB.
// The field review fixes (2026-12-13): forced-colour rules for `ToggleGroup`'s pressed item and `Select`'s highlighted
// and disabled options. `Toolbar`'s CSS went to 5.39KB (raised to 5.45KB) and `DataTable`'s to 15.21KB (raised to 15.3KB).
// The Input review fixes (2026-12-14, at the user's direction): the slot text's ellipsis, the disabled-`fieldset` look and the clear button's
// 24px hit area, which `PageShell` carries through `Navbar`'s `SearchInput`: 7.02KB against 7KB of CSS. Raised to 7.1KB.
// The layout components clear their own breakpoint variables (2026-12-25, ADR-0275). `Navbar` and `PageShell`
// both hold `Container`; both were at their budget already and went a few bytes over. Raised by 0.1KB each, to 11.1KB and 7.2KB.
// The same fixes in CSS (2026-12-25, audit findings 027, 029 and 042): long words that break, a selected state in forced colours and the
// calendar's ring. Six went over by at most 0.09KB: `AppShell` 13.00KB, `ConfirmDialog` 5.04KB, `DataTable` 15.66KB, `EditorTabs` 5.19KB,
// `TableToolbar` 11.66KB, `DateRangePicker` 5.35KB. Raised to 13.1, 5.1, 15.75, 5.25, 11.75 and 5.4KB.
// `DateRangePicker`'s dash is laid out with the end field and dims with it, and date segments are at least 24px
// (2026-12-26): 5.40KB, a few bytes over. Raised to 5.5KB.
// `Text`'s and `Heading`'s new values and the text input's set height (2026-12-26, audit findings 004 and 030): `ConfirmDialog` 5.08KB to
// 5.12KB. Raised to 5.2KB.
const CSS_BUDGET_OVERRIDES_KB = { AppShell: 13.1, ConfirmDialog: 5.2, CommandPalette: 7, DataTable: 15.75, EditorTabs: 5.25, TableToolbar: 11.75, Navbar: 11.1, PageShell: 7.2, Sidebar: 11, TableOfContents: 7.5, Toolbar: 5.55, DateRangePicker: 5.5 };

// Words only an opt-in extra's code contains, and the component whose bundle must not contain them: `CodeBlock`
// ships Python, Go and Java as separate exports an app registers (ADR-0027). If a change makes the component
// import one, its bundle grows for every app whatever language it uses, and this says so before the byte budget
// (which it could still fit inside) does.
const MUST_NOT_CONTAIN = {
  CodeBlock: {
    nonlocal: "the Python grammar",
    fallthrough: "the Go grammar",
    strictfp: "the Java grammar",
    // A name only the development-only opt-in list holds: it must be gone from a production build.
    pgsql: "the opt-in language name list (development only)",
  },
};

/**
 * Parses `export * from "./atoms/Badge";`-style lines out of src/index.ts. A third segment
 * (`"./molecules/CodeBlock/languages"`) names a file beside the component's own `index.ts`: an optional extra a
 * consumer opts into, measured on its own so the component's number doesn't include it.
 */
function listComponentEntries() {
  const source = readFileSync(SRC_INDEX, "utf8");
  const matches = [...source.matchAll(/^export \* from "\.\/(\w+)\/(\w+)(?:\/(\w+))?";$/gm)];
  if (matches.length === 0) {
    throw new Error(`No 'export * from "./tier/Name";' lines found in ${SRC_INDEX}.`);
  }
  return matches.map(([, tier, name, extra]) => ({
    name: extra ? `${name}/${extra}` : name,
    // One name could theoretically collide across tiers (none do today,
    // atoms/molecules/organisms are disjoint) — tsup's `entry` keys must
    // be unique regardless, so this fails loudly via a duplicate-key
    // build error rather than silently overwriting one component's output
    // with another's if that ever changes.
    entryPath: join(PACKAGE_ROOT, "src", tier, name, extra ? `${extra}.ts` : "index.ts"),
  }));
}

/**
 * Bundles `export { Name } from "<dist/index.js>"` for each of `THROUGH_ENTRY_COMPONENTS`, as an app's bundler would,
 * and fails a component whose size through the entry is well over its size alone. Needs the real build first.
 */
async function checkThroughPackageEntry(results, failures) {
  if (!existsSync(DIST_INDEX)) {
    failures.push(`dist/index.js is missing: run the package build before this check, which measures the shipped entry.`);
    return;
  }
  const sourceDir = join(OUT_DIR, "through-entry-src");
  const outDir = join(OUT_DIR, "through-entry");
  mkdirSync(sourceDir, { recursive: true });
  const entry = {};
  for (const name of THROUGH_ENTRY_COMPONENTS) {
    const file = join(sourceDir, `${name}.js`);
    writeFileSync(file, `export { ${name} } from ${JSON.stringify(DIST_INDEX)};\n`);
    entry[name] = file;
  }
  await build({
    entry,
    format: ["esm"],
    outDir,
    dts: false,
    sourcemap: false,
    minify: true,
    treeshake: true,
    splitting: false,
    external: ["react", "react-dom"],
    loader: { ".css": "empty" },
    define: { "process.env.NODE_ENV": '"production"' },
    silent: true,
  });
  console.log("\nThrough the package entry (dist/index.js), against the component alone:");
  for (const name of THROUGH_ENTRY_COMPONENTS) {
    const throughKb = toKb(gzipSync(readFileSync(join(outDir, `${name}.js`))).byteLength);
    const alone = results.find((result) => result.name === name);
    const limitKb = alone.jsGzipKb * THROUGH_ENTRY_ALLOWANCE.factor + THROUGH_ENTRY_ALLOWANCE.extraKb;
    console.log(`  ${name.padEnd(20)} JS ${formatKb(throughKb).padStart(9)}   alone ${formatKb(alone.jsGzipKb).padStart(9)}`);
    if (throughKb > limitKb) {
      failures.push(
        `${name}: ${formatKb(throughKb)} imported through dist/index.js against ${formatKb(alone.jsGzipKb)} alone; the package entry is carrying components an app didn't import.`,
      );
    }
  }
}

function toKb(bytes) {
  return bytes / 1024;
}

function formatKb(kb) {
  return `${kb.toFixed(2)}KB`;
}

async function buildAllEntries(components) {
  const entry = {};
  for (const { name, entryPath } of components) {
    if (!existsSync(entryPath)) {
      throw new Error(`${name}: expected entry file not found at ${entryPath}`);
    }
    entry[name] = entryPath;
  }

  await build({
    entry,
    format: ["esm"],
    outDir: OUT_DIR,
    dts: false,
    sourcemap: false,
    clean: true,
    minify: true,
    treeshake: true,
    splitting: false,
    external: ["react", "react-dom"],
    loader: { ".css": "local-css" },
    // Measured as an app's production build ships it: development-only code (warnings, the opt-in language
    // names behind them) is dropped there, and counting it would overstate what a consumer pays for.
    define: { "process.env.NODE_ENV": '"production"' },
    silent: true,
  });
}

function measure(components) {
  const results = [];
  for (const { name } of components) {
    const jsPath = join(OUT_DIR, `${name}.js`);
    const cssPath = join(OUT_DIR, `${name}.css`);
    if (!existsSync(jsPath)) {
      throw new Error(`${name}: expected build output not found at ${jsPath}`);
    }
    const jsRaw = readFileSync(jsPath);
    const jsGzipKb = toKb(gzipSync(jsRaw).byteLength);
    const cssGzipKb = existsSync(cssPath) ? toKb(gzipSync(readFileSync(cssPath)).byteLength) : 0;
    results.push({ name, jsGzipKb, cssGzipKb });
  }
  return results.sort((a, b) => b.jsGzipKb + b.cssGzipKb - (a.jsGzipKb + a.cssGzipKb));
}

async function main() {
  const components = listComponentEntries();
  console.log(`Building ${components.length} isolated per-component bundles...`);
  await buildAllEntries(components);

  const results = measure(components);

  console.log("\nPer-component gzipped size (JS + CSS), largest first:");
  for (const { name, jsGzipKb, cssGzipKb } of results) {
    console.log(
      `  ${name.padEnd(20)} JS ${formatKb(jsGzipKb).padStart(9)}   CSS ${formatKb(cssGzipKb).padStart(9)}`,
    );
  }

  const failures = [];
  for (const { name, jsGzipKb, cssGzipKb } of results) {
    const jsBudgetKb = JS_BUDGET_OVERRIDES_KB[name] ?? PER_COMPONENT_JS_BUDGET_KB;
    if (jsGzipKb > jsBudgetKb) {
      failures.push(`${name}: JS ${formatKb(jsGzipKb)} exceeds per-component budget ${formatKb(jsBudgetKb)}.`);
    }
    const cssBudgetKb = CSS_BUDGET_OVERRIDES_KB[name] ?? PER_COMPONENT_CSS_BUDGET_KB;
    if (cssGzipKb > cssBudgetKb) {
      failures.push(`${name}: CSS ${formatKb(cssGzipKb)} exceeds per-component budget ${formatKb(cssBudgetKb)}.`);
    }
  }

  for (const [name, markers] of Object.entries(MUST_NOT_CONTAIN)) {
    const js = readFileSync(join(OUT_DIR, `${name}.js`), "utf8");
    for (const [marker, what] of Object.entries(markers)) {
      if (js.includes(marker)) failures.push(`${name}: its bundle contains ${what}, which should not be in it.`);
    }
  }

  await checkThroughPackageEntry(results, failures);

  rmSync(OUT_DIR, { recursive: true, force: true });

  if (failures.length > 0) {
    console.error("\nComponent bundle size budget exceeded:");
    for (const failure of failures) console.error(`  - ${failure}`);
    console.error(
      "\nIf this growth is real and justified, raise the relevant budget in " +
        "scripts/check-component-bundle-size.mjs with a note explaining why — " +
        "don't just bump the number silently.",
    );
    process.exit(1);
  }

  console.log("\nAll components within budget.");
}

main().catch((error) => {
  rmSync(OUT_DIR, { recursive: true, force: true });
  console.error(error);
  process.exit(1);
});
