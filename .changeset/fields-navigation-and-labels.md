---
"@dbm-system/components": minor
---

Fields line up with buttons in every browser, and labels and text have a few more options.

- **Every one-line field is as tall as a `Button` of its size in Firefox and Safari**, where fields were up to 6px taller. A `date` or `time` `Input` was also too tall in Chrome. If you corrected this with your own CSS, you can remove it.
- **Tall letters are no longer cut off** in a text field in Chrome, such as Å or a Thai vowel mark.
- **An empty `Select` keeps its height** when it has no value and no `placeholder`.
- **`Navbar` puts its actions and menu button at the end** once centred or end-aligned links have collapsed into the menu.
- **A `TableOfContents` entry has a background on hover**, as the other navigation does.
- New: `Text` and `Heading` take `fontFamily="mono"` and `color="brand"`.
- New: `Tag` and `Badge` take `rounded`. It is `true` by default, and `rounded={false}` gives small corners.
