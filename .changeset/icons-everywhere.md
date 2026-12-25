---
"@dbm-system/icons": patch
"@dbm-system/components": patch
---

Icons work everywhere the components do. A Next.js server file can import an icon, render it and pass it as a prop (`<Button leadingIcon={PlusIcon}>`), `require()` loads both packages in Node instead of crashing, and TypeScript finds every icon under `nodenext` and `node16`. Every name is still there, and app bundles don't grow. The installed package is larger (about 8 MB), because its CommonJS file now includes Phosphor. If you re-exported icons from a `"use client"` file to work around this, you can import them directly again.
