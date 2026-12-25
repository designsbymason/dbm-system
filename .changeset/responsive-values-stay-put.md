---
"@dbm-system/components": patch
---

A responsive value affects only the component it is set on. A `Stack`, `Grid`, `GridItem`, `List`, `Container`, `Bleed`, `DescriptionList` or `Divider` nested inside another of its kind used to take the outer one's responsive values over its own, so a column inside a row that stacks on phones became a row too. A nested `Grid` or `GridItem` that left a prop unset also took the outer one's plain value, and so did a responsive value with no `base`. If a layout of yours relied on that, set the prop on the inner component. If you repeated a value at every breakpoint to work around it, you can go back to the plain value.
