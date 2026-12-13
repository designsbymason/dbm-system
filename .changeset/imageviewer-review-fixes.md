---
"@dbm-system/components": patch
---

ImageViewer fixes:

- On short screens the buttons no longer cover each other: close stays in the top corner, and what does not fit under the arrows scrolls.
- A loading or failed image can be swiped away from, and a press beside it closes the viewer.
- "Try again" keeps focus in the viewer.
- A load failure is announced.
- The full screen button no longer has `aria-pressed` alongside its changing name.
- A caption too long for its box can be scrolled by keyboard.
