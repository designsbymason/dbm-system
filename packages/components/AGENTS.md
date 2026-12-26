# @dbm-system/components for AI coding agents

React components for web and enterprise apps. Every component, prop and part is typed and described in a manifest that ships in this package, so read it instead of guessing, and never use a component, part or prop that it does not list.

## Find what you need

1. Read `@dbm-system/components/manifest/index.json`: every component with its tier, category and a sentence, and the path of its file.
2. Read `@dbm-system/components/manifest/components/<Name>.json` for each component you use: its `props` (type, required, default, allowed `values`, description), the `types` they name (each field of `DataTableColumn`), its `parts` (such as `Menu.Item`), the native props it also takes (`extends`) and its `examples`. A helper (a name under Helpers below, such as `TooltipProvider`) is read the same way from `manifest/helpers/<Name>.json`; its `helperOf` names the component it supports.
3. Hooks, functions and constants are in `manifest/utilities.json`; `manifest.schema.json` describes each file. The manifest is for the installed version.
4. `values` are always written as text. With `"valueType": "number"` pass numbers: `level={2}`, not `level="2"`. A type with `definedIn` or `propsOf` is written out in the entry that names.
5. After an upgrade, read `CHANGELOG.md` at the root of this package: what changed in behaviour, and how to migrate.

## Ask instead of read

`@dbm-system/mcp` is a read-only MCP server that answers the same questions from the manifest, the token index and this guide, for the versions installed in the project it is started in (if your client starts it elsewhere, set `DBM_SYSTEM_PROJECT_DIR` to the project's root, or pass `--project <folder>`). Add it to a project with:

```bash
claude mcp add dbm-system -- npx -y @dbm-system/mcp
```

Other clients start it with the command `npx -y @dbm-system/mcp` over stdio.

## Build from a Figma design

The components are drawn in a Figma library. `@dbm-system/components/figma-map.json` says, for each drawn component, which Figma property and value is which prop and value, what is not drawn and where Figma differs from the code; the MCP server's `dbm_get_figma_map` reads it. A component that is not in the map is not drawn, so build it from the manifest's props.

## Set up

```bash
pnpm add @dbm-system/components @dbm-system/tokens @dbm-system/icons
```

Tokens and icons are installed beside the components because your app imports from them (the theme CSS, the icons) and the components package does not re-export either.

Import the stylesheets and one theme once, in the app's entry, and choose the theme on the root element:

```ts
import "@dbm-system/components/styles.css";
import "@dbm-system/components/base.css";
import "@dbm-system/tokens/css/purple-light.bundled.css";
```

```html
<html data-theme="purple-light">
```

`base.css` styles the page: no margin, and the background `--dbm-bg-surface`, text colour and font of the theme. Without it, or the same on `body`, a dark theme leaves the page white under near-white text. The page background is `--dbm-bg-surface`; `--dbm-bg-preview` is only the fill behind a component demo.

With Tailwind 4, import `@dbm-system/components/styles.layer.css` in place of `styles.css`, never both: it is the same stylesheet in the `components` cascade layer, so a utility class in `className` wins. With `styles.css` a Tailwind 4 class does nothing on a component. Put a reset of your own in `@layer base` then, because CSS in no layer wins over the components. With Tailwind 3 or plain CSS, keep `styles.css` and import it before your own stylesheet.

Under a strict content security policy, `style-src 'self'` is enough in the browser, and server-rendered HTML also needs `style-src-attr 'unsafe-inline'`. The Frameworks guide has a full policy. `require-trusted-types-for 'script'` is not supported.

The themes are `purple-light`, `purple-dark`, `emerald-light` and `emerald-dark`. The package ships no fonts (`Nunito` and `Lora`); `README.md` in this package has the snippets to load them.

## The packages

- `@dbm-system/components`: the components, their stylesheet and the manifest. Install it.
- `@dbm-system/tokens`: the design tokens, as the theme CSS and as typed constants. Install it: your app imports its theme CSS.
- `@dbm-system/icons`: the Phosphor icon set, typed, with icons named like `PlusIcon`. Install it if you use icons.
- `@dbm-system/utils`: helpers the components are built on. Do not install it. `formatRelativeTime`, `usePersistentDismiss`, `useRecentCommands` and the `Responsive`, `SpaceValue` and `Breakpoint` types come from `@dbm-system/components`; the rest of it is internal.

The manifest files are inside `@dbm-system/components`; there is no separate package for them. The packages release together at one version, so install the same version of each.

## Use the components

- Import by name: `import { Button } from "@dbm-system/components"`. In two places import each component by its own path instead, `import { Button } from "@dbm-system/components/Button"`: a Next.js server file (one without `"use client"`), and an Astro component with a `client:` directive. From the main import those pages also download components they do not use. Both give the same component. The path is the component's name, spelled the same, and holds its parts, types, hooks and helpers (`TooltipProvider` is in `@dbm-system/components/Tooltip`). `styles.css` is imported once either way.
- `Select` draws every option when it opens: above about 100, use `Combobox`, which draws only the rows in view.
- The parts of a compound component hang off it: `Menu.Trigger`, `Menu.Content`, `Menu.Item`. Each is also exported by its own name, without the dot (`MenuTrigger`; `importName` in the component's file). In a Next.js server file use only that name: `Card.Header` fails there with "Element type is invalid", and `CardHeader` works.
- Native props pass through: `Button` takes every `<button>` prop, and `extends` in its file says so. `className`, `style`, `id` and `data-testid` are accepted by nearly every component, and a ref reaches the root element when `forwardsRef` is true in the component's file (`refElement` says which element type); a component with no element of its own, such as `Tooltip`, `Dialog` or a provider, takes none.
- `as` changes the element a layout or text component renders (`<Stack as="ul">`, also `Box`, `Text`, `Heading`). `asChild` renders a component's behaviour onto your own element (`<Button asChild><a href="/pay">Pay</a></Button>`, also `IconButton`, `Link`, `Card`). `Button` and `IconButton` draw their icons inside your element: `<Button asChild trailingIcon={ArrowRightIcon}><a href="/docs">Docs</a></Button>`, and for `IconButton` leave the element empty (`<IconButton asChild icon={GithubLogoIcon} aria-label="GitHub"><a href="…" aria-label="GitHub" /></IconButton>`, the same name on the link for lint rules that check it for content). A router's link works the same way in the navigation parts, and holds the address itself, so the part needs no `href` (`<Link asChild><a href="/docs">Docs</a></Link>`): `Link`, `Breadcrumb.Link`, `Navbar.Link`, `Sidebar.Item` and `NavigationMenu.Link` draw their `icon`, `badge`, `description` and an external link's icon and "(opens in a new tab)" cue inside it (`<Navbar.Link asChild icon={HouseIcon}><a href="/">Home</a></Navbar.Link>`, your router's link component in place of the `<a>`), and so do `Tabs.Trigger`, `ToggleGroup.Item` and the `Menu`, `ContextMenu` and `Menubar` items with their icons, shortcuts and descriptions. The component's file says which it takes.
- Icons are component references from `@dbm-system/icons`, never strings: `<Button leadingIcon={PlusIcon}>Add</Button>`. An icon-only control needs an accessible name: `IconButton` requires `aria-label`.
- State: components that hold a value take `value`, `defaultValue` and `onValueChange` (`Tabs`); components that open take `open`, `defaultOpen` and `onOpenChange` (`Dialog`). Pass `value` or `open` to control one, or only the default to leave it to the component. Exceptions: `Input`, `Textarea`, `PasswordInput`, `SearchInput` and `Navbar.Search` take the native `onChange` instead of `onValueChange`; `Checkbox`, `Radio`, `Switch`, `Menu.CheckboxItem`, `ContextMenu.CheckboxItem` and `Menubar.CheckboxItem` take `checked`, `defaultChecked` and `onCheckedChange`; `Menu.Sub`, `ContextMenu.Sub` and `Menubar.Sub` have no `defaultOpen`; `Navbar.Group` and `NavigationMenu.Item` have only `defaultOpen`.
- `size` is usually `xs`, `sm`, `md` (the default), `lg` or `xl` (`Button`, `Input`); the component's file has its `values` and `default`. Fewer steps: `Navbar`, `Sidebar`, `ConfirmDialog` and `AlertDialog.Content` have no `xl`, and `PageHeader` has only `sm`, `md` and `lg`. Another default: `sm` in `ConfirmDialog`, `AlertDialog.Content` and `DataTable.Pagination`, `lg` in `CommandPalette`. A scale of their own: `Text`, `Heading`, `Link`, `Icon`, `Container`, and the parts made from them (`Dialog.Title`, `AlertDialog.Title`, `Drawer.Title`, `Breadcrumb.Link`, `AppShell.Content`, `PageShell.Body`, `PageShell.Content`).
- Waiting is `isLoading` on every component (`Button`, `Switch`, `Combobox`, `DataTable`, `Toast`), and a list that could not be fetched is `hasLoadError` (`Combobox`, `MultiSelect`, `CommandPalette`). `loading` is only the native image attribute, on `Image` and `Avatar`.
- A field's invalid state is `hasError`; `FormField` wires a label, helper text and error to the control inside it: `<FormField label="Email">{(fieldProps) => <Input {...fieldProps} />}</FormField>`.
- Layout props take a value or a mobile-first map keyed by `base`, `sm`, `md`, `lg`, `xl`, `2xl` and `3xl`: `<Stack gap={{ base: 2, md: 4 }}>`. Spacing steps are 0 to 6, 8, 10, 12, 16, 20, 24 and 32.
- Text a component writes itself (labels, announcements) is replaceable through a partial `labels` object, and numbers it shows go through `formatNumber` (`Pagination`). English is the default. To translate an app, set both once: `<LabelsProvider labels={{ Dialog: { close: "Fermer" } }} formatNumber={format}>`, typed as `ComponentLabels`; a component's own props still win. Turn number grouping off in `format`, or a year reads 2,026. For right-to-left, do both: set `dir="rtl"` on the `<html>` element and wrap the app in `<DirectionProvider dir="rtl">`; the attribute alone leaves sliders and arrow keys left to right. Read it with `useDirection`.
- Components render on the server and hydrate: none reads `window` or `document` during the first render, and every one is server-rendered and hydrated in the package's tests. Wrap your own browser-only code in `ClientOnly`. In the Next.js App Router the components and icons entries are marked `"use client"`: a server file can import and render a component or an icon and pass an icon as a prop (`leadingIcon={PlusIcon}`), a part goes by its own name there (`CardHeader`), and a file that passes a function as a prop or calls a hook starts with `"use client"` itself.

## Test your app

In Vitest or Jest with jsdom, `Select`, `Slider`, `Tooltip`, `Affix`, `ThemeProvider` and a `Checkbox` or `Switch` in a form need browser features that jsdom lacks. Put this in a setup file:

```ts
class Observer { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } }
globalThis.ResizeObserver ??= Observer as unknown as typeof ResizeObserver;
globalThis.IntersectionObserver ??= Observer as unknown as typeof IntersectionObserver;
Element.prototype.scrollIntoView ??= () => {};
Element.prototype.hasPointerCapture ??= () => false;
Element.prototype.setPointerCapture ??= () => {};
Element.prototype.releasePointerCapture ??= () => {};
window.matchMedia ??= (query) => Object.assign(new EventTarget(), { matches: false, media: query }) as unknown as MediaQueryList;
```

## Accessibility

The components are built to meet WCAG 2.2 AA: keyboard operation, focus handling and ARIA come with them. Your app still has to:

- Name what has no visible text: `aria-label` on an icon-only control, `alt` on an image. Label fields with `FormField`.
- Keep headings in order (`<Heading level={2}>`); `Card.Header` adds none, so put a `Heading` in it. Set the page's `lang`. Translate built-in text with `LabelsProvider`.
- Use semantic tokens in matching pairs. On your own hover or selected fill, give coloured text the stronger step (`--dbm-text-link-strong` and the other `-strong` tokens).
- Keep the focus outlines.
- Plan for phones: `NavigationMenu` takes `presentation="auto"`.
- Test with a keyboard and a screen reader. Automated checks find only part of what can go wrong.

Known exceptions are listed in the [Accessibility guide](https://dbm-system.com/storybook/?path=/docs/guides-accessibility--docs).

## Tokens, style and theme

Tokens are CSS custom properties that all start with `--dbm-`, in three layers:

- Semantic tokens change with the theme: `--dbm-bg-*` for backgrounds (`--dbm-bg-surface`, `--dbm-bg-brand`), `--dbm-text-*` (`--dbm-text-primary`), `--dbm-border-*` (`--dbm-border-default`), `--dbm-icon-*` (`--dbm-icon-brand`) and `--dbm-shadow-xs` to `--dbm-shadow-xl`. Use these for every colour and shadow.
- Primitive tokens are the raw scales: `--dbm-space-4`, `--dbm-radius-md`, and the font, motion, z-index and breakpoint scales. Use them for every other value. The shipped themes share them; a theme of your own may set the font families and the radius steps. The colour scales (`--dbm-color-purple-600`) and the light and dark shadow scales (`--dbm-shadow-light-md`) are what the semantic tokens are made from; do not use them, or they will not follow the theme.
- Component tokens belong to one component (`--dbm-avatar-size-md`). Do not use them.

`@dbm-system/tokens/tokens.json` lists every token with its layer, type, value in each theme, the primitive it aliases, the components that use it (`usedBy`) and, where the source has a clean one, a one-sentence `purpose`. Read it instead of the CSS to choose a token.

Never write a colour, a spacing value or a duration as a literal. The same values are typed constants in `@dbm-system/tokens` for code that needs a number or a string instead of CSS (`primitives`, `componentTokens`, `purpleLight`, `purpleDark`, `emeraldLight`, `emeraldDark`, for example `purpleLight.bg.brand`).

To switch themes at runtime, set `data-theme` yourself, or wrap the app in `ThemeProvider` (`brand` is `purple`, `emerald` or the name of your own, `mode` is `light`, `dark` or `system`) and read it with `useTheme`.

For a brand of your own, import `@dbm-system/tokens/css/custom-theme.css` (the shared tokens and a default for every theme token) and then one CSS file that sets the tokens that differ, under `:root[data-theme="<brand>-light"]` and `:root[data-theme="<brand>-dark"]`: `--dbm-bg-brand`, `--dbm-bg-brand-hover`, `--dbm-bg-brand-subtle`, `--dbm-bg-brand-subtle-hover`, `--dbm-bg-skeleton`, `--dbm-text-brand`, `--dbm-text-brand-strong`, `--dbm-text-on-brand`, `--dbm-border-focus`, `--dbm-border-brand`, `--dbm-border-brand-subtle`, `--dbm-icon-brand` and `--dbm-icon-on-brand`. Keep both name endings and check the contrast: 3:1 for `--dbm-bg-brand` against `--dbm-bg-surface`, 4.5:1 for text. The [full guide](https://dbm-system.com/storybook/?path=/docs/guides-create-your-own-theme--docs) has an example.

## Components, helpers, hooks and functions

Every public name, by tier and category. A helper supports a component and has no page of its own. `manifest/index.json` has a sentence on each.

<!-- components:start -->

**Atoms**

- Data Display: Avatar, Badge, Skeleton, Tag
- Feedback: ProgressBar, ProgressCircle, Spinner
- Inputs: Button, Checkbox, CloseButton, FieldError, FieldHelperText, FieldLabel, IconButton, Input, Radio, Switch, Textarea
- Layout: Affix, AspectRatio, Bleed, Box, Center, Container, Divider, GridItem, Spacer, Stack
- Media: Icon, Image, Indicators
- Navigation: BackToTop
- Overlay: Backdrop, Collapse, Tooltip
- Typography: Blockquote, Code, Heading, Highlight, Kbd, Link, ListItem, Text
- Utility: ClientOnly, DirectionProvider, FocusTrap, LabelsProvider, Portal, SkipLink, ThemeProvider, VisuallyHidden

**Molecules**

- Data Display: AvatarGroup, Card, DescriptionList, EmptyState, Pagination, Stat, Table, TableToolbar
- Feedback: Alert
- Inputs: ButtonGroup, Calendar, CheckboxGroup, EditableText, FieldGroup, FormField, NumberInput, PasswordInput, PinInput, RadioGroup, RangeSlider, RatingInput, SearchInput, Select, Slider, TagsInput, TimePicker, TimeRangePicker, ToggleGroup, Toolbar
- Layout: Grid, PageHeader, ScrollArea, Splitter
- Navigation: Breadcrumb, TableOfContents, Tabs
- Overlay: Accordion, HoverCard, Popover
- Typography: CodeBlock, List

**Organisms**

- Data Display: DataTable, Timeline, Tree
- Feedback: Toast
- Inputs: ColorPicker, Combobox, DatePicker, DateRangePicker, FileUpload, Form, MultiSelect
- Media: Carousel, ImageViewer
- Navigation: CommandPalette, EditorTabs, Menu, Menubar, Navbar, NavigationMenu, Sidebar, Stepper
- Overlay: AlertDialog, ConfirmDialog, ContextMenu, Dialog, Drawer, Tour

**Templates**

- Shells: AppShell, PageShell

**Helpers:** HoverCardProvider, ImageViewerButton, TooltipProvider

**Hooks:** useAppShell, useCommandPaletteController, useContextMenuController, useDataTable, useDirection, useFormController, useFormState, useImageViewerController, useMenubarController, usePersistentDismiss, useRecentCommands, useSidebar, useTheme, useToast

**Functions:** createToaster, filterTree, formatRelativeTime, registerCodeLanguage

<!-- components:end -->
