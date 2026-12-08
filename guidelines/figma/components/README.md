# Figma components: decisions per component

One living file per component drawn in the Figma library, like [`../../component-reviews/`](../../component-reviews/README.md) is for the code. It holds what is not obvious from the Figma file or the code: the decisions taken while drawing the component and why, where Figma differs from the code, what is not drawn, and the review findings. It is a **current-state reference, not a changelog**: when a decision changes, edit it here and say so in the commit message. A real fork in the road also gets an ADR in [`../../adr/`](../../adr/README.md).

The map from each Figma property to the code is not here. It is [`../component-map.json`](../component-map.json), a machine-readable file that `pnpm check-figma-map` checks against the built manifest, so an agent reads one place for it ([ADR-0240](../../adr/0240-a-machine-readable-map-from-each-drawn-figma-component-to-the-code-is-checked-against-the-manifest-over-the-spec-frame-alone-or-waiting-for-code-connect.md)).

## Status

Generated from the map by `pnpm check-figma-map --write`; CI fails when it is stale. A component is **drawn** when its set and spec frame are in the file, **reviewed** after a `/review-figma-component` pass with the findings applied, and **approved** only when the maintainer says so.

<!-- figma-status:start -->
| Component | Tier | Category | Variants | State | Reviewed | Approved |
|---|---|---|---|---|---|---|
| [Avatar](./Avatar.md) | atom | Data Display | 48 | approved | 2026-11-26 | 2026-11-26 |
| [Badge](./Badge.md) | atom | Data Display | 105 | approved | 2026-11-22 | 2026-11-23 |
| [Blockquote](./Blockquote.md) | atom | Typography | 2 | approved | 2026-11-26 | 2026-11-26 |
| [Button](./Button.md) | atom | Inputs | 200 | approved | 2026-11-22 | 2026-11-23 |
| [Checkbox](./Checkbox.md) | atom | Inputs | 54 | approved | 2026-11-23 | 2026-11-23 |
| [CloseButton](./CloseButton.md) | atom | Inputs | 24 | approved | 2026-11-23 | 2026-11-23 |
| [Code](./Code.md) | atom | Typography | 4 | approved | 2026-11-26 | 2026-11-26 |
| [Divider](./Divider.md) | atom | Layout | 48 | approved | 2026-11-26 | 2026-11-26 |
| [FieldError](./FieldError.md) | atom | Inputs | 2 | approved | 2026-11-25 | 2026-11-25 |
| [FieldHelperText](./FieldHelperText.md) | atom | Inputs | 2 | approved | 2026-11-25 | 2026-11-25 |
| [FieldLabel](./FieldLabel.md) | atom | Inputs | 6 | approved | 2026-11-25 | 2026-11-25 |
| [Highlight](./Highlight.md) | atom | Typography | 20 | approved | 2026-11-26 | 2026-11-26 |
| [Icon](./Icon.md) | atom | Media | 119 | approved | 2026-11-30 | 2026-11-30 |
| [IconButton](./IconButton.md) | atom | Inputs | 210 | approved | 2026-11-23 | 2026-11-23 |
| [Image](./Image.md) | atom | Media | 21 | approved | 2026-12-06 | 2026-12-06 |
| [Indicators](./Indicators.md) | atom | Media | 54 | approved | 2026-11-26 | 2026-11-26 |
| [Input](./Input.md) | atom | Inputs | 36 | approved | 2026-11-22 | 2026-11-23 |
| [Kbd](./Kbd.md) | atom | Typography | 1 | approved | 2026-11-26 | 2026-11-26 |
| [Link](./Link.md) | atom | Typography | 16 | approved | 2026-11-26 | 2026-11-26 |
| [ListItem](./ListItem.md) | atom | Typography | 6 | approved | 2026-11-26 | 2026-11-26 |
| [ProgressBar](./ProgressBar.md) | atom | Feedback | 12 | approved | 2026-11-26 | 2026-11-26 |
| [ProgressCircle](./ProgressCircle.md) | atom | Feedback | 12 | approved | 2026-11-26 | 2026-11-26 |
| [Radio](./Radio.md) | atom | Inputs | 36 | approved | 2026-11-23 | 2026-11-23 |
| [Skeleton](./Skeleton.md) | atom | Data Display | 3 | approved | 2026-11-26 | 2026-11-26 |
| [Spinner](./Spinner.md) | atom | Feedback | 64 | approved | 2026-11-23 | 2026-11-23 |
| [Switch](./Switch.md) | atom | Inputs | 42 | approved | 2026-11-23 | 2026-11-23 |
| [Tag](./Tag.md) | atom | Data Display | 315 | approved | 2026-11-25 | 2026-11-25 |
| [Textarea](./Textarea.md) | atom | Inputs | 36 | approved | 2026-11-23 | 2026-11-23 |
| [Tooltip](./Tooltip.md) | atom | Overlay | 12 | approved | 2026-11-26 | 2026-11-26 |
| [Accordion](./Accordion.md) | molecule | Overlay | 2 | approved | 2026-12-02 | 2026-12-02 |
| [Alert](./Alert.md) | molecule | Feedback | 45 | approved | 2026-11-28 | 2026-11-28 |
| [AvatarGroup](./AvatarGroup.md) | molecule | Data Display | 8 | approved | 2026-11-27 | 2026-11-27 |
| [Breadcrumb](./Breadcrumb.md) | molecule | Navigation | 36 | approved | 2026-11-27 | 2026-11-27 |
| [ButtonGroup](./ButtonGroup.md) | molecule | Inputs | 120 | approved | 2026-11-27 | 2026-11-27 |
| [Calendar](./Calendar.md) | molecule | Inputs | 8 | approved | 2026-12-03 | 2026-12-03 |
| [Card](./Card.md) | molecule | Data Display | 72 | approved | 2026-11-22 | 2026-11-23 |
| [CodeBlock](./CodeBlock.md) | molecule | Typography | 12 | approved | 2026-12-03 | 2026-12-03 |
| [DescriptionList](./DescriptionList.md) | molecule | Data Display | 2 | approved | 2026-12-02 | 2026-12-02 |
| [EditableText](./EditableText.md) | molecule | Inputs | 54 | approved | 2026-11-29 | 2026-11-29 |
| [EmptyState](./EmptyState.md) | molecule | Data Display | 6 | approved | 2026-11-28 | 2026-11-28 |
| [FieldGroup](./FieldGroup.md) | molecule | Inputs | 54 | approved | 2026-11-28 | 2026-11-28 |
| [FormField](./FormField.md) | molecule | Inputs | 9 | approved | 2026-11-28 | 2026-11-28 |
| [HoverCard](./HoverCard.md) | molecule | Overlay | 36 | approved | 2026-12-02 | 2026-12-02 |
| [List](./List.md) | molecule | Typography | 3 | approved | 2026-11-27 | 2026-11-27 |
| [NumberInput](./NumberInput.md) | molecule | Inputs | 66 | approved | 2026-11-28 | 2026-11-28 |
| [PageHeader](./PageHeader.md) | molecule | Layout | 6 | approved | 2026-11-28 | 2026-11-28 |
| [Pagination](./Pagination.md) | molecule | Data Display | 32 | approved | 2026-12-02 | 2026-12-02 |
| [PasswordInput](./PasswordInput.md) | molecule | Inputs | 72 | approved | 2026-11-28 | 2026-11-28 |
| [PinInput](./PinInput.md) | molecule | Inputs | 72 | approved | 2026-11-29 | 2026-11-29 |
| [Popover](./Popover.md) | molecule | Overlay | 12 | approved | 2026-12-01 | 2026-12-01 |
| [RangeSlider](./RangeSlider.md) | molecule | Inputs | 36 | approved | 2026-11-29 | 2026-11-29 |
| [RatingInput](./RatingInput.md) | molecule | Inputs | 144 | approved | 2026-11-29 | 2026-11-29 |
| [SearchInput](./SearchInput.md) | molecule | Inputs | 72 | approved | 2026-11-28 | 2026-11-28 |
| [Select](./Select.md) | molecule | Inputs | 60 | approved | 2026-11-28 | 2026-11-28 |
| [Slider](./Slider.md) | molecule | Inputs | 36 | approved | 2026-11-29 | 2026-11-29 |
| [Stat](./Stat.md) | molecule | Data Display | 108 | approved | 2026-11-28 | 2026-11-28 |
| [Table](./Table.md) | molecule | Data Display | 21 | approved | 2026-12-02 | 2026-12-02 |
| [TableOfContents](./TableOfContents.md) | molecule | Navigation | 15 | approved | 2026-12-02 | 2026-12-02 |
| [TableToolbar](./TableToolbar.md) | molecule | Data Display | 10 | approved | 2026-12-02 | 2026-12-02 |
| [Tabs](./Tabs.md) | molecule | Navigation | 63 | approved | 2026-12-02 | 2026-12-02 |
| [TagsInput](./TagsInput.md) | molecule | Inputs | 24 | approved | 2026-11-28 | 2026-11-28 |
| [TimePicker](./TimePicker.md) | molecule | Inputs | 144 | approved | 2026-12-03 | 2026-12-03 |
| [ToggleGroup](./ToggleGroup.md) | molecule | Inputs | 96 | approved | 2026-11-29 | 2026-11-29 |
| [Toolbar](./Toolbar.md) | molecule | Inputs | 6 | approved | 2026-11-30 | 2026-11-30 |
| [AlertDialog](./AlertDialog.md) | organism | Overlay | 4 | approved | 2026-12-05 | 2026-12-05 |
| [Carousel](./Carousel.md) | organism | Media | 43 | approved | 2026-12-06 | 2026-12-06 |
| [ColorPicker](./ColorPicker.md) | organism | Inputs | 39 | approved | 2026-12-06 | 2026-12-06 |
| [Combobox](./Combobox.md) | organism | Inputs | 81 | approved | 2026-12-05 | 2026-12-05 |
| [CommandPalette](./CommandPalette.md) | organism | Navigation | 17 | approved | 2026-12-05 | 2026-12-05 |
| [DataTable](./DataTable.md) | organism | Data Display | 59 | approved | 2026-12-08 | 2026-12-08 |
| [DatePicker](./DatePicker.md) | organism | Inputs | 36 | approved | 2026-12-06 | 2026-12-06 |
| [Dialog](./Dialog.md) | organism | Overlay | 3 | approved | 2026-12-05 | 2026-12-05 |
| [Drawer](./Drawer.md) | organism | Overlay | 4 | approved | 2026-12-05 | 2026-12-05 |
| [EditorTabs](./EditorTabs.md) | organism | Navigation | 84 | approved | 2026-12-07 | 2026-12-07 |
| [FileUpload](./FileUpload.md) | organism | Inputs | 22 | approved | 2026-12-06 | 2026-12-06 |
| [ImageViewer](./ImageViewer.md) | organism | Media | 15 | approved | 2026-12-07 | 2026-12-07 |
| [Menu](./Menu.md) | organism | Navigation | 126 | approved | 2026-12-05 | 2026-12-05 |
| [Menubar](./Menubar.md) | organism | Navigation | 96 | approved | 2026-12-07 | 2026-12-07 |
| [MultiSelect](./MultiSelect.md) | organism | Inputs | 32 | approved | 2026-12-05 | 2026-12-05 |
| [Navbar](./Navbar.md) | organism | Navigation | 242 | approved | 2026-12-07 | 2026-12-07 |
| [NavigationMenu](./NavigationMenu.md) | organism | Navigation | 20 | approved | 2026-12-08 | 2026-12-08 |
| [Sidebar](./Sidebar.md) | organism | Navigation | 164 | approved | 2026-12-08 | 2026-12-08 |
| [Stepper](./Stepper.md) | organism | Navigation | 30 | approved | 2026-12-06 | 2026-12-06 |
| [Timeline](./Timeline.md) | organism | Data Display | 2 | approved | 2026-12-06 | 2026-12-06 |
| [Toast](./Toast.md) | organism | Feedback | 45 | approved | 2026-12-05 | 2026-12-05 |
| [Tour](./Tour.md) | organism | Overlay | 5 | approved | 2026-12-05 | 2026-12-05 |
| [Tree](./Tree.md) | organism | Data Display | 12 | approved | 2026-12-06 | 2026-12-06 |
<!-- figma-status:end -->

## Molecule build order (Phase 6)

Agreed with the maintainer 2026-11-27. The order is dependency first, then by how much each build teaches the next, so a review gate falls at the end of each batch rather than at each category page. Each plan (`/plan-figma-component`) confirms the component's dependencies before it is built, and a component that is not drawn in the Figma file yet is not started. FormField and FieldGroup are drawable in the counts but are the likeliest to turn out a recipe of drawn parts (as in [ADR-0250](../../adr/0250-five-molecules-are-not-drawn-and-are-recipes-built-from-drawn-parts-or-a-plain-frame-over-drawing-them-as-components.md)), which would need a new ADR, so decide that at their plan. All seven batches are built and approved (2026-12-03), which completes Phase 6; the status table above is the live list. Phase 7, the organisms, follows the order below.

| Batch | Components, in order | Why |
|---|---|---|
| A. Simple, atom-only | ButtonGroup, AvatarGroup, List, Breadcrumb, Alert, Stat, EmptyState, PageHeader | Sets the molecule pattern cheaply; Breadcrumb creates the Navigation page; PageHeader composes Breadcrumb and Button |
| B. Field family | FormField, FieldGroup, SearchInput, PasswordInput, NumberInput, Select, TagsInput, EditableText, PinInput | Shared dependencies (Input, FieldLabel, FieldHelperText, FieldError); FormField settles the wrapper pattern; Select is the first trigger-plus-open-list static state |
| C. Controls | Slider, RangeSlider, RatingInput, ToggleGroup, Toolbar | RangeSlider builds on Slider; Toolbar reuses ButtonGroup and ToggleGroup |
| D. Overlays | Popover, HoverCard, Accordion | Static open states |
| E. Data display | DescriptionList, Pagination, TableToolbar, Table | Pagination reuses ButtonGroup and IconButton; TableToolbar reuses SearchInput and ButtonGroup; Table last because it reuses the most |
| F. Navigation | Tabs, TableOfContents | |
| G. Heaviest | CodeBlock, TimePicker, Calendar | Likeliest to need new text styles (CodeBlock, the Roboto Mono stand-in) or a recorded variant-budget exception (Calendar); Calendar is needed later by DatePicker and DateRangePicker |

That is 34 molecules, and with Card the 35 drawable ones. Grid and the five not-drawn molecules (CheckboxGroup, RadioGroup, TimeRangePicker, ScrollArea, Splitter) are not in the list.

## Organism build order (Phase 7)

Agreed with the maintainer 2026-12-05, on the same principle as the molecules: dependency first, then by how much each build teaches the next, with a review gate at the end of each batch. Of the 27 organisms, 23 are drawn: `ContextMenu`, `ConfirmDialog`, `DateRangePicker` and `Form` are recipes from drawn parts ([ADR-0258](../../adr/0258-four-organisms-are-not-drawn-and-are-recipes-built-from-drawn-parts-over-drawing-them-as-components.md)). Seven are open containers, drawn for their own visuals with slots, public parts and starter examples ([ADR-0252](../../adr/0252-a-component-that-holds-other-components-in-the-users-own-arrangement-is-drawn-for-its-own-visuals-with-one-example-and-a-recipe-over-a-fixed-pre-composed-arrangement-or-no-drawing-at-all.md)): `Menu`, `Menubar`, `Navbar`, `NavigationMenu`, `Sidebar`, `Timeline` and `DataTable`; the other 16 have a fixed anatomy and are drawn in full. Each plan (`/plan-figma-component`) confirms the treatment and the dependencies before the component is built. Batch A is built and approved (2026-12-05); batch B, Menu, Combobox, MultiSelect and CommandPalette, is built and approved (2026-12-05), and batch C, starting with DatePicker, is next.

| Batch | Components, in order | Why |
|---|---|---|
| A. Overlay surfaces | Dialog, AlertDialog, Drawer, Toast, Tour | Dialog sets the scrim, the sections and the full-screen recipe for a phone; AlertDialog builds on Dialog's styles and completes the `ConfirmDialog` recipe; Drawer shares the overlay sections; Tour's card and spotlight reuse the scrim |
| B. Menus and option lists | Menu, Combobox, MultiSelect, CommandPalette | Menu is the first organism open container and sets the public parts (item, label, separator) Menubar, EditorTabs and DataTable reuse, and completes the `ContextMenu` recipe; Combobox follows Select's open list; MultiSelect builds on Combobox and TagsInput; CommandPalette is a Dialog with that list |
| C. Pickers and fields | DatePicker, ColorPicker, FileUpload | DatePicker reuses Calendar and Popover and completes the `DateRangePicker` recipe; ColorPicker has the most custom drawing; FileUpload gets a public item part |
| D. Progress and display | Stepper, Timeline, Tree | Stepper is pre-composed with exposed steps, as Tabs is; Timeline is an open container with a public item part; Tree is built from a hidden row part and exposes none ([ADR-0255](../../adr/0255-a-pre-composed-component-with-dozens-of-nested-instances-exposes-none-and-says-to-select-them-over-exposing-every-child.md)) |
| E. Media | Carousel, ImageViewer | Carousel's slides are a slot; ImageViewer is a static open state on the dark stage |
| F. Navigation | EditorTabs, Menubar, Navbar, NavigationMenu, Sidebar | EditorTabs and Menubar reuse Tabs and Menu; Navbar sets the shell pattern, its phone layout reusing Drawer; NavigationMenu sits in a Navbar; Sidebar last, for its rail, collapsed state and phone Drawer |
| G. Heaviest | DataTable | Reuses the most (Table, TableToolbar, Pagination, Menu, Checkbox, EmptyState); likeliest to need a recorded variant-budget exception, and exposes only the Checkbox of its select cell and heading |

## What a component's file holds

Copy this outline for a new component, and keep each part short:

- **What is drawn:** the set's properties and the size of the matrix, in a sentence or two (the table is in the map).
- **Decisions:** each choice that is not the plain reading of the rules, with the reason.
- **Differences from the code:** the same as `deviations` in the map, with the reason for each.
- **Not drawn:** states, props and variants left out, and why.
- **Review:** the date of each review and what it changed, newest first, and any finding still open.
