---
"@dbm-system/components": patch
---

Fixes to `Card`:

- A link or control placed directly in `Card.Media` shows its focus ring inside the media, where it was clipped before.
- In a narrow card, `Card.Header`'s action moves under the title instead of squeezing the title or being cut off.
- Links in a tinted (`tone`) header use the stronger link colour, so they reach 4.5:1.
