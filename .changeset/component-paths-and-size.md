---
"@dbm-system/components": patch
"@dbm-system/icons": patch
---

Lighter pages in Next.js and Astro, and a smaller package.

- **New: every component has a path of its own**, such as `@dbm-system/components/Button`. Use it in a Next.js server file and for an Astro component with a `client:` directive. There the main import made a page download components it did not use: a Next.js page with one `Button` could carry 121 KB of gzipped JavaScript and now carries 4 KB, and Astro sent the whole library. Everywhere else keep `import { Button } from "@dbm-system/components"`, which is unchanged. The Frameworks guide has a table of which to use.
- **The package is 18 MB on disk instead of 25 MB.** It no longer ships source maps for the CommonJS file and the stylesheet.
- **`Select` warns in development when it opens with more than 500 options.** It draws them all, which is slow on a phone. Use `Combobox` for more than about 100.
- The docs state the stylesheet's size: about 67 KB gzipped, whichever components you use.
- The Icons guide and the icons README say how much a Next.js page downloads when server files use many icons, and how to keep it small.
