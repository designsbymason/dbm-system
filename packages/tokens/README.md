# @dbm-system/tokens

The design tokens for the DBM System: primitive, semantic and component layers, built from one source into CSS custom properties and typed TypeScript constants.

Components reference semantic tokens (`--dbm-bg-brand`, `--dbm-space-4`), never primitives, so switching a theme changes no component code.

## Install

```bash
pnpm add @dbm-system/tokens
```

`@dbm-system/components` depends on it, but an app that imports its CSS needs it as its own dependency (a strict package manager such as pnpm only lets an app import a package it depends on), so install it beside the components.

## Use

Two brands (`purple`, `emerald`), each in `light` and `dark`. Import one theme once, in your app's entry, and choose it on the root element:

```ts
import "@dbm-system/tokens/css/purple-light.bundled.css";
```

```html
<html data-theme="purple-light">
```

| File | Holds |
|---|---|
| `<brand>-<mode>.bundled.css` (four) | The primitives, the component tokens and that theme's semantic tokens, in one self-contained file, about 21 KB |
| `primitives.css` | The raw scales (colour, spacing, type, radius, motion), and a fallback for each theme token added since an older theme was written |
| `component-tokens.css` | Tokens specific to a component, the same in every theme |
| `<brand>-<mode>.css` (four) | The semantic tokens of one theme, scoped to `:root[data-theme="…"]` |
| `custom-theme.css` | The base for a brand of your own: the two shared files and a default for every semantic token, light and dark, about 28 KB |

An app that offers several themes imports `primitives.css` and `component-tokens.css` once and one theme file per theme, or one bundled file per theme and accepts the repeated declarations. Every shipped CSS file is free of the token descriptions, which live in the package's source and in the Storybook Foundations pages.

The tokens don't paint the page: give `body` the background `--dbm-bg-surface` and the text colour `--dbm-text-primary`, or import `@dbm-system/components/base.css`, which does it.

The package ships no fonts. The tokens name `Nunito` and `Lora`, which the app loads; the components package's README has the snippets.

## A brand of your own

Import `custom-theme.css`, then one CSS file that sets the tokens that differ:

```css
:root[data-theme="harbor-light"] { --dbm-bg-brand: #0b6b66; /* … */ }
:root[data-theme="harbor-dark"] { --dbm-bg-brand: #6fdccf; /* … */ }
```

The [guide](https://dbm-system.com/storybook/?path=/docs/guides-create-your-own-theme--docs) has the whole list, a complete example and the contrast to check. A token added in a later version arrives with a default.

## Token index

`@dbm-system/tokens/tokens.json` lists every token, so an agent can choose one without reading the CSS: its CSS name, layer (`semantic`, `component` or `primitive`), group, type and value (a semantic token has a value and the primitive it aliases for each theme), the components that use it (`usedBy`) and, where the source has a clean one, a one-sentence `purpose`.

## Links

- Documentation: https://dbm-system.com
- What changed in each version: `CHANGELOG.md` in this package, or the [changelog](https://dbm-system.com/storybook/?path=/docs/resources-changelog--docs) for all of them
- Issues: https://github.com/designsbymason/dbm-system/issues

## License

MIT
