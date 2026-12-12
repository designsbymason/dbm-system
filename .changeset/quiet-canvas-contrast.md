---
"@dbm-system/tokens": patch
"@dbm-system/components": patch
---

`bg.canvas` is now `gray.50` in the light themes (was `gray.100`) and `gray.800` in the dark themes (was `gray.700`), so text, icons, focus rings and control edges placed on it meet WCAG 2.2 AA contrast. The canvas is now closer to the surface colour, and matches `bg.neutral-subtle`. The notes that said to keep brand, link or tertiary text off the canvas are gone.
