---
"@dbm-system/components": patch
---

`PinInput` keeps every character you type.

- **Characters typed right after the field gets focus are no longer lost**, which made automated sign-in tests fail now and then.
- **A code typed with an input method is written once.** Full-width digits from a Japanese keyboard could come out doubled.
- **Backspace goes back a cell each time.** In the middle of a code, a second press used to delete the character after.
- **Shift with Left or Home selects to the left in Firefox**, as it did in other browsers.
- An emoji works as a `placeholder`.
