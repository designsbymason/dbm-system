---
"@dbm-system/components": minor
---

Accessibility fixes, most of them for screen readers, high contrast, long words and large text.

- **Menus open with VoiceOver's press.** `Menu`, `Menubar` and `Navbar.Group` now open on a click that comes with no pointer or key event, which is also what a voice command and `element.click()` send.
- **A `Toast` raised as a dialog closes is read out.** It appears at once and is announced when the dialog has gone. One raised over a dialog that stays open is read too. If you delayed the toast to work around this, you can stop.
- **`ref.focus()` works on every form control.** On `Calendar`, `CheckboxGroup`, `ColorPicker`, `DatePicker`, `DateRangePicker`, `EditableText`, `FileUpload`, `RangeSlider`, `RatingInput`, `Slider`, `TimePicker` and `TimeRangePicker` it goes to the first part a person would use, so React Hook Form can focus a field that is wrong. The `ref` still holds the same element.
- **The selected item shows in high contrast** in `Radio`, `Tabs`, `EditorTabs` and `Pagination`.
- **A word longer than the line breaks** instead of running off a phone's screen, in the components that show text, among them `Card`, `Alert`, `Accordion`, `Checkbox`, `Radio`, the form field parts, `Popover`, `Tooltip`, `Dialog`, `Drawer`, `Timeline` and `Navbar.Brand`.
- **`Sidebar` labels are no longer cut** when text is enlarged.
- **`Calendar`'s focus ring is drawn another way**, so that VoiceOver reads each date. It looks the same.
- **`CommandPalette`, and any dialog that opens on a text field, no longer opens in silence** when a keyboard shortcut opens it. `Dialog`, `AlertDialog` and `Drawer` take focus themselves, then pass it straight to the control that had it before, so a `focusin` listener hears one more event. `CommandPalette` points at a command once the person types or moves.
- **Tab works in Safari after a `Tour` or a dialog that opened with the page** closes. It starts from the top of the page.

New: `Tabs.List` takes `labels` for its scroll buttons, and `TableToolbar.Filters` takes `labels.close`.

`AppShell.Sidebar` is now a region named "Sidebar", so what surrounds the navigation is in a landmark. Translate the name with `labels.region`. A test that finds regions by role will find this one too.
