---
"@dbm-system/components": patch
---

Works with Tailwind 4, under a strict content security policy, and in forms without JavaScript.

- **New: `@dbm-system/components/styles.layer.css`**, for Tailwind 4. Import it in place of `styles.css` and a class such as `bg-red-500` on a component wins. `styles.css` is unchanged and stays the one to use with Tailwind 3 or plain CSS.
- **`base.css` gives way to a utility class on `<body>`.**
- **Under `style-src 'self'`** the page no longer scrolls behind an open dialog, and `ScrollArea` and the `Select` list no longer show the browser's scrollbar. The Frameworks guide has a full policy.
- **`Select`, `Slider` and `RangeSlider` send their value from a form with JavaScript off**, or sent before it has loaded. A required `Select` with a value no longer stops such a form.
- **A `disabled` `Slider` or `RangeSlider` no longer sends its value with the form**, as a native disabled field does not. If your server relied on it, send the value in a hidden input of your own.
