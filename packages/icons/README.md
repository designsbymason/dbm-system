# @dbm-system/icons

The typed icon set for the DBM System, a wrapper over [Phosphor Icons](https://phosphoricons.com) (MIT): every Phosphor icon, named like `PlusIcon`, with the `Icon` and `IconWeight` types. The components use it for every icon of their own, so an app gets one icon family.

## Install

```bash
pnpm add @dbm-system/icons
```

Install it beside `@dbm-system/components`, which does not re-export it: the components take icons as references (`<Button leadingIcon={PlusIcon}>`), and an app that passes one imports it from here. React 18 or newer is a peer dependency, and `@phosphor-icons/react` is installed with it.

The icons work in a Next.js server file, with `import` or `require()`, and under every TypeScript module resolution. A bundler keeps only the icons an app imports. In Next.js server files that holds for the app and not for each page: a page downloads every icon that all your server files use, about 86 KB gzipped for a hundred. The [Frameworks guide](https://dbm-system.com/storybook/?path=/docs/getting-started-frameworks--docs#icons-in-server-files) shows how to keep a page light.

## Use

```tsx
import { PlusIcon } from "@dbm-system/icons";

export function Example() {
  return <PlusIcon size={16} aria-hidden />;
}
```

An icon that carries meaning on its own needs an accessible name; a decorative one is hidden from assistive technology.

## Links

- Documentation: https://dbm-system.com
- What changed in each version: `CHANGELOG.md` in this package, or the [changelog](https://dbm-system.com/storybook/?path=/docs/resources-changelog--docs) for all of them
- Issues: https://github.com/designsbymason/dbm-system/issues

## License

MIT. The CommonJS build includes a copy of Phosphor Icons, also MIT: its notice is in `dist/phosphor-license.txt`.
