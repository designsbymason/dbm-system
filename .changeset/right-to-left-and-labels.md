---
"@dbm-system/components": patch
---

Right-to-left, digits and translation.

- **Right-to-left follows `dir` in every build.** In an app built with Vite 8 or Next.js 16, arrows, sliders, switches, fades and drawers mirrored by the page's `lang` and not by `dir`, so an English page with `dir="rtl"` was half mirrored. They now follow the nearest `dir`.
- **A full-screen `Dialog` and `ImageViewer` keep clear of a phone's notch in right-to-left pages.** On a phone held sideways, the space for the notch was on the wrong side.
- **`PinInput` takes digits of any script.** Arabic, Persian and full-width digits, typed or pasted, are written as 0 to 9 in the field and in the value. A character rewritten in the middle of a full code no longer sends the caret to the end.
- **New: `LabelsProvider`** translates the words components write themselves, once for the whole app: `<LabelsProvider labels={{ Dialog: { close: "Fermer" } }} formatNumber={format}>`. The parts inside a component follow, such as the calendar in a `DatePicker`. A component's own `labels` and `formatNumber` still win. See the new guide, "Translate your app".
