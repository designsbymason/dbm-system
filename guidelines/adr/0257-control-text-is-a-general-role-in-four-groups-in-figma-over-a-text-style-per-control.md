# 0257 — Control text is a general role in four groups in Figma, over a text style per control

**Status:** Accepted · **Date:** 2026-12-05

## Context
Text inside a control is Nunito at the tight line height (115%), the height Button and Input share. The Figma library held it in component styles: `Components/Control` (semibold) and `Components/Field` (regular), and seven folders of the same medium look, `Components/Tag`, `Components/IconButton/Default`, `Components/PinInput`, `Components/RatingInput`, `Components/ToggleGroup`, `Components/Tabs` and `Components/CalendarWeekday`, with `Components/IconButton/Pressed` in bold. A designer drawing a new control picked among component names for one of four looks, and a new control needing one added another folder of identical values. [ADR-0256](./0256-medium-semibold-and-underlined-body-text-are-shared-body-roles-in-figma-over-a-text-style-per-component.md) had already made the same move for body text.

## Decision
Control text is a general role, a top-level `Control` folder after `Label`, in four groups like Body (the maintainer's structure):
- **`Control/Regular`** (xs to lg): the text inside a single-line field (was `Components/Field`).
- **`Control/Medium`** (xs to xl): a tag, a tab, a toggle group item, an icon button's caption, a code-entry cell, a rating's number, a calendar's weekday headings and week numbers.
- **`Control/Strong`** (xs to lg, semibold): a button, a badge and the other controls (was `Components/Control`).
- **`Control/Bold`** (xs to lg): a pressed icon button's caption; `base`, `md` and `lg` are new, so the group has the sizes of the others.

The component styles they replace were renamed or merged into them (every layer repointed, the old styles deleted; no value changed), leaving 99 text styles. Styles that are not control text, or that differ in line height or family, stay under `Components/`: Textarea (Auto line height), Stat's value and label, Kbd, Code, CodeBlock, Avatar, ProgressBar, SelectOption, AccordionTrigger, Blockquote, PageHeaderTitle and EmptyStateTitle.

## Alternatives considered
- **Three groups, Medium, Strong and Bold, with the field text staying `Components/Field`.** Rejected by the maintainer: the field's text is control text at the same line height, and a fourth group keeps it with the others.
- **Fold `Components/Stat/Value` (bold at the tight line height) into `Control/Bold`.** Rejected: a stat's value is display text from 2xl to 6xl, not control text, so it keeps its own style.
- **`Control/Bold` in xs and sm only, the sizes the pressed caption uses.** Rejected by the maintainer for sizes matching the other groups.

## Consequences
- A control's text uses one of the four groups; a new component style needs a look no role covers.
- The roles are general, so they are shown on the Foundations type scale (56 general text styles).
- The components' own records keep the history: each one that used a renamed or merged style notes the change.

## Related
[ADR-0256](./0256-medium-semibold-and-underlined-body-text-are-shared-body-roles-in-figma-over-a-text-style-per-component.md), [01-plan.md](../figma/01-plan.md) §5, [04-naming-and-structure.md](../figma/04-naming-and-structure.md), `scripts/figma-sync.mjs` (the roles), the component files of Calendar, IconButton, Input, PinInput, RatingInput, Tabs, Tag and ToggleGroup
