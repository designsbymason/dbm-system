# Naming and structure in the Figma file

How things are named, so an agent can find them without a search. The structure is decided in [01-plan.md](./01-plan.md) §4 to §6; this page is the lookup.

| Thing | Name | Example |
|---|---|---|
| Page | An emoji and the plain name; a category page starts with `↳ `; a divider page is `---` | `🧩 Components`, `↳ Data Display` |
| A component's Section | The component's name, filled with `bg/preview` | `Badge` |
| A component set | The component's name exactly as in code; a component with no variant property stays a plain component of that name | `Input`, `Kbd` |
| A spec frame | `Spec: ` and the component's name, an instance of the Spec frame master, itself named `.Spec frame` so a library publish leaves it out | `Spec: Input` |
| The grid's headings | A frame named `Matrix labels` beside the set | |
| A variant | `property=value` pairs in the axis order, comma separated | `size=md, state=error, filled=true` |
| A variant property | The code prop's name, or the name of what it shows when no single prop says so | `variant`, `filled`, `ring` |
| An instance that uses a value the file does not draw | The component's name and the pairs in brackets | `Button (size=xs)`, `Card (tone=danger, size=lg)` |
| A boolean property | The prop, shown or hidden; named for what it shows when the code's prop hides it | `prefix`, `clearable`, `showArrow` (the code's `hideArrow`) |
| A slot | What it holds | `Trailing` |
| A text property | What the text is | `label`, `placeholder`, `value` |
| Layers in a component | A short role name, `Label`, `Ring`, `Prefix`, `Clear` | |
| A slot | Named for its part, `Fields`, `Control`, `Media`, `Trailing` | the part or the prop it holds | 
| A nested instance exposed on its parent | Named for its place, `first`, `second`, `third`, or for what it is, `home`, `expand`; a frame around it is `<name> item`, `<name> row` or `<name> segment` | `first`, `middle row`, `last segment` |
| An icon | `Icon` with the properties `size` and `tone`, holding an exposed `Glyph`, an instance of the hidden `.IconSet` with `name` and `weight` | `Icon`, `.IconSet` |
| A variable | A path whose slashes become hyphens in the CSS custom property | `bg/brand-hover` is `--dbm-bg-brand-hover` |
| A text style | A role and a size; a role with more than one look is a folder of groups, its looks named without the role's name (`Body/Regular`, `Body/Medium`, `Body/Strong`, `Body/Link`, [ADR-0256](../adr/0256-medium-semibold-and-underlined-body-text-are-shared-body-roles-in-figma-over-a-text-style-per-component.md); `Control/Regular`, `Control/Medium`, `Control/Strong`, `Control/Bold`, [ADR-0257](../adr/0257-control-text-is-a-general-role-in-four-groups-in-figma-over-a-text-style-per-control.md)); a style for one component or family sits under `Components/`, and a component with several styles of its own has a folder named for it, its roles named without the component's name | `Body/Regular/md`, `Control/Strong/sm`, `Components/Textarea/md`, `Components/Stat/Value/4xl` |
| An effect or grid style | `Elevation/light/md`, `Grid/desktop` | |

- **Axis order** is `variant`, `tone`, `size`, `state`, then any others, and the default of each axis comes first, so the default variant is the set's top-left cell.
- **Collections:** `Primitives` (one mode), `Semantic` (four theme modes: purple-light, purple-dark, emerald-light, emerald-dark), `Component` (one mode) and `Viewport` (mobile, tablet, desktop).
- **A page is found by its plain name,** not its emoji, in every script and command, so a page can be renamed or re-iconed without breaking anything.
