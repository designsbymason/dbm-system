# @dbm-system/components

## 0.6.0

### Minor Changes

- 1c28fcb: Accessibility fixes, most of them for screen readers, high contrast, long words and large text.
  
  - **Menus open with VoiceOver's press.** `Menu`, `Menubar` and `Navbar.Group` now open on a click that comes with no pointer or key event, which is also what a voice command and `element.click()` send.
  - **A `Toast` raised as a dialog closes is read out.** It appears at once and is announced when the dialog has gone. One raised over a dialog that stays open is read too. If you delayed the toast to work around this, you can stop.
  - **`ref.focus()` works on every form control.** On `Calendar`, `CheckboxGroup`, `ColorPicker`, `DatePicker`, `DateRangePicker`, `EditableText`, `FileUpload`, `RangeSlider`, `RatingInput`, `Slider`, `TimePicker` and `TimeRangePicker` it goes to the first part a person would use, so React Hook Form can focus a field that is wrong. The `ref` still holds the same element.
  - **The selected item shows in high contrast** in `Radio`, `Tabs`, `EditorTabs` and `Pagination`.
  - **A word longer than the line breaks** instead of running off a phone's screen, in the components that show text, among them `Card`, `Alert`, `Accordion`, `Checkbox`, `Radio`, the form field parts, `Popover`, `Tooltip`, `Dialog`, `Drawer`, `Timeline` and `Navbar.Brand`.
  - **`Sidebar` labels are no longer cut** when text is enlarged.
  - **`Calendar`'s focus ring is drawn another way**, so that VoiceOver reads each date. It looks the same.
  - **`CommandPalette`, and any dialog that opens on a text field, no longer opens in silence** when a keyboard shortcut opens it. `Dialog`, `AlertDialog` and `Drawer` take focus themselves, then pass it straight to the control that had it before, so a `focusin` listener hears one more event. `CommandPalette` points at a command once the person types or moves.
  - **Tab works in Safari after a `Tour` or a dialog that opened with the page** closes. It starts from the top of the page.
  
  New: `Tabs.List` takes `labels` for its scroll buttons, and `TableToolbar.Filters` takes `labels.close`.
  
  `AppShell.Sidebar` is now a region named "Sidebar", so what surrounds the navigation is in a landmark. Translate the name with `labels.region`. A test that finds regions by role will find this one too.
- 6e2600b: **Breaking: `loading` is now `isLoading`, and `error` on a list is now `hasLoadError`.** Every component now uses the same word for the same thing. Only the names change: the behaviour and the look are the same.
  
  | Where | Before | After |
  |---|---|---|
  | `Switch`, `Combobox`, `MultiSelect`, `CommandPalette`, `DataTable`, `Table.Body`, `TableToolbar.Summary`, `Timeline`, `Toast`, `Tree` | `loading` | `isLoading` |
  | `toast({ ... })` and `update(id, { ... })` | `loading: true` | `isLoading: true` |
  | `Combobox`, `MultiSelect`, `CommandPalette` | `error` | `hasLoadError` |
  
  **To upgrade:** run your type check and rename what it reports. In a JavaScript app, look in the browser console: in development each component given an old name says the new one.
  
  **Leave these as they are:** `loading` on `Image` and `Avatar`, `toast.promise({ loading, success, error })`, `labels.loading` and `labels.error`, and `loadingRows`, `loadingCount`, `loadingIds` and `loadingLabel`. `hasError` still marks a field as invalid.
- e7d6ed6: Fields line up with buttons in every browser, and labels and text have a few more options.
  
  - **Every one-line field is as tall as a `Button` of its size in Firefox and Safari**, where fields were up to 6px taller. A `date` or `time` `Input` was also too tall in Chrome. If you corrected this with your own CSS, you can remove it.
  - **Tall letters are no longer cut off** in a text field in Chrome, such as Å or a Thai vowel mark.
  - **An empty `Select` keeps its height** when it has no value and no `placeholder`.
  - **`Navbar` puts its actions and menu button at the end** once centred or end-aligned links have collapsed into the menu.
  - **A `TableOfContents` entry has a background on hover**, as the other navigation does.
  - New: `Text` and `Heading` take `fontFamily="mono"` and `color="brand"`.
  - New: `Tag` and `Badge` take `rounded`. It is `true` by default, and `rounded={false}` gives small corners.
- 02eabcb: The manifest tells an agent more, and the MCP server finds more. Nothing was removed or renamed.
  
  - Each component's file defines the types its props name, in `types`: every field of `DataTableColumn`, `TourStep` or `DialogLabels`, with its type, default and description.
  - Allowed values inside `Responsive<…>` are listed. `"valueType": "number"` says the listed values are numbers, so `level` takes `2` and not `"2"`.
  - `keywords` holds other words for a component. A search for "snackbar", "modal", "chip" or "data grid", or a plural, finds the right one, and a search that finds nothing says what to do next.
  - `dbm_get_component` takes `type`, and a part's full name such as `Navbar.Link`. `dbm_get_tokens` takes a token as `color.bg.brand`. A category, group or component that does not exist is an error that lists the valid ones, not an empty list.
  - Every example compiles, and a check keeps it so.
  - `Tour`'s entry in the Figma map names values and props that exist.
  - The descriptions of `Slider`'s `id` and `data-testid` say they are on the thumb, and those of `Button`'s and `IconButton`'s `variant` say `tertiary` is the quietest.
- 2f5644f: **Breaking:** the token `--dbm-bg-canvas` is renamed `--dbm-bg-preview`. It is the fill behind a component demo, and its old name read like the page's background, which is `--dbm-bg-surface`.
  
  To upgrade, search your code for `--dbm-bg-canvas`. Where it colours a page, use `--dbm-bg-surface`. Anywhere else, use `--dbm-bg-preview`, which has the same values.
  
  Also in this release:
  
  - New: `@dbm-system/components/base.css`, optional styles for the page itself (no margin, and the theme's background, text colour and font). Without them a dark theme leaves the page white. Import it beside `styles.css`; any rule of yours for `body` wins over it.
  - `ThemeProvider` with `mode="system"` no longer fades from light to dark when the page loads. The guides now show a small script that avoids the flash of light altogether.
  - `tokens.json` says what `--dbm-bg-surface` and `--dbm-bg-preview` are for.
  - The setup guides are corrected for Next.js, Astro and right-to-left pages, and a new guide covers unit tests in jsdom.
- 94e93de: A brand of your own, in one CSS file.
  
  - **New: `@dbm-system/tokens/css/custom-theme.css`** holds the shared tokens and a default for every theme token, light and dark. Import it and set only what differs, about a dozen tokens. The new guide, "Create your own theme", has an example and the contrast to check.
  - **`ThemeProvider` takes any `brand` name** and still suggests `purple` and `emerald`. In TypeScript, `useTheme().brand` can now be any string: code that passes it to something typed `"purple" | "emerald"` needs a check.
  - **A dark theme can have any name.** Shadows, the edge of an elevated `Card` and the browser's scrollbars depended on a name ending in `-dark`. Each theme now sets them: `--dbm-shadow-xs` to `--dbm-shadow-xl`, `--dbm-border-raised` and `--dbm-color-scheme`. The shipped themes look the same. A dark theme of your own whose name does not end in `-dark` needs these tokens added.
  - **A theme copied from an older version keeps working.** A theme token it does not know has a fallback, so a link in a selected table row keeps its colour.
  - **Nested `ThemeProvider`s show the innermost theme**, whichever mounts or changes first, and hand back the outer one's current theme.
  - **`CodeBlock` uses the mono font token**, as `Code` and `Kbd` do.
  - A theme may set the font families and corner radii; the guide lists which.

### Patch Changes

- 02eabcb: Each package ships its `CHANGELOG.md`, so you, or an agent doing an upgrade, can read what changed and how to migrate without leaving the project.
- ce35ac9: `AGENTS.md` now names the exceptions to its two general rules. For `size`, it lists the components with fewer steps, another default or a scale of their own. For state, it says that text fields take the native `onChange`, and that `Checkbox`, `Radio`, `Switch` and the menus' `CheckboxItem` take `checked`, `defaultChecked` and `onCheckedChange`.
  
  The README says the components are built to meet WCAG 2.2 AA and links to the known exceptions, instead of stating it as achieved.
- 2f82e41: Lighter pages in Next.js and Astro, and a smaller package.
  
  - **New: every component has a path of its own**, such as `@dbm-system/components/Button`. Use it in a Next.js server file and for an Astro component with a `client:` directive. There the main import made a page download components it did not use: a Next.js page with one `Button` could carry 121 KB of gzipped JavaScript and now carries 4 KB, and Astro sent the whole library. Everywhere else keep `import { Button } from "@dbm-system/components"`, which is unchanged. The Frameworks guide has a table of which to use.
  - **The package is 18 MB on disk instead of 25 MB.** It no longer ships source maps for the CommonJS file and the stylesheet.
  - **`Select` warns in development when it opens with more than 500 options.** It draws them all, which is slow on a phone. Use `Combobox` for more than about 100.
  - The docs state the stylesheet's size: about 67 KB gzipped, whichever components you use.
  - The Icons guide and the icons README say how much a Next.js page downloads when server files use many icons, and how to keep it small.
- c059bf2: Icons work everywhere the components do. A Next.js server file can import an icon, render it and pass it as a prop (`<Button leadingIcon={PlusIcon}>`), `require()` loads both packages in Node instead of crashing, and TypeScript finds every icon under `nodenext` and `node16`. Every name is still there, and app bundles don't grow. The installed package is larger (about 8 MB), because its CommonJS file now includes Phosphor. If you re-exported icons from a `"use client"` file to work around this, you can import them directly again.
- c159012: The examples in the types, the manifest and the Figma map use invented names. The app is "dbM" in the `AppShell` and `PageShell` examples, and `Blockquote`'s example no longer misquotes a real person. No component changed.
- 3460c5e: Pickers work inside a `Dialog` or a `Drawer` again in a new install. Since 17 December 2026 a new install got two versions of some shared Radix packages, so `Combobox`, `MultiSelect`, `DatePicker`, `ColorPicker` and `Popover` could not be used there, `Select` could not be used with the keyboard, and Escape closed the whole dialog. Every Radix dependency is now an exact version. If you pinned `@radix-ui` packages in your own `overrides` to work around this, you can remove them.
- 6e2600b: Parts work in Next.js server files, and types that fit more apps.
  
  - **New: every part has a name of its own**, such as `CardHeader` for `Card.Header`. Use it in a Next.js server file, where `Card.Header` fails with "Element type is invalid". Everywhere else both names work and are the same component. The Frameworks guide has an example.
  - **A component with parts looks the same from a server file as from a client file.** `Navbar`, `Splitter`, `Stepper`, `Timeline`, `Carousel` and others look for their own parts, and could not find them there.
  - **`Link` and `Breadcrumb.Link` need no `href` with `asChild`**, since the router's link inside holds the address: `<Link asChild><RouterLink to="/docs">Docs</RouterLink></Link>`. Without `asChild`, `href` is still required.
  - **The types pass with `exactOptionalPropertyTypes` and library checking on.** `AppShell`, `PageShell` and `PageHeader` failed.
  - The component manifest gives each part's own name, and the MCP server finds a part by either name.
- ec3bb62: The time and date pickers read what you type correctly.
  
  - **`TimePicker` and `TimeRangePicker` no longer lose a digit.** Typing `130` in a 12-hour field gives 01:30; it gave 01:00.
  - **All four read digits written with an input method once.** Composing `12` could give 11 in the first segment and more digits in the next.
  - **`DatePicker` and `DateRangePicker` clear a segment when a phone keyboard deletes it without a key press, or with Cut.** They ignored both.
  - **Date segments are at least 24 by 24 pixels**, as time segments are, so a date field is a few pixels wider at sizes `xs` to `md`.
  - **`DateRangePicker`'s dash** dims with a disabled pair and goes with the end date where the pair wraps. With `showPicker={false}` there is no empty status region.
  - **Escape closes `TimeRangePicker`'s shared panel from the end time too.** With `openOnFocus` and a half-typed end time, it stayed open.
- 4d80f6a: `PinInput` keeps every character you type.
  
  - **Characters typed right after the field gets focus are no longer lost**, which made automated sign-in tests fail now and then.
  - **A code typed with an input method is written once.** Full-width digits from a Japanese keyboard could come out doubled.
  - **Backspace goes back a cell each time.** In the middle of a code, a second press used to delete the character after.
  - **Shift with Left or Home selects to the left in Firefox**, as it did in other browsers.
  - An emoji works as a `placeholder`.
- 9c3e0b3: A responsive value affects only the component it is set on. A `Stack`, `Grid`, `GridItem`, `List`, `Container`, `Bleed`, `DescriptionList` or `Divider` nested inside another of its kind used to take the outer one's responsive values over its own, so a column inside a row that stacks on phones became a row too. A nested `Grid` or `GridItem` that left a prop unset also took the outer one's plain value, and so did a responsive value with no `base`. If a layout of yours relied on that, set the prop on the inner component. If you repeated a value at every breakpoint to work around it, you can go back to the plain value.
- 8d4d9f1: Right-to-left, digits and translation.
  
  - **Right-to-left follows `dir` in every build.** In an app built with Vite 8 or Next.js 16, arrows, sliders, switches, fades and drawers mirrored by the page's `lang` and not by `dir`, so an English page with `dir="rtl"` was half mirrored. They now follow the nearest `dir`.
  - **A full-screen `Dialog` and `ImageViewer` keep clear of a phone's notch in right-to-left pages.** On a phone held sideways, the space for the notch was on the wrong side.
  - **`PinInput` takes digits of any script.** Arabic, Persian and full-width digits, typed or pasted, are written as 0 to 9 in the field and in the value. A character rewritten in the middle of a full code no longer sends the caret to the end.
  - **New: `LabelsProvider`** translates the words components write themselves, once for the whole app: `<LabelsProvider labels={{ Dialog: { close: "Fermer" } }} formatNumber={format}>`. The parts inside a component follow, such as the calendar in a `DatePicker`. A component's own `labels` and `formatNumber` still win. See the new guide, "Translate your app".
- 177d8f6: Works with Tailwind 4, under a strict content security policy, and in forms without JavaScript.
  
  - **New: `@dbm-system/components/styles.layer.css`**, for Tailwind 4. Import it in place of `styles.css` and a class such as `bg-red-500` on a component wins. `styles.css` is unchanged and stays the one to use with Tailwind 3 or plain CSS.
  - **`base.css` gives way to a utility class on `<body>`.**
  - **Under `style-src 'self'`** the page no longer scrolls behind an open dialog, and `ScrollArea` and the `Select` list no longer show the browser's scrollbar. The Frameworks guide has a full policy.
  - **`Select`, `Slider` and `RangeSlider` send their value from a form with JavaScript off**, or sent before it has loaded. A required `Select` with a value no longer stops such a form.
  - **A `disabled` `Slider` or `RangeSlider` no longer sends its value with the form**, as a native disabled field does not. If your server relied on it, send the value in a hidden input of your own.

## 0.5.0

### Minor Changes

- 2db0d67: A `Toast` with an action now stays until the action is used or it is dismissed, instead of closing after the provider's `duration` (WCAG 2.2, 2.2.1). Give the toast a `duration` of its own to time it. Such a toast always has a dismiss button. If your code commits work when an undo toast closes with the reason `timeout`, that no longer happens by default: handle the other reasons, or give the toast a `duration`. Also fixed: changing an open toast to `duration: null` now stops it closing.
- aa62f8c: `Button` and `IconButton`:
  
  - A loading button keeps keyboard focus: it is marked `aria-disabled` and ignores presses, instead of being natively disabled. A test or selector that relied on `:disabled` while loading needs `aria-disabled`. `Form.Submit` keeps focus while it saves, and a loading `Toolbar` item stays in the arrow-key order.
  - A middle click no longer opens a disabled or loading `asChild` link.
  
  `Button` also:
  
  - Loading no longer changes its size. A button with a `loadingText` is now always as wide as the wider of its two labels, so it may be wider at rest than before.
  - A long label wraps instead of overflowing.
  - Every variant has an outline in forced colours.
- 19b7d28: Link, coloured and tertiary text in a hovered or selected `Table` row, or a hovered or pressed interactive `Card`, now takes a stronger colour, so it keeps a contrast of at least 4.5:1. Six new tokens, `text.link-strong`, `brand-strong`, `danger-strong`, `warning-strong`, `success-strong` and `info-strong`, are there for your own highlight styles.
- 073a33e: `Indicators`:
  
  - `dots` and `bars` now show in forced colours.
  - Right to left (the new typed `dir` prop, or a `DirectionProvider`), ArrowLeft is the next dot, and `Carousel`'s indicators follow the carousel's direction. `dir` now takes only `"ltr"` or `"rtl"`, and `Carousel.Indicators` no longer takes it.
  - Arrow, Home and End keys held with Alt, Control or Command are left to the browser.
  - `aria-labelledby` is documented.
  - The documentation now says that every step is a 24 by 24 px target, and that `className` and `style` go on the group of dots.
- f4a61c1: `Menubar.Action` with `asChild` now draws the element you give it like the other buttons in the bar, with its `icon` and `trailing` content; before, a link kept the browser's own colour (too low a contrast in dark themes). An element with its own styling gets the bar's on top. A `disabledReason` on an `asChild` `Menubar.Action` or `Menubar.Trigger` is now read as its description. A `disabled` `asChild` action no longer follows its link when clicked.
- dbd1a6e: `Switch`:
  
  - The track, thumb, state and error ring now show in forced colours.
  - A `loading` switch keeps keyboard focus: it is marked `aria-disabled` and ignores presses, instead of being natively disabled. A test or selector that relied on `:disabled` while loading needs `aria-disabled`, and a loading switch's value is now submitted with its form.
  - The `xs` size takes presses across 24px.
  - A long unbroken label wraps instead of widening the page.

### Patch Changes

- ea8f2ad: `AGENTS.md` has a new "Accessibility" section: what the components handle and what an app still has to do to meet WCAG 2.2 AA. The README names that version.
- 23fb1d5: AppShell fixes:
  
  - A controlled `collapsed` the app doesn't take at once no longer swallows later presses.
  - `persistKey` stores only what is uncontrolled, as documented.
  - A stored or passed sidebar width is kept within `minWidth` and `maxWidth`, and a limit in a unit other than `rem` or `px` warns in development.
  - `onSidebarWidthChange` is called only when the width changes.
  - The resize handle's target no longer covers the sidebar's scrollbar.
  - A double press that resets the width now says so (new `resizeReset` label).
  - `useAppShell().asideOpen` stays `false` with `asideCollapseBelow="never"`.
- 5e83af1: Pointer targets under 24px are now at least 24 by 24 (WCAG 2.2, 2.5.8). `NumberInput`'s steppers sit side by side. `TimePicker` segments and the `Tabs` and `EditorTabs` scroll buttons are larger. `Indicators` steps stand further apart and may wrap (a `Carousel` with previous and next buttons keeps them close). A half-step `RatingInput` that can be edited is wider.
- bf275aa: Fixes to `Card`:
  
  - A link or control placed directly in `Card.Media` shows its focus ring inside the media, where it was clipped before.
  - In a narrow card, `Card.Header`'s action moves under the title instead of squeezing the title or being cut off.
  - Links in a tinted (`tone`) header use the stronger link colour, so they reach 4.5:1.
- 073a33e: `Carousel` fixes. On a phone, where the buttons are left out by default, the dots now have 24px targets. In a looping carousel the slide drawn past the end can be pressed and read. A mouse wheel over a horizontal carousel scrolls the page again. A drag released outside the track no longer sticks, and a held button released elsewhere no longer swallows the next key press. `labels` gains `roleDescription` and `slideRoleDescription`, and `onPointerEnter`/`onPointerLeave` are now on the root element.
- a6a5e3b: The edges of form controls now meet WCAG 2.2 AA non-text contrast. `Input`, `Textarea`, `Select`, `TagsInput`, `PinInput`, `TimePicker`, `DatePicker`, `ColorPicker` and everything built on them draw `border.neutral-strong` at rest and `border.strong` on hover, and the outlined and solid `ToggleGroup` items draw `border.neutral-strong`. The fields look heavier than before.
- b1ec7bf: ColorPicker:
  
  - A `disabled` `fieldset` now switches the whole field off: it looks disabled, an open panel closes, and an inline picker's area and sliders are locked.
  - The floating panel is held to the room on the screen and scrolls, and keyboard focus on the area brings the whole area into view.
  - A value typed into a hex or channel field is committed (`onValueCommit`, recent colors) on Enter or on leaving the field, no longer on every keystroke.
  - `transparent` is no longer read as black when `alpha` is off; it is treated as not a color.
  - Escape on typed text puts the color back without closing a surrounding dialog.
  - A key step on the hue or opacity slider reports `onValueChange` once.
  - The format switch's names stay on one line.
  - An app's own `setCustomValidity` message is no longer erased.
  - A read-only area is announced as read only, and keyboard focus on the chosen swatch shows in forced colours.
- f99ec9c: Fixes to `DataTable`, `Table` and `ContextMenu`:
  
  - Choosing an action in a row's own menu no longer also fires `DataTable`'s `onRowClick`.
  - `ContextMenu.Trigger` ignores a right-click, long press or open key in a panel portaled from inside its area (a row's menu, a dialog), so a second menu no longer opens over it.
  - A column heading that is an icon is named by its `headerLabel`.
  - Keyboard focus is never left hidden under a pinned header: `Table` with `stickyHeader` scrolls the focused control out from under it.
  - `DataTable` draws missing `data` or `columns` as empty, with a development warning, instead of crashing.
  - A column's resize handle says its width in pixels to a screen reader, through the new `labels.resizeValue`.
- 963c74b: `DatePicker` and `DateRangePicker` fixes. In a disabled `fieldset` the fields look disabled and an open calendar closes.
  The calendar panel is no taller than the room beside the field, and scrolls on a short screen. A whole date written as the
  value is (`2026-10-03`) and pasted or autofilled at once now fills the field with that date, whatever the field's order.
  Choosing by month, a change of year is announced. On `DateRangePicker`, a read-only pair has no calendar button, a form
  reset or a clear no longer moves focus to the start when `autoFocus` is set, and with `commitOn` the held range is
  reported before `onBlur`.
- 02c594b: `DescriptionList.Item`'s `className` and `style` docs say a background, padding or border has no visible effect while `alignedDetails` is on, because the item draws no box.
- ddef6b7: `EditableText`: Escape no longer cancels the edit while an input method is composing text.
- 45a2602: - `SearchInput`: `Escape` no longer clears a read-only field.
  - `PasswordInput` takes `labels` with `show` and `hide`, to translate the toggle's names.
  - `TimePicker` and `TimeRangePicker`: in a `Dialog`, `Escape` on a part-typed time puts it back before it closes the dialog.
  - `ColorPicker`: a disabled inline picker's color area is dimmed.
  - `SearchInput` takes `labels`, to translate the clear button's name.
- eb6c7f9: Field fixes. In forced colors, `ToggleGroup` marks the pressed item, and `Select` marks the highlighted and disabled
  options. A form reset now restores `TagsInput`, `PinInput`, `DatePicker`, `DateRangePicker` and `ColorPicker`, and `Input` and `Textarea`
  update their character count, clear button and height with it. `Textarea`'s clear button is disabled while the field
  is disabled or read-only, and a read-only `DatePicker` has no calendar button, as its docs say. Long values no longer
  spill out of `Select` or run under `ColorPicker`'s clear button, and in very narrow boxes `DatePicker` wraps its buttons
  and `PinInput` moves its reveal button to the next line.
- 48e370d: `Heading` ignores `trim` while `truncate` is set, so the clamp no longer cuts off the last line's letters. A `role` or `aria-level` passed to a native heading (no `as`) is now kept.
- c77c0d0: A loading `IconButton` keeps its size, captioned or not, and its spinner is now the size of its icon. In forced colours (high contrast) `IconButton` has an outline, shows its pressed and disabled states, and the spinners of `IconButton`, `Button` and `Spinner` are seen to turn. An `IconButton` rendered as a link no longer underlines its caption, and a captioned one keeps its caption inside in a crowded row.
- a12aeba: `Image` with a `width` wider than its container now shrinks to fit instead of overflowing it.
- c56a761: ImageViewer: a drag or swipe held still before it is let go no longer counts as a flick. A zoomed image stays where it was held instead of sliding on, and a short swipe held still no longer steps to another image or closes the viewer.
- 9a15b6d: ImageViewer fixes:
  
  - On short screens the buttons no longer cover each other: close stays in the top corner, and what does not fit under the arrows scrolls.
  - A loading or failed image can be swiped away from, and a press beside it closes the viewer.
  - "Try again" keeps focus in the viewer.
  - A load failure is announced.
  - The full screen button no longer has `aria-pressed` alongside its changing name.
  - A caption too long for its box can be scrolled by keyboard.
- 3788717: `Input` and `Textarea` review fixes.
  
  - An auto-resizing `Textarea` that appears hidden (a tab, a closed panel) is no longer 0px high, and it refits when its width or `size` changes. `EditableText` gets this too.
  - After an uncontrolled `onClear` empties the field through its `ref`, the clear button, the count and the height follow.
  - Pressing text inside a popover in an `Input`'s `prefix` or `suffix` no longer moves focus to the input and closes it.
  - A controlled field that refuses an edit no longer counts it.
  - `value={0}` shows the clear button (also in `NumberInput`), and a `null` value is drawn as an empty field instead of throwing.
  - A read-only field draws no clear button, where it drew a disabled one that looked enabled.
  - New `labels={{ clear }}` on both, and `clear` in `NumberInput`'s `labels`.
  - With `showCount`, the count is part of the field's description.
  - The clear button's hit area is at least 24px. `Textarea`'s button has its own column, so it covers neither the scrollbar nor the text, its focus ring is no longer clipped, and a one-row resizable box with it is a little taller, to keep it off the resize handle.
  - An `Input` shrinks inside a narrow row, long `prefix` or `suffix` text is cut short with an ellipsis, a disabled `fieldset` greys the box, and decorative slot icons follow forced colours.
- 7918189: `Heading` and `Text` now break a single word that is longer than the line, such as a long compound at a large size on a phone, instead of letting it run off the screen.
- 13524b8: `Menu`, `ContextMenu` and `Menubar`:
  
  - A disabled or pending link item (`asChild`) is no longer followed.
  - A radio item that is disabled with a reason, or pending, no longer changes the group's value.
  - `aria-label` on a `Menu.Content`, `Menubar.Content` or a `SubContent` now names the panel.
  - `SubTrigger` takes `description`, `trailing` and `disabledReason`.
- 13524b8: A menu item that is a router link (`asChild`, its handler calls `preventDefault`) now runs `onSelect` and closes the menu, in `Menu`, `ContextMenu` and `Menubar`. It used to leave the menu open over the new page.
- 9f9472b: `Menubar` fixes:
  
  - With `overflow="menu"` the first trigger is no longer faded on a bar that is not scrolled.
  - An item moved into "More" keeps what it had: an `asChild` link is the item itself (Enter and a click follow it), and handlers, `aria-label`, disabled reasons and trailing content are kept, including for a trigger wrapped in your own component.
  - `controller.open` and `hotkeys` no longer open a disabled trigger's menu.
  - "More" stays while its menu is open, and hands its focus to the first returning item when everything fits again.
  - The bar re-fits when an item's content or the bar's `surface` changes.
  - An `asChild` trigger draws its `icon` and `trailing` content.
- eb64eca: `MultiSelect`: a field inside a disabled `fieldset` can no longer be opened, changed or reordered; a form reset restores `defaultValue` and clears the typed text and message; "+N more" and "Show less" keep focus; a validity message the app sets itself is no longer cleared; and with `form`, `required` and `minSelected` are enforced for a form elsewhere in the page.
- 771a6dc: `NavigationMenu` takes `presentation="auto"`: a row while its items fit the menu's width, and the stacked list when they do not, so a horizontal menu no longer runs off a narrow screen. The default is still `mega`.
- cc68944: `NavigationMenu` fixes. A current link in a panel is now marked with `currentType="location"` too (so is a sub-section in `TableOfContents`' row). Split and stacked triggers pass `onFocus` and the pointer handlers on and call `onIntent`, and a split trigger's caret keeps its own `delayDuration`. A `panelSize="full"` panel under its own item no longer runs off the screen, and a vertical menu's centred or end panel no longer covers the triggers. `currentPath` now matches an `asChild` link's own `href`, a group's heading link and a linked featured block. A split caret whose label is not plain text is named from the text inside it.
  
  A group's heading is drawn in capitals, as `Menu` and `Sidebar` headings are.
- e765157: `NumberInput`:
  
  - What you type is no longer rewritten while you type it. "1.0" followed by "5" became 15, "007" became 7 and "1e3" became 1000.
  - The stepper keeps the value's decimals: 1.25 with a step of 0.5 gives 1.75, not 1.8.
  - A form reset puts an uncontrolled field back to its `defaultValue`.
  - On an empty field, increase now lands on `min` and decrease on `max`, where the first press used to go one step past it.
  - New `labels` prop (`increase`, `decrease`) to translate or name the stepper buttons.
  - The stepper's focus ring has rounded corners.
- c77c0d0: `PageHeader` stays inside a narrow screen: a long word in the title, the description or the facts now breaks, and several actions wrap onto more rows.
- c05aeac: `PasswordInput`: the show/hide toggle now has a hit area of at least 24px at every size (it was 20px at `xs`), and pressing it with a key keeps focus on the toggle so its new name is read out (a pointer press still returns focus to the field). `Input`: the character count (`showCount`) holds the width of its widest text and uses tabular figures, so the controls after it no longer move as the digits grow.
- fee584f: `Popover.Content` takes `labels` (`{ close }`) to name its close button in another language. The close button stays in view while tall content scrolls, and the built-in trigger is at least 24 by 24 pixels.
- 95f5532: `ProgressBar` takes a plain `aria-label` as its name (it was dropped, leaving the bar unnamed), and in forced colours the track has an edge and the fill is drawn in the selection colour instead of disappearing.
- 95f5532: `ProgressCircle` takes a plain `aria-label` as its name (it was dropped, leaving the ring unnamed), and in forced colours the ring is drawn in system colours instead of keeping its theme colours. `ProgressBar`'s value label now reserves room for `100%`, so the bar no longer resizes as the value gains a digit.
- a6a5e3b: `bg.canvas` is now `gray.50` in the light themes (was `gray.100`) and `gray.800` in the dark themes (was `gray.700`), so text, icons, focus rings and control edges placed on it meet WCAG 2.2 AA contrast. The canvas is now closer to the surface colour, and matches `bg.neutral-subtle`. The notes that said to keep brand, link or tertiary text off the canvas are gone.
- 0ff97c1: `RatingInput`: a form reset now restores an uncontrolled rating (and reports it through `onValueChange`), and no longer leaves a controlled one submitting a different value from the one drawn. A disabled read-only rating is not submitted. The default text alternative reads an average to one decimal. A long value name wraps.
  
  `Icon`: in forced colours a `tone` now gives way to the surrounding system text colour, so coloured icons keep their contrast.
- 9ca3158: Fixes for short screens, narrow screens, dialogs and disabled fieldsets:
  
  - `Popover.Content` is no taller than the room beside its trigger and scrolls inside (with no pointer arrow while it does), so the `TimePicker` and `TimeRangePicker` panels stay on a short screen.
  - In a `Dialog`, `Escape` on typed text no longer closes the dialog: `TagsInput`, `SearchInput`, `EditableText` and `MultiSelect` clear or cancel first, and `DatePicker` (with `DateRangePicker`) puts a part-typed date back. The next press closes the dialog.
  - A `fieldset` turned disabled closes the open list or panel of `Combobox`, `MultiSelect`, `Select`, `TimePicker` and `TimeRangePicker`, and the time pickers look disabled.
  - `Combobox` goes back to its starting value when its form is reset.
  - A long word no longer widens the page in a `DescriptionList` term, or in a `Heading` or `Text` that is alone in a row. They now have `max-inline-size: 100%`; a class of yours still wins.
  - `Tree` keeps room for names in deep rows on a narrow screen, and its arrow and check box are 24px targets at `xs`.
  - `ToggleGroup` breaks fewer words: a narrow spaced row takes more lines first, and full-width items have less side padding.
- b749f49: Fixes for reflow at 320px (WCAG 2.2, 1.4.10). A horizontal `Stepper` and a `Tree` no longer widen the page with their visually hidden text. A `Grid` `minChildWidth` wider than the grid now gives one column at the grid's width instead of overflowing. A long word in `DescriptionList` details breaks instead of sticking out. A `Stat.Trend` with no room beside its value drops below it (with `fitValue` the value still shrinks to one line).
- 1bc7075: A double click on a `Splitter` handle or a `DataTable` column resize handle now tells a screen reader what it did (pane collapsed or expanded, sizes or column width reset) in place of "Resize cancelled". New labels: `paneCollapsed`, `paneExpanded` and `sizesReset` on `Splitter`, `resizeReset` on `DataTable`.
- 35a57b4: Resizing and panning no longer need a drag (WCAG 2.2, 2.5.7). Click or tap a `Splitter` handle, a `DataTable` column handle or the `AppShell` sidebar handle to pick it up, then click or tap where it should go; Escape cancels. `labels` gains `resizePicked`, `resizePlaced` and `resizeCancelled` on all three. In a zoomed `ImageViewer`, a single tap brings that point to the middle, and no longer hides the controls while zoomed.
- 01c4e1a: `SearchInput`: Escape no longer clears the field while an input method is composing text, a debounced search calls the `onSearch` of the latest render instead of the one from the keystroke, and a `keydown` handler you pass runs first and can cancel Enter.
- 5b2678c: - `Switch`, `Checkbox`, `Radio`, `Tabs.Trigger` and `ToggleGroup.Item` keep their checked or selected look when wrapped in a `Tooltip` or another element that sets `data-state`.
  - `ToggleGroup`: a long label wraps inside a full-width, vertical or spaced group instead of spilling out, and a disabled `asChild` link no longer navigates.
  - `Select`: new `labels={{ clear }}` to name the clear button; the button has a 24px hit area at every size and gives way to the caret inside a disabled `fieldset`; a form reset restores `defaultValue`, leaves a controlled value alone without calling `onValueChange`, and does nothing when cancelled.
- 4f4315e: `Tree` shows the whole name of a row in a tooltip, on hover or when the row has focus, but only when the name is cut short with an
  ellipsis. `TimePicker` and `TimeRangePicker` wheels show three rows instead of five on a screen under 20rem high, so the panel fits
  without scrolling around a wheel.
- c9b7b77: `Slider` and `RangeSlider` now call `onValueChange` before `onValueCommit` on a key step, as they already did for a drag.
- 4c7d6cb: `Slider` and `RangeSlider` are disabled by a surrounding disabled `fieldset` (out of the tab order, dimmed, a key no longer moves them), and in forced colours the track has an edge and the fill is drawn in the selection colour instead of disappearing.
- dd7fbe3: Splitter fixes:
  
  - A handle picked up by a click or tap lands where the next one says, even if the page or a box was scrolled in between. The same applies to `DataTable` column resizing.
  - A handle's 24px target no longer covers the scrollbar of the pane before it, and stays inside the splitter beside a pane collapsed to nothing.
  - A pane's `style` can no longer replace the size the splitter gives it.
  - `onLayoutCommit` is called only when a gesture changed the layout.
  - A `defaultLayout` of the wrong length, and a size in a unit other than `%`, `px` or `rem`, now warn in development. Such a size is ignored (an `em` was read as pixels).
- a8096fd: `Stat`: the number steps down as the stat's own width falls below about four times its size, to a floor, so a short number such as
  `12,480` no longer spills out of a narrow tile. A stat is now the container its number is sized against, so in a row that gives its
  items no width of their own it needs one (`flex: 1`, a grid column or an `inline-size`).
- 5644a3e: `Stat`: long trend text wraps inside the stat; `fitValue` refits when the value's text gets wider on its own, such as when a web font loads; a `Stat.Trend` value that isn't a finite number draws nothing, and the default format no longer shows binary-arithmetic noise; `announce` says the label first; a `ghost` stat no longer draws a box in forced colours.
- aeb0c3a: `Stat`: the docs for `aria-label` and `aria-labelledby` now say to set `role` as well, since a plain `<div>` has no role that takes a name.
- 85d64dc: Fixes to `Table` (and so to `DataTable`):
  
  - Pinned columns that would take more than 60% of the table's width now scroll with the rest, so the columns between them can be read on a narrow screen. In `DataTable`, the selection, expand and actions columns count towards it.
  - A control focused from the keyboard is scrolled out from behind a pinned column.
  - Links and focus rings in a coloured (`tone`) header or caption take the header's text colour instead of being nearly invisible.
  - A pinned header of two or more rows keeps them one under another.
- fc178f5: `TagsInput`: a read-only field no longer accepts pasted tags; "+N more" and "Show less" keep focus; a disabled
  `fieldset` dims the field; a long refused value's message wraps; `overflow="collapse"` no longer logs a `Tag`
  warning; clearing is announced as "All tags removed" (new `labels.cleared`); the limit message says "1 tag".
  `MultiSelect`, which shares its styles, also dims in a disabled `fieldset` and wraps a long message.
  
  `PinInput`: a whole code pasted anywhere replaces what is there; a press released outside the field no longer
  makes the next Tab select every cell; a short `required` or converted code now fails form validation (new
  `labels.incomplete`); a disabled `fieldset` dims the field; a code too long for a narrow screen wraps.
- 77a8d76: `TimeRangePicker`'s dash now goes with the end field, so a range that wraps starts its second line with the dash instead of leaving it alone, and the dash dims when the range is disabled.
- 54fe986: `TimePicker`: a press on the field's padding or a colon no longer moves focus to a segment while a surrounding disabled fieldset disables the field.
- a9c31a8: TimePicker: unavailable rows are greyed in every looped copy and in forced colours; deleting on a phone keyboard that sends no key now empties the segment; a form reset restores `defaultValue`; the buttons move under the segments where the field is too narrow; a read-only field no longer shows the picker button.
- 9acf090: TimeRangePicker: a read-only or disabled range can no longer be changed through the shared picker, and a read-only one has no picker button; an invalid `step` or `secondStep` with `sharedPicker` no longer freezes the page; a form reset restores `defaultValue`; values held by the shared picker are reported before `onBlur`.
- 3f93f34: Toast fixes: Escape closes the newest toast again while "Clear all" is showing, including inside a dialog; a toast dismissed while it is still waiting its turn now gets its `onOpenChange` and `onOpenChangeComplete` calls; the toasts' region has the system's focus ring; and the component manifest no longer gives `Toast` a `duration` default, which is the provider's.
- 6a2b068: `ToggleGroup` takes `orientation="auto"`: a row while its items fit in the width the parent gives the group, a column when they do not, and a row again when they do. A server draws a row, and the parent needs a width of its own. The other values are unchanged.
- b451930: `ToggleGroup` with `orientation="auto"` measures its row again when a font finishes loading, and its docs say the parent must be able to be narrower than the row (a block, a `minmax(0, 1fr)` grid track, a flex item with `min-width: 0`), or the row always fits and the page scrolls sideways.
- 927df13: A scrolling `Toolbar` with every item disabled can now be focused, so the keyboard can scroll it.
- dbb688b: `Toolbar` fixes:
  
  - A scrolling bar with `align="center"` or `"end"` can be scrolled to its first items again; they were cut off out of reach.
  - `overflow="menu"`: a group holding a `Toolbar.Item`, a plain element or a `pinned` item now stays on the bar. Before, the first two disappeared and the pinned one moved into the menu.
  - `overflow="menu"`: an uncontrolled toggle (`defaultPressed`) shows its checked state in the menu, and a link drawn with `asChild` is listed by its text, with no link nested in the menu item.
  - `overflow="menu"`: focus on the "more" button moves to the last item, not the page, when everything fits again.
  - `overflow="wrap"`: a `Toolbar.Group` wraps its own items instead of spilling past the container. An attached group and a toggle group stay in one piece.
- a9c7a1c: `Tree`: Escape in a row's rename field now cancels the rename and leaves a surrounding `Dialog` open (a second Escape closes it), and a disabled row is drawn in the system's disabled colour in forced-colours mode.
- cdbb06e: An unchecked `Switch` and the inactive dots of `Indicators` (and `Carousel`) now meet WCAG 2.2 AA non-text contrast. `bg.track-strong` moves to gray.500 in light and gray.400 in dark, and the off `Switch` rests on it, with `bg.neutral` on hover.

## 0.4.1

### Patch Changes

- a647c3d: The component manifest, and so the MCP server and `AGENTS.md`, now give `Navbar` and `Sidebar` their real `variant` default, `outlined`. It read `ghost` before, because the default of the `variant` on `Navbar.MenuButton`, `Sidebar.Toggle` and `Sidebar.MenuButton` was taken for the bar's and the column's. Nothing changes in how the components look or behave.
- c97fd85: The components package now ships the Figma library's map as `@dbm-system/components/figma-map.json`: for each component drawn in Figma, which Figma property and value is which prop and value, what is not drawn and the recipe for it. The MCP server serves it with a new `dbm_get_figma_map` tool, so an agent building from a design made with the library reads it from the installed package. A component that is not in the map is not drawn.

## 0.4.0

### Minor Changes

- cdfad73: `ImageViewer` draws a compact layout on a phone. Below a width of its own (the new `compactBelow`, `"sm"` by default, `"md"`, `"lg"` or `"never"`; it follows the viewer's own width, so an `inline` viewer in a narrow box is compact too) the controls float over a picture that fills the viewer: the counter, the slideshow button and close in a bar above it, the zoom, turn and full screen buttons in a bar below it, and the rest (actual size, the other turn, flip and `actions`) in a row a new "more" button opens (`labels.moreControls`, "More tools"). A short viewer, such as a phone on its side, floats its controls over the picture whatever the width. The buttons are drawn for both layouts and one is shown, so `actions` is mounted twice (the second time while the row is open): give nothing in it an `id`. The default of `tapToToggleControls` is now `"auto"`, which hides the floating controls on a tap on a touch screen; pass `false` to keep the old behaviour. The wide layout is unchanged.

## 0.3.2

### Patch Changes

- 3f04063: `Avatar`: the `role`, `aria-disabled` and native `disabled` it works out can no longer be replaced by props of the same name (a `role="presentation"` used to drop an avatar's name, and `aria-disabled={false}` re-enabled a disabled link avatar). A plain avatar with no name, or one that is not disabled, still takes a `role` or `aria-disabled` you pass. Nothing else changes.
- 34a8fb8: `Avatar`: the initials of a hovered interactive `colorful` avatar in the `danger`, `warning` or `info` family now hold 4.5:1 on their hover fill in the light themes (they were 4.44:1, 4.2:1 and 4.15:1), using the `text.danger-hover`, `text.warning-hover` and `text.info-hover` tokens `Tag` already uses. Only those three hover states change, in the light themes; the dark themes, the brand and success families and every resting state are as they were. The three tokens' descriptions now name the avatar as well as the tag.

## 0.3.1

### Patch Changes

- c385186: `Tag`: fixes three defects and shortens a long label. A same-named prop (`role`, `tabIndex`, `aria-pressed`, `aria-disabled`, `aria-keyshortcuts`) no longer replaces what the tag computes, and a caller's `onKeyDown` no longer stops Enter and Space activating an interactive tag (it runs first and can claim a key with `preventDefault()`). The remove button's default name is "Remove" plus the plain text of the label, where `Status: {value}` gave "Remove Status: ,Active" and an element gave a name built from the object's string form, and an empty `removeLabel` now means the default instead of a blank name. A label wider than the room the tag is in is shortened with an ellipsis and the tag never outgrows its container, so the label is drawn in a `span` of its own (an icon-only tag draws none); the look of every tag that fits is unchanged. `TagsInput` and `MultiSelect` chips are drawn as before.
- 0ac4528: `Tag`: the label of a hovered `subtle` or `outlined` tag in the `info`, `warning` or `danger` tone now holds 4.5:1 on its hover fill in the light themes (it was 4.15:1, 4.2:1 and 4.44:1), using three new semantic tokens, `text.info-hover`, `text.warning-hover` and `text.danger-hover`, one step darker than the status text colours. Only those six hover states change, in the light themes; the dark themes use the same colour as before, and every other component and state is as it was.
- 2d0fd77: `Tag` takes an optional `labelRef`, a ref to the element that holds its label (`null` for an icon-only tag), so a caller can measure whether the text is cut. `TagsInput` and `MultiSelect` use it to show the whole text in a tooltip only for a cut chip, and so no longer draw a truncating span of their own inside the tag; what is drawn is unchanged.

## 0.3.0

### Minor Changes

- 5a1227d: `CloseButton`: a new `tone` prop, `neutral` or `brand`, and **the default is now `neutral`**. Before, a `CloseButton` was always the brand colour; it is now `icon.default` with a `bg.neutral-subtle` hover fill, the same as `IconButton`'s neutral `tertiary`, and `tone="brand"` gives the earlier look (`icon.brand`, `bg.brand-subtle-hover`). The close buttons that `Dialog`, `Drawer` and `Popover` draw take the new default, so they turn neutral; to keep one brand-coloured, render your own `CloseButton tone="brand"` where the component lets you. Nothing else changes: the sizes, `rounded`, `hasBackground`, the focus ring and the accessible name are as they were.

### Patch Changes

- b33a0fe: `CloseButton`: `tone` gains `white`, for a surface that is dark in every theme (a lightbox, a video, a dark banner). The icon is `icon.white`, the hover fill is `icon.white` at `opacity.20`, the focus ring is `border.white`, and with `hasBackground` the grounding layer is `bg.overlay` instead of `bg.scrim`, so a white icon is never on a white layer. A new `CloseButtonTone` type is exported. `neutral` and `brand` are unchanged.
- 88eb0d7: `Radio`: a circle drawn smaller than the 24 × 24px minimum target size (`xs`, `sm` and `md`, at 12, 16 and 20px) now has an invisible hit area of that size, so a press near it lands on it, as on `Checkbox`. Nothing visible changes: the circle, its states and its tokens are as they were, and `lg` and `xl` are unchanged.

## 0.2.3

### Patch Changes

- 4a69568: `Button`: the `secondary` variant is now the same height as the other variants at every size. Its 1px outline used to add 2px to its height, so a `secondary` button beside a `primary` one was taller; its block padding now gives the outline back. Nothing else changes: the other variants, `IconButton` and the components sized to a `Button` keep their heights.

## 0.2.2

No changes in this release.

## 0.2.1

### Patch Changes

- 8d63cc3: `Checkbox` and `Radio`: the edge of an unchecked box or circle is now `border.neutral-strong` (4.70:1 on the surface in the light themes, 6.08:1 in the dark ones; it was 2.32:1 in the light themes, under the 3:1 WCAG 1.4.11 asks of a control's boundary), and it darkens to `border.strong` on hover. The checked, error and disabled looks are unchanged.
- 34b2207: `DataTable.Pagination` with `layout="centered"`: below `collapseBelow` the page size and the range now sit at the two ends of the first row and the page controls take the row under them, so Tab moves down the footer instead of from the lower row back up to the upper one (WCAG 2.4.3). The wide and one-row layouts are unchanged.
- dfe3784: `Indicators`: its description now says how it meets WCAG 2.5.8 (target size): the steps are smaller than 24 by 24 px, so the criterion is met through an equivalent control, which `Carousel` draws unless its controls are hidden (previous and next buttons of at least that size). Used on its own, provide that control yourself, or use `variant="bars"` from `sm` up. Nothing in how it looks or behaves changed.
- ee347f4: The package's entries, `dist/index.js` and `dist/index.cjs`, start with `"use client"`, so in the Next.js App Router a server file can import and render a component without a wrapper file. A server file still cannot read a part of a compound (`Card.Header`), pass a function or an event handler as a prop, or call a hook; a file that does needs `"use client"` of its own. Importing from a file that has the marker keeps working.
- a417fce: `Table` and `DataTable`: a pinned header and pinned columns no longer paint over a sticky bar (a `Navbar`, for example) that the page scrolls the table beneath. The table's container is now its own stacking context, so its layers stay inside it.
- 71376d4: `TableToolbar.Filters`, in its bottom sheet: keyboard focus no longer falls out of the sheet. Pressing a section's "Clear" now moves focus to that section's first control, and "Clear all" moves it to "Done", instead of dropping it to the dialog or to the page behind; and the sheet now opens with focus on the first filter control, not on a section's "Clear" (which Enter would press).
- 40fefef: `Tabs` and `Toolbar`: the scroll buttons at the end of a scrolling list no longer paint over, or take clicks through, a sticky bar (a `Navbar`, for example) that the page scrolls the component beneath. Each component's frame is now its own stacking context, so the buttons' layer stays inside it.

## 0.2.0

### Minor Changes

- ac3a2ca: The manifest lists the helpers apart from the components. A helper is a component that supports another and has no page of its own (`HoverCardProvider`, `ImageViewerButton`, `TooltipProvider`): it moves out of `components` into a new `helpers` list (each entry also names the component it supports in `helperOf`), its file moves from `manifest/components/` to `manifest/helpers/`, and `manifest/index.json` has a `helpers` list beside `components`. The `components` list is now the 120 components that have a page of their own, the two application shells included. `AGENTS.md` lists them under Helpers.

## 0.1.2

### Patch Changes

- cf088dc: `Button` and `IconButton` with `asChild` now draw their own pieces inside the element you give them. `Button` draws `leadingIcon`, `trailingIcon` and the loading spinner around the link's own text; `IconButton` draws `icon`, the spinner and the `label` caption inside an empty element (`<IconButton asChild icon={GithubLogoIcon} aria-label="GitHub"><a href="…" aria-label="GitHub" /></IconButton>`; the same name on the link keeps lint rules that check a link for content happy). Before, these props were dropped with a development warning. An `IconButton` element that already has content of its own is used as it is, so code that put the icon in the link by hand still shows one icon.
- 09a3e78: More parts now draw their own pieces inside the element you give them with `asChild`, as `Button` and `IconButton` do, instead of dropping them.
  
  - **Router links.** `Link` draws an external link's icon and its visually hidden "(opens in a new tab)" cue inside your router's link, so a link that leaves the site keeps the warning for screen reader users. `Breadcrumb.Link` draws its `icon`; `Navbar.Link` its `icon`, `badge` and external mark; `Sidebar.Item` its `icon`, `description`, `badge` and external mark (and in the rail its tooltip is now the link's own text); `NavigationMenu.Link` its `icon`, `description`, `badge` and external mark: `<Navbar.Link asChild icon={HouseIcon}><RouterLink to="/">Home</RouterLink></Navbar.Link>`. With `asChild`, whether a link is external is worked out from your element's own `href`, and it gets `target="_blank"` and `rel="noopener noreferrer"` unless your element sets its own.
  - **Triggers and items.** `Tabs.Trigger` and `ToggleGroup.Item` draw their `icon` before your element's own text (an empty `ToggleGroup.Item` element with an `icon` is icon-only, and carries the item's `aria-label`). The `Menu`, `ContextMenu` and `Menubar` items draw their `icon`, `shortcut`, `description` and `trailing` content, and announce a `disabledReason`, from inside your link; an item with none of these uses your element as it is.
  
  The development warnings that said these props have no effect with `asChild` are removed. If you put an icon inside the element by hand because the prop was dropped, leave the prop out and nothing changes; pass the prop and remove the hand-drawn icon to get the built-in size and colour. `Menubar.Action`, `Accordion.Trigger` and `Select`'s trigger are unchanged: with `asChild` your element still replaces their content.
- c2710b8: An app now ships only the components it imports. The package was one bundled ES module that a bundler had to keep whole, so importing `Button` alone carried the entire library (about 328 KB gzipped); it is now built as one module per component with shared chunks, and `Button` alone is about 3 KB. Imports, types and `styles.css` are unchanged. CommonJS (`require`) still gets one file.
- @dbm-system/icons@0.1.2
  - @dbm-system/tokens@0.1.2
  - @dbm-system/utils@0.1.2

## 0.1.1

### Patch Changes

- de93e6b: No functional changes. This is the first release published through the automated release workflow, so it carries an npm provenance attestation that links each package to the commit and workflow run that built it (0.1.0 was published by hand and has none).
- Updated dependencies [de93e6b]
  - @dbm-system/tokens@0.1.1
  - @dbm-system/utils@0.1.1
  - @dbm-system/icons@0.1.1

## 0.1.0

### Minor Changes

- cc3cd65: First release of the DBM System.

  - `@dbm-system/components`: 123 accessible React components (atoms, molecules, organisms and the AppShell and PageShell templates), each with full TypeScript types, a stylesheet and a machine-readable manifest (`@dbm-system/components/manifest/index.json`), and an `AGENTS.md` at the package root for AI coding agents.
  - `@dbm-system/tokens`: the design tokens as CSS (four self-contained themes, purple and emerald in light and dark), typed constants, and a token index (`@dbm-system/tokens/tokens.json`).
  - `@dbm-system/icons`: the Phosphor icon set, typed.
  - `@dbm-system/utils`: the helpers the components are built on; an app does not install it.

  The API is before 1.0: a breaking change bumps the minor version and says how to migrate in its changeset.

### Patch Changes

- Updated dependencies [cc3cd65]
  - @dbm-system/tokens@0.1.0
  - @dbm-system/utils@0.1.0
  - @dbm-system/icons@0.1.0
