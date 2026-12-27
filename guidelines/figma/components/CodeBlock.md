# CodeBlock in Figma

**What is drawn.** One set of 12 variants on the Typography page, at size `md`:
- `header`: `true` or `false`;
- `collapse`: `off`, `collapsed` or `expanded`;
- `wrap`: `false` or `true`.

The code is eight lines of example TypeScript, coloured with the syntax variables and edited on the instance. Booleans show the title, the language, the copy and wrap buttons, the line numbers and a highlighted line. The first component of batch G.

## Decisions

- **Size `md` only and no focus state,** at the maintainer's direction (12 variants rather than 72). `size` is not a Figma property and stays in the map as `fixed` ([ADR-0253](../../adr/0253-a-property-drawn-at-one-value-is-not-a-figma-property-and-stays-in-the-map-as-fixed-over-a-one-value-variant-property.md)). `xs`, `sm`, `lg` and `xl` are recipes, and so is the focus ring of the scrolling frame.
- **The code is one text layer, not a part or a slot** (the maintainer's choice):
  - It is in a new text style, `Components/CodeBlock/Code/sm`: Roboto Mono regular at the relaxed line height.
  - Its words are coloured by range with the `text/syntax-*` variables, the comment in `Components/CodeBlock/Comment/sm` (Roboto Mono italic), and a designer edits it on the instance.
  - A hidden line part in a slot would stop following `wrap` once edited, as ToggleGroup's slot did.
  - Pre-composed line instances would fix the line count and lose the colours on edit.
- **Line numbers and the highlight:**
  - The line numbers are a `text/secondary`, right-aligned text column, `space/4` before the code.
  - The highlight is a `bg/code-highlight` band with a `border-width/4` `border/focus` left edge behind line 6.
  - To number or highlight other lines, retype the column or move the band.
  - With `wrap` on, the column does not follow the wrapped rows, so the wrapped variants' column leaves a blank under line 3, which wraps at the default 560 px.
  - The spec frame's titled example uses `wrap=false`, where the numbers always line up.
- **`collapse` is one property** named for what it shows (`off`, `collapsed`, `expanded`), from the code's `collapsible` and `expanded`.
  - Collapsed cuts the frame to five lines: five rather than the code's default of ten keeps the example short.
  - A `space/8` fade runs into `bg/code-block`, its gradient stops bound.
  - The footer, under a `border/code` rule, holds an exposed ghost `sm` Button: "Show 3 more lines", or "Show less" when expanded.
- **The header:**
  - The title is a new style, `Components/CodeBlock/Title/sm`: medium, Auto line height. It is `text/secondary` and truncates.
  - The language is `Components/CodeBlock/Language/xs`: regular, Auto, `text/secondary`.
  - The controls are pushed to the end, `space/1` apart.
  - The header is padded `space/1` by `space/4` and `space/2`, with a `border/code` rule below.
  - With `header=false` the controls float `space/1` from the top-right corner, and the code's top padding grows to the button's height plus `space/2`. That is a `calc()` in the code, so it is drawn as 47 px, unbound.
- **The buttons** are exposed ghost `sm` IconButtons.
  - They keep the ghost look's `bg/brand-subtle` rest fill, as the code's ghost IconButton has. It was first cleared on the mistaken reading that a ghost button is transparent at rest, and was restored on 2026-12-03 in all 12 variants; the pressed Wrap button keeps its own fill.
  - The wrap button is the `pressed` variant while `wrap` is true.
  - The copied and failed states are the Copy button's glyph set to Check or Warning (an example).
- **Four new text styles,** in a `Components/CodeBlock` folder (`Code`, `Comment`, `Title` and `Language`), added to `scripts/figma-sync.mjs` and sent alone (122 text styles). `Comment` was added in the review, so that the italic comment is a style rather than a font override. The family is the Roboto Mono stand-in, unbound ([ADR-0249](../../adr/0249-the-figma-library-stands-in-roboto-mono-for-the-monospace-font-stack-and-leaves-the-family-unbound-over-binding-the-font-family-variable-or-installing-a-system-font.md)).
- **The frame** is `bg/code-block` with a `border-width/1` `border/code` edge that counts in the size, `radius/md`, clipping its content.
  - It is 560 px wide by default and resizes: wrapped text reflows, and unwrapped text is clipped.
- **The spec frame** shows:
  - the block with and without its header, unwrapped and wrapped;
  - collapsed and expanded;
  - four starter examples: titled with numbers and a highlight, copied, a diff with two number columns and the inserted and deleted colours, and shell code.

## Differences from the code

See `deviations` in the map:
- the code as example text;
- the numbers column and the band;
- clipping instead of scrolling;
- five collapsed lines;
- the unbound top padding;
- the font stand-in;
- what is not drawn.

## Not drawn

The following are not drawn:
- sizes `xs`, `sm`, `lg` and `xl`;
- the focus ring;
- `maxHeight` scrolling;
- `startLine`;
- `collapsedLines`;
- other highlighted lines;
- the copied and failed states as a property (they are an example);
- the tokenizer and `highlighter`.

Each has a recipe in the spec frame.

## Review

2026-12-03: reviewed. Five findings were fixed during the build or the review:
- **The italic comment.** It was a font override on a range, which left the 12 code layers with a mixed text style. It is now a fourth style, `Components/CodeBlock/Comment/sm`, applied to the range, so every character is on a style.
- **The wrapped numbers.** With `wrap` on, the numbers and the band slipped a row under line 3, which wraps. The wrapped variants' column leaves a blank there, and the band sits on line 6's row.
- **The titled example.** At 480 px it wrapped differently, and an instance cannot move its band. It now uses the `wrap=false` variant at 560 px.
- **The example notes.** They took the uppercase header style, and are now `Body/Regular/sm` in `text/secondary`.
- **The spec frame's not-modelled line.** It said 17 of 32 and now matches the map, 16 of 32, since the exposed buttons map `labels`.

Checked on the set:
- **Bindings:** no unbound fill, stroke, radius or text colour on its 152 layers, including every coloured range. Every text is on a text style. The one unbound spacing is the 47 px top padding of the 6 headerless variants, a `calc()` in the code.
- **Exposure:** the 32 exposed buttons.
- **Defaults:** the default variant matches the code's.
- **Configuration:** the description and documentation link, the Section fill bound to `bg/preview`, and no layer outside the Section. The Typography row is re-laid with 400 px gaps, the earlier Sections moving from 200 px gaps.
- **Spec frame:** no matrix cell overflows.
- **Components page:** the row links to `Spec: CodeBlock`, Drawn, 62 of 91.

Throwaway instances at 320 and 900 px: an unwrapped block keeps its height and clips, and a wrapped one at 320 px grows to 381 px.

Contrast in the four Semantic modes: every syntax colour, `text/primary` and `text/secondary` pass on both backgrounds.
- **On `bg/code-block`:** the lowest is `text/syntax-type` in purple-light, 5.8:1.
- **On `bg/code-highlight`:** the lowest is `text/syntax-keyword` in purple-dark, 5.3:1.

Not checked: a pixel comparison with Storybook.

Code Connect reads back as `CodeBlock` at `packages/components/src/molecules/CodeBlock/CodeBlock.tsx` on all 12 variants, with the buttons as `IconButton` and `Button` and their glyphs as `Icon`. Approved by the maintainer 2026-12-03.

2026-12-03 (a correction to approved work, not a reopened review): the copy and wrap buttons had their ghost rest fill cleared on the mistaken reading that a ghost button is transparent at rest. A verify run's visual-test names led to the IconButton stylesheet, which gives the ghost look a `bg/brand-subtle` rest fill. The fill is restored in all 12 variants; the pressed Wrap button keeps its own.
