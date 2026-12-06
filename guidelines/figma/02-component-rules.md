# Figma library — standing rules for components and properties

The rules every component in the Figma library follows. They are standing rules: a change to one is a new ADR in `../adr/`, not an edit here. Each component's own list of properties is agreed when its build is planned and recorded in its spec frame ([01-plan.md](./01-plan.md) §4), not in this file.

**Decided in:** [ADR-0235](../adr/0235-the-figma-library-is-one-file-with-a-page-per-category-and-one-lean-spec-frame-per-component-over-split-files-pages-per-tier-or-full-documentation-in-figma.md) (the file and its spec frames) and [ADR-0237](../adr/0237-a-component-set-draws-the-full-matrix-of-valid-variants-and-states-over-splitting-by-dimension-or-drawing-states-for-one-size.md) (the full matrix).

## 1. Which components are drawn

A component is drawn when it has something to see: **87 of the 120 components** in `packages/components/src/componentCatalog.json` (29 atoms, 35 molecules, 23 organisms), built in tier order, atoms then molecules then organisms, one review gate per category.

Not drawn, and listed on the Components page's table of what is not drawn, with the reason:

- **Templates:** `AppShell` and `PageShell`.
- **Non-visual utilities:** `ClientOnly`, `DirectionProvider`, `FocusTrap`, `Portal`, `ThemeProvider`, `VisuallyHidden`.
- **Layout primitives:** `Box`, `Stack`, `Grid`, `GridItem`, `Center`, `Container`, `Bleed`, `Affix`, `AspectRatio`, `Spacer`. Figma expresses these as auto layout, so the Layout page explains them as patterns.
- **Behaviour only:** `Collapse`, `SkipLink` (a link that shows only while it has keyboard focus) and `BackToTop` (a rounded `IconButton` with an up arrow, fixed to a corner and shown once the page is scrolled; its recipe is in the table, [ADR-0247](../adr/0247-backtotop-is-not-drawn-and-is-a-rounded-iconbutton-with-an-up-arrow-over-drawing-it-as-a-component.md)).
- **Provided as styles:** `Backdrop`, as the paint styles `Backdrop/20`, `40`, `60` and `80` and the effect style `Backdrop/blur` ([ADR-0246](../adr/0246-skiplink-is-not-drawn-and-backdrop-is-provided-as-figma-styles-over-drawing-either-as-a-component.md)).
- **Composed from drawn parts or a plain frame:** `CheckboxGroup` and `RadioGroup` (auto layouts of `Checkbox` and `Radio` instances), `TimeRangePicker` (two `TimePicker` instances and a dash), `ScrollArea` (a scrolling frame) and `Splitter` (panes divided by a line), each with its recipe in the table ([ADR-0250](../adr/0250-five-molecules-are-not-drawn-and-are-recipes-built-from-drawn-parts-or-a-plain-frame-over-drawing-them-as-components.md)).
- **Organisms composed from drawn parts:** `ContextMenu` (an open `Menu` with no trigger, at the pointer), `ConfirmDialog` (an `AlertDialog` with its slots filled), `DateRangePicker` (two `DatePicker` instances and a dash, with one range `Calendar` panel) and `Form` (a column of fields, a danger `Alert` and a row of buttons), each with its recipe in the table ([ADR-0258](../adr/0258-four-organisms-are-not-drawn-and-are-recipes-built-from-drawn-parts-over-drawing-them-as-components.md)).
- **Provided as text styles:** `Text` and `Heading`, which are a text layer with a Body, Label, Heading or Display text style and a `text/*` colour variable ([ADR-0248](../adr/0248-text-is-not-drawn-and-is-a-text-layer-with-a-text-style-and-a-colour-variable-over-drawing-it-as-a-component.md), amended).
- **Hooks and functions:** nothing to draw.

An overlay (`Dialog`, `Drawer`, `Popover`, `Tooltip`, `Toast`, `Tour`) is drawn as a static open state, because Figma cannot hold a live overlay.

## 2. Which props become Figma properties

The component manifest (`@dbm-system/components/manifest.json`) lists every prop; each one is sorted by what it does.

| Kind of prop | In Figma |
|---|---|
| An enumerated visual prop (`size`, `variant`, `tone`, `orientation`, `align`, `side`, `shape`, `overlap`) | A **variant property** with the prop's name and the code's values |
| An interaction state, which the code gets from CSS (hover, focus, pressed) or from props (`disabled`, `isLoading`, `hasError`, `readOnly`) | One **`state` variant property**, with only the states the component has |
| A boolean that changes how it looks without changing the shape of the frame (`required`, `fullWidth`, `dot`, `clearable`) | A **boolean property** |
| A boolean that changes the shape or geometry (`rounded`) | A **variant property** with `false` and `true`, because a boolean property can only show or hide a layer ([ADR-0237](../adr/0237-a-component-set-draws-the-full-matrix-of-valid-variants-and-states-over-splitting-by-dimension-or-drawing-states-for-one-size.md), amended) |
| An icon (`leadingIcon`, `trailingIcon`) | A **boolean** to show it; the icon is an **`Icon`** instance whose **`size`** and **`tone`** are set on it in each variant, and whose glyph is chosen by `name` (and `weight`) on its exposed `Glyph` (no instance-swap property, which has one default for the whole set) ([ADR-0251](../adr/0251-icon-is-one-component-over-a-single-glyph-set-with-the-glyph-and-weight-on-a-hidden-set-and-the-size-and-tone-on-the-wrapper-over-a-component-set-for-every-glyph.md)) |
| Text that appears on screen (a label, title, description, placeholder, the text of `children`) | A **text property** |
| An open content area (a Card body, Dialog content, Table cells, Tabs panels) | A **slot** |
| A prop of a nested atom that a molecule hands through (a field's label, helper text, error message and `required`) | An **exposed nested instance**, set on the instance (a text property cannot reach text inside a nested instance); the map records it as an `exposed` property with the instance's name (`via`) and the code props it sets; a parent with dozens of children exposes none and says to select a child inside the instance ([ADR-0255](../adr/0255-a-pre-composed-component-with-dozens-of-nested-instances-exposes-none-and-says-to-select-them-over-exposing-every-child.md)) |
| A number that changes the look (`value` on Progress, Slider or Rating; a Badge count) | **Not a property**: two or three representative values are drawn as variants or examples |
| Native passthrough, `className`, `style`, `id`, `data-*`, `aria-*`, `as`, `asChild`, event handlers, refs | **Not modelled** |
| A controlled value or behaviour (`value`, `open`, `defaultOpen`, `onChange`, `loop`, `announce`, `inputMode`, `enterKeyHint`, `labels`, formatters) | **Not modelled**, except where the value is itself a state worth drawing |

**Rules for a property:**

1. It is named as the prop is (`variant`, `size`, `tone`, `state`), and its values are the code's values.
2. Its default is the code's default (`variant=primary`, `size=md`).
3. A value the code has and the file does not draw is said in the spec frame (for example, an icon's `weight` has `thin`, `light` and `duotone` in code, and bold, regular and fill here).
4. A prop that is not modelled is named in the spec frame, with a link to the component's Props table in Storybook, which stays the full reference.
5. The component set's own configuration holds a **description** (a short plain-text summary taken from the manifest's summary, naming what is drawn and what is not) and a **documentation link** to its Storybook Docs page, `https://dbm-system.com/storybook/?path=/docs/<id>--docs`. The `<id>` is the `id` in the component's stories file (`atoms-inputs-button`), never built from the name by guessing; `scripts/figma-sync.mjs` reads it, and the Components page links use it. Dev Mode shows both. Figma allows one documentation link per set, so the Icon sets link to the Storybook Icon page (their description credits Phosphor) and the Spec frame master to the repository.
6. **Every link in the file is checked** with `/figma-drift`: an external one answers 200 (the npm page refuses scripted requests, so `npm view` stands in), a Storybook one names an id in the published `index.json`, and an internal one resolves to a node. A rebuilt frame or set gets a new id, so a page that links to it (Getting started, the Foundations "Go to" links, the Components index) is repointed in the same step.
7. **A text that carries a link** (a component's name on the Components page, a Storybook link in a spec frame) is filled with the `text/link` variable; set it when the link is added.
8. **A property drawn at one value only is not a Figma property** ([ADR-0253](../adr/0253-a-property-drawn-at-one-value-is-not-a-figma-property-and-stays-in-the-map-as-fixed-over-a-one-value-variant-property.md)): no variant name carries it, the spec frame's Properties row says `<value> only (not a Figma property)`, and the map keeps it as `kind: "fixed"` with its undrawn values and recipes, so the coverage check still holds.

## 3. Coverage: what is drawn

A component set draws **a core of each property's values** and documents the rest ([ADR-0242](../adr/0242-a-component-set-draws-a-core-of-values-with-every-state-at-every-drawn-size-and-documents-the-rest-over-drawing-every-combination-of-every-value.md), which supersedes ADR-0237). A set is never sparse: Figma switches to the closest drawn variant when a property changes on an instance.

**Default coverage,** which a component's plan may depart from with a recorded reason:

- **Look variants** (`variant`): all of them.
- **Tone:** `neutral` and `brand`; every status tone only where the tone means a status (Badge, Alert, Toast and similar).
- **Size:** `sm`, `md` and `lg`, with `md` the default; `xs` and `xl` are not drawn.
- **Structure** (Card's `layout`): all of them. A structure variant is drawn at the default state, and the states at the default structure, because structure does not change what a state does.
- **States:** every interaction state, **at every drawn size.**
- **Booleans, slots and text:** always.

**Rules:**

- **A budget of about 250 variants per set.** A set over it needs a recorded exception (Button is 200: `xl` is drawn, so every state at four sizes, with `rounded` off and on, and no `neutral` tone).
- **Exceptions are decided at plan time** and recorded in the map (`coverage`) and the component's file. They can widen coverage (Badge keeps all seven tones; Button keeps `xl`) or narrow it (Card draws size `md` only, and the tones `neutral` and `brand`).
- **Every undrawn value is documented.** The map lists it under the property's `undrawn` with a recipe, the spec frame has its own "In code, not drawn" section (a table: property, value not drawn, how to get it), and `pnpm check-figma-map` checks that drawn plus undrawn equals every value the code's type allows.
- **A combination that cannot occur is not drawn.** A state a component does not have is left out, and a property that matters only with another (a Badge's `position` only with an `anchor`) is not multiplied across the rest.
- **The axes run in the same order** in every set: `variant`, `tone`, `size`, `state`, then any others, with the default of each first.

**Getting an undrawn value:** override a drawn instance by the recipe, name the instance `Name (prop=value)` (for example `Button (size=xs)`) so a person or an agent reading the design sees what was meant, add the variant in your own copy, or ask for it to be drawn.

## 4. Structure of a component

- **Composition:** a molecule is made of atom instances and an organism of molecule and atom instances, never redrawn. A part of a compound component is its own component named `Parent.Part`, as in code (`TableToolbar.Filter`, hidden `.Select.Option`), never with a slash, which Figma shows as a folder ([ADR-0254](../adr/0254-a-part-of-a-compound-component-is-named-parent-dot-part-in-figma-over-parent-slash-part.md)).
- **Auto layout, constraints and slots** as in [01-plan.md](./01-plan.md) §6, and every fill, stroke, spacing, radius and type value bound to a variable or a style. The one exception is a value the code derives with `calc()` (the `secondary` Button's block padding, and each `Input` size's block padding, one border width less than the token, so the heights match Button): it is drawn as that number, unbound.
- **Responsive:** the Viewport modes drive type and spacing; a component that changes shape at a breakpoint gets a variant property for it, named as the code prop when there is one (§2 rule 1) and `platform` when there is none; a shape change that overrides on an instance give is a recipe instead (Dialog's `fullScreen`: a resized instance with no radius or border).
- **Resizable by default (the maintainer's rule, 2026-11-28):** build each component as responsive as Figma allows, so the end user has the least to do: a width that fills or hugs where the code does, minimum and maximum widths where the code has them, and wrapping on a row that wraps in code (PageHeader's text column has a minimum width and its actions wrap under it when the instance is narrower). Resizing an instance then gives the narrow layout, and a recipe that says to detach is a last resort.

- **Slots offer their usual contents, and a fixed ratio stays fixed (2026-11-28):** a slot property lists the components that usually go in it as preferred values (Card header, body, footer and media, ListItem trailing and EmptyState media), and a layer whose proportion the code keeps (Image, the EmptyState media) has its aspect ratio locked, so resizing it by hand keeps the ratio. Preferred values are components of this file; they reach another file when the library is published.
- **State variants are interactive (2026-11-28):** each `default` variant has a "while hovering → change to `hover`" interaction to the same variant with only the state swapped, 120 ms smart animate on the standard easing curve (the code's `motion.duration.fast` and `motion.easing.standard`; Figma cannot bind a duration to a variable), and the other pointer states follow: IconButton's `pressed` to `pressed-hover` and a click that toggles `pressed` (from `hover` to `pressed` and from `pressed-hover` to `default`: a pointer reaches a button before it clicks it, so the click goes on the hover variants, and it lands on the resting variant so the hover interaction applies again; an instance that is not a toggle button deletes the click interaction), Card's `default` and `hover` to `pressed` while pressing (a press is read from the variant that is showing, and a hovered instance is showing `hover`, so the interaction goes on both), and Checkbox, Radio and Switch toggle `checked` on click, from the `hover` variants only and landing on the resting `default` variant (Checkbox `indeterminate` goes to `true`, a checked Radio stays checked). `focus`, `disabled`, `loading`, `error` and `selected` have no pointer trigger and are only drawn. The sets with interactions are Button, IconButton, CloseButton, Input, Textarea, Checkbox, Radio, Switch, Tag, Card, Avatar, Indicators, ListItem and Link (339 reactions); a new set with a `state` property gets them when it is built.

- **A floating panel that holds another component is the component's own frame, not a Popover instance (the maintainer's rule, 2026-12-06):** a Popover instance shows side, align and arrow properties that do nothing inside the host component and hides the held component's own properties. So a host with a floating panel (DatePicker, TimePicker, and the organisms that follow) draws the panel as its own frame inside each variant, styled like a Popover (`bg/surface`, a `border/default` edge counted in the size, `radius/md`, the elevation style, padding `space/2`, no arrow), absolutely positioned under the field with a `space/1` gap, shown by the `open` boolean, hugging its content, and holding the component directly (Calendar, `.TimePicker.Wheels`) as an exposed instance so its properties show on the host; an extra slot under it is added only where the code takes extra content (DatePicker's `presets`). The constraint follows the code's `align` (start: left; end: right), so the panel stays aligned when the field's width changes. A frame with a stale hug height is fixed by setting it and its empty slot to fixed in one call and back to hug in a later one.

- **Open containers (2026-11-30, [ADR-0252](../adr/0252-a-component-that-holds-other-components-in-the-users-own-arrangement-is-drawn-for-its-own-visuals-with-one-example-and-a-recipe-over-a-fixed-pre-composed-arrangement-or-no-drawing-at-all.md)):** a component whose children the user chooses, in any order (the manifest's `children` takes several parts: `Toolbar`, `Navbar`, `Sidebar`, `Menubar`, `Form`, `DataTable`), is told from a fixed-anatomy one (`Card`, `Alert`, `Dialog`, `Tabs`), which is drawn in full. An open container with no visuals of its own is a recipe from drawn parts (§1); one with visuals of its own (separators, a rail, a header, spacing that steps with a size) is drawn for those only: its variant properties are its own structure (its orientation, a count of sections, collapsed or expanded), the content is a slot for each section offering the usual parts as preferred values, and a few starter examples show how to fill them; the content is never multiplied into variants, and what the code's container hands its items (a look, a size, `disabled`) is a recipe saying what to set on each item. The parts only the container has (a separator, a section heading) are small public parts a custom arrangement reuses. A container that hands props to a fixed set of items (`ButtonGroup`, `ToggleGroup`) stays pre-composed ([01-plan.md](./01-plan.md) §6 item 14). A plan (`/plan-figma-component`) says which treatment the component gets.

## 5. The spec frame

Every component has a spec frame, an instance of the Spec frame master, on its category page. It lists the component's properties (§2 rules 3 and 4), its anatomy, the tokens it uses, what it is built from and its accessibility notes. An **open container** also has an "Open container" block (ADR-0252), a block of the Spec frame master that is hidden by default and shown on the spec frame of an open container: what the container controls and what its items keep, what the default content and the starter examples are, how to build another arrangement (which parts to reuse, what a detached instance keeps), and each of the code's parts mapped to a drawn set or a recipe. What can be read from the layers or the manifest is generated or checked, and a person writes only the description, the anatomy and the accessibility notes ([01-plan.md](./01-plan.md) §8).
