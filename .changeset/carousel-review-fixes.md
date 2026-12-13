---
"@dbm-system/components": patch
---

`Carousel` fixes. On a phone, where the buttons are left out by default, the dots now have 24px targets. In a looping carousel the slide drawn past the end can be pressed and read. A mouse wheel over a horizontal carousel scrolls the page again. A drag released outside the track no longer sticks, and a held button released elsewhere no longer swallows the next key press. `labels` gains `roleDescription` and `slideRoleDescription`, and `onPointerEnter`/`onPointerLeave` are now on the root element.
