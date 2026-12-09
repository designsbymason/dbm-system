# Working with the Figma library, for agents

Two agents can meet at this library without meeting each other: one designs a screen in Figma from the library, and another reads that design and builds it in code. This guide is what both of them follow so that what the first draws is what the second builds. The facts are in three places, and each is the authority for one thing.

| Source | Authority for |
|---|---|
| [`component-map.json`](./component-map.json) | Which Figma property and value is which code prop and value, per drawn component. Machine-readable and checked against the manifest (`pnpm check-figma-map`). Shipped in `@dbm-system/components` as `figma-map.json` and served by the MCP server's `dbm_get_figma_map` ([ADR-0244](../adr/0244-the-figma-map-ships-in-the-components-package-and-the-mcp-server-serves-it-over-leaving-it-in-the-repository-or-adding-it-to-the-manifest.md)) |
| The component's spec frame in Figma | The same table for a person reading the file, plus the anatomy, the tokens used and the accessibility notes |
| The component manifest and Storybook (`@dbm-system/mcp` serves the manifest) | The full props, types, defaults and usage of the code component; they win over the Figma file on anything the two disagree about |

## Designing in Figma

1. **Use an instance of the component set,** never a copy and never a detached frame. Put the component's properties on the instance; do not edit its layers.
2. **Set only the properties the set has.** They are the ones in the map. A look the set cannot make is not a reason to override a layer: say so, and let the code component or the library change.
3. **Bind everything to variables and styles.** No raw colour, spacing, radius or type value. A variable's name is its token (`bg/brand-hover` is `--dbm-bg-brand-hover`), and its code syntax says so.
4. **Pick the Semantic mode and the Viewport mode on the frame, not on the parts.** A theme is a mode, not a second set of colours.
5. **Leave the spec frames and the "Matrix labels" frames alone.** They document the library; they are not part of a design.
6. **A parent that holds other components** (a button group, an avatar group, a list, a breadcrumb) exposes them: the nested Button, Avatar, ListItem or Link instances are exposed on the parent instance, so set a label, an icon or a state on the exposed instance (`first`, `second`, `home`), not by editing a layer. A row hidden by default (a List's fourth and fifth items) is shown by unhiding its layer; a layout change that needs another auto layout direction or a fixed width (an Alert's inline or centred layout) means detaching the instance first; the parent's own properties (`variant`, `size`, `layout`) change every nested instance at once.
7. **An icon is an `Icon` instance.** Its `size` and `tone` are the code's `size` and `tone`, and the glyph is the exposed `Glyph` inside it: its `name` is the Phosphor name (the code's `<Name>Icon`) and its `weight` the code's weight (`bold` is the default). Change the glyph by setting `name` on the `Glyph`, never by swapping the instance.
8. **A component that is not drawn** (listed on the Components page's table of what is not drawn, or absent from the map) is not an instance: build it from its recipe in that table, with the drawn parts it names or a plain frame, and note the code component by its Storybook name. A component that is only planned has no recipe yet: use a labelled placeholder.

## Building from a design

1. **Find the component.** The instance's main component is a set named exactly as the code component (`Badge`, `Input`), or the component itself when it has no variant property (`Kbd`). Look it up in `components` in the map.
2. **Translate its properties with the map,** not by guessing. Each Figma property lists its values and, for each, the code props it means. A value with `"props": {}` is a CSS state with no prop (hover, focus). A value `"<provided>"` is something the code needs from the app: an icon, a handler, a value. A property of kind `exposed` is not a Figma property at all: it is a nested atom instance exposed on the parent (a FormField's label, helper text and error message), and its `via` names the instance to edit. A property of kind `fixed` is not a Figma property either: the set is drawn at its one value only (`tone=brand` on Button), so write that value in code, and its `undrawn` values are recipes ([ADR-0253](../adr/0253-a-property-drawn-at-one-value-is-not-a-figma-property-and-stays-in-the-map-as-fixed-over-a-one-value-variant-property.md)). A property of kind `slot` is an open area; its content is yours to choose, and a control placed in a slot does not take the parent's state, so set its state to match.
3. **Take what the Figma properties do not carry from the manifest and Storybook:** accessibility props (`aria-label` is required on a Badge dot), behaviour props (`maxLength`, `onChange`), and anything in `notModelled`.
4. **Use the library's component.** Do not rebuild its styles from the layers. Use tokens (`var(--dbm-…)`, from the variables' code syntax) only for the layout around components.
5. **Read the component's `deviations` in the map** before trusting a size or a shape: a Figma width is often a drawing choice, not a rule (an Input is 280 px wide by default in the set, with a minimum width, and `width: 100%` in code). Every drawn component is resizable: set an instance to fill its parent, or resize it, and it wraps, truncates or stops at its minimum width as the code does, so do not detach an instance to change its width.
6. **If something is missing or disagrees, stop and say so.** Do not invent a prop or a value; the map or the file is wrong, and the maintainer decides which.

- A ButtonGroup instance with `variant=secondary, size=md, attached=true` and three exposed Buttons labelled Copy, Paste and Cut is `<ButtonGroup aria-label="Document actions" variant="secondary"><Button>Copy</Button><Button>Paste</Button><Button>Cut</Button></ButtonGroup>`: the group's properties are the group's props, the exposed instances are its children, and the code's `aria-label` is not in Figma.

## Values that are not drawn

The library draws a core of each property's values (the coverage rule, [02-component-rules.md](./02-component-rules.md) §3). A value the code has and the file does not is listed in the map under the property's `undrawn`, with a recipe.

- **Designing:** if you need an undrawn value, use the nearest drawn variant, apply the recipe by overriding the instance, and name the instance `Name (prop=value)`, for example `Button (size=xs)` or `Card (tone=danger, size=lg)`. Do not invent a property or a value, and do not change a property on an instance to an undrawn value (Figma would switch to the closest drawn variant).
- **Building:** read an instance's name for `(prop=value)` pairs and apply them on top of what the properties say. Check each against `undrawn` in the map and the manifest; if it is neither drawn nor listed, stop and say so.

## Worked examples

- A Badge instance with `variant=dot, tone=danger, size=md` and `ring` on is `<Badge dot tone="danger" size="md" aria-label="New messages" />`, placed on an `anchor`. The dot is a value of `variant` in Figma and the `dot` prop in code.
- An Input instance with `size=md, state=error, filled=true`, `prefix` on and `clearable` on is `<Input size="md" hasError value={value} prefix={<Icon … />} onClear={clear} />`. `filled` has no prop of its own: a value present is `value`; the state `error` is `hasError`; hover and focus are CSS.
- A Button instance with `rounded=true` and `state=loading` is `<Button rounded isLoading>…</Button>`; `rounded` is a variant in Figma and a boolean prop in code.

## Code Connect

Code Connect holds only a path and a name for each drawn component, entered by hand in Figma ([ADR-0243](../adr/0243-code-connect-mappings-are-entered-in-figmas-own-screen-as-a-path-and-a-name-and-the-prop-mapping-stays-in-the-map-over-generating-and-sending-them-from-the-map.md)); it does not hold the prop mapping, so the map and the spec frame are what an agent reads for that (see [07-community-and-code-connect.md](./07-community-and-code-connect.md)).

## Related

[02-component-rules.md](./02-component-rules.md) (which props become which Figma properties), [04-naming-and-structure.md](./04-naming-and-structure.md), [05-deviations.md](./05-deviations.md), [components/](./components/README.md) (the decisions per component) and [ADR-0240](../adr/0240-a-machine-readable-map-from-each-drawn-figma-component-to-the-code-is-checked-against-the-manifest-over-the-spec-frame-alone-or-waiting-for-code-connect.md).
