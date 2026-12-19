---
"@dbm-system/components": patch
---

`PasswordInput`: the show/hide toggle now has a hit area of at least 24px at every size (it was 20px at `xs`), and pressing it with a key keeps focus on the toggle so its new name is read out (a pointer press still returns focus to the field). `Input`: the character count (`showCount`) holds the width of its widest text and uses tabular figures, so the controls after it no longer move as the digits grow.
