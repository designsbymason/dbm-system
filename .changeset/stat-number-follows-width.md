---
"@dbm-system/components": patch
---

`Stat`: the number steps down as the stat's own width falls below about four times its size, to a floor, so a short number such as
`12,480` no longer spills out of a narrow tile. A stat is now the container its number is sized against, so in a row that gives its
items no width of their own it needs one (`flex: 1`, a grid column or an `inline-size`).
