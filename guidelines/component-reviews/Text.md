# Text

**Tier:** Atom · **Category:** Typography · **Finalized:** ✅ 2026-09-07

## Review pass (2026-09-07)

Full `06-engineering-standards.md` §9 pass — first review for this component. Findings, in the
order fixed (Playground-missing first, Docs-page-missing last, per the standing reporting
convention):

1. **Playground story added.** `Text.stories.tsx` had no dedicated interactive Playground — the
   `Default` story left every prop's arg undefined (rendering inert placeholders instead of the
   real defaults), and every other story used a bare `render: () => (...)` that ignored `args`
   entirely. Added a full interactive `Playground`, with `argTypes`/`args` covering every prop and
   matching the component's own real defaults.

2. **Multiple broken/inert Storybook controls, confirmed live.** `as` opened a raw JSON object
   editor (`{}`) instead of any usable control — fixed with `control: false`, mirroring `Heading`'s
   own identical `as` argType (toggling it changes the rendered element, but between `p`/`span`/
   `div`/`label`/`legend` at otherwise-identical styling the difference is invisible without
   devtools; the dedicated `as="label"` story pairs it with a real associated `<input>` so the
   change is actually observable). `children` rendered as "Edit children as JSON" — fixed with an
   explicit `control: "text"`. `truncate` showed "Set number" (gated on its `undefined` value,
   same as `Heading`'s own pre-fix `truncate`) — fixed with a `text` control paired with a real
   `""` starting arg and the same `parseTruncateArg` coercion helper `Heading.stories.tsx` already
   established.

3. **Every static story (`AllSizes`/`AllWeights`/`AllColors`/`FontFamily`) ignored its own `args`
   entirely — a more severe instance of the documented "render ignoring args" bug class.** Not
   only was the one deliberately-varying prop per story uncontrollable (expected, and the correct
   thing to suppress via `control: false`), every *other* prop was silently dead too — changing
   `weight` on the `AllSizes` gallery, for instance, did nothing at all. Confirmed live before
   fixing (toggled `weight` on `AllSizes`, canvas didn't change) and after (same toggle now bolds
   every row). Fixed by rewriting each as `render: (args) => ...map(...) => <Text {...args}
   size={size} truncate={parseTruncateArg(args.truncate)}>...)`, matching `Heading.stories.tsx`'s
   own established multi-instance-gallery pattern — only the genuinely-varying axis prop is
   suppressed per story, everything else stays live and shared across every instance in the grid.

4. **`Default` story's controls didn't reflect the component's real defaults.** `size`/`weight`/
   `color`/`fontFamily` were left `undefined` in `args`, showing "Choose option…" instead of
   `base`/`regular`/`primary`/`primary`. Fixed at the meta level so `Default` (and every story
   without its own override) now shows the true defaults, live and pre-selected.

5. **Real, confirmed API gap: `id`/`className`/`style`/`data-testid` weren't explicitly redeclared
   in `TextProps`** — unlike `Box`, `Stack`, and `Heading` (every other polymorphic atom in this
   codebase), which all explicitly redeclare these four with their own JSDoc even though `E` is
   generic. `Text` relied purely on the structural `Omit<ComponentPropsWithoutRef<E>, ...>`
   intersection, invisible to the Properties table/docgen — the same category of gap as `ListItem`'s
   own pre-fix `value`/`id`/`data-testid`. Fixed by redeclaring all four with the exact JSDoc wording
   `Box`/`Stack`/`Heading` already use.

6. **Feature-completeness — a concrete, named gap confirmed against `Text`'s own sibling
   `Heading` (not just an external-library comparison): `align` and `wrap` were missing**, despite
   `Heading` — which already explicitly aliases `Text`'s own `size`/`weight`/`color`/`fontFamily`
   types — having both. Closed at explicit user direction (offered as a scoped choice: both, `align`
   only, or neither; "add both" was chosen). Implementation mirrors `Heading`'s exact `align`
   (`start`/`center`/`end`, logical/RTL-safe) and `wrap` (`wrap`/`nowrap`/`balance`/`pretty`,
   mapping to CSS `text-wrap`) — including the same `wrap="nowrap"` + multi-line `truncate`
   dev-mode conflict warning `Heading` already has. New `TextAlign`/`TextWrap` types added to
   `Text.types.ts` (not aliased from `Heading.types.ts`'s existing `HeadingAlign`/`HeadingWrap`, to
   avoid touching a finalized component's own files for a same-values refactor with no behavioral
   difference).

7. **Accessibility test coverage gap:** `jest-axe` only ever tested the default `<p>` rendering —
   per the established convention (a real violation was found this way on `Avatar`, 2026-08-15, once
   `as` changed its underlying element), a polymorphic component's automated check must also run
   against non-default `as` values. Verified empirically first: `as="span"/"div"/"label"/"legend"`
   all pass with zero violations (an unassociated `<label>`/`<legend>` isn't itself an axe
   violation — `Text` sets no `role` of its own, so there was no latent bug here, just a coverage
   gap) — then added permanent parameterized tests for all four.

8. **Unit tests extended**: added coverage for `align`, `wrap`, the `nowrap`+`truncate` warning
   (and its absence at `truncate={1}`), and the four non-default-`as` accessibility tests above.
   25/25 passing (up from 15).

9. **Docs page added** (`Text.mdx`), full 10-section template, structured after `Heading.mdx` (the
   closest sibling, sharing most of the same props). Live-verified: TOC renders all 10 section
   headings, Properties table renders all 13 props in the declared order, all 9 story canvases
   render real content (including the new `Align`/`Wrap` stories), the `RelatedCard` (`Heading`)
   renders a live preview with a correct, non-independently-clickable preview and a working link,
   zero console errors in a fresh browser tab, both brand themes and both color modes confirmed
   live (every token `Text` uses is brand-agnostic, so appearance is identical Purple vs. Emerald),
   mobile viewport spot-checked (`Truncate` clamps correctly, no overflow).

## Final review (2026-09-07)

A deeper re-verification pass before finalizing — same methodology as the final reviews for
`Highlight`, `Kbd`, `Link`, and `ListItem`: re-reading the newest, most complex logic with a
critical eye and empirically confirming any suspicion before concluding a bug exists. Found one
real, confirmed bug, in the newest code added during this same review (the `Wrap` story, added for
the `align`/`wrap` feature):

**The `Wrap` story's caption line hardcoded `size`/`color`/`weight`, making those three controls
only partially live for that story** — the same "story doesn't fully wire args" bug class already
found and fixed (finding 3, above) on `AllSizes`/`AllWeights`/`AllColors`/`FontFamily`, just
reappearing in a smaller, later-written corner of the same file. Each `wrap` row rendered a small
caption (`wrap="wrap"` etc.) above the actual demo line, with the caption's own `size="sm"
color="tertiary" weight="semibold"` hardcoded — meaning changing `size`/`color`/`weight` in the
Controls panel only ever affected the demo line, never its own caption. Confirmed live before
fixing: setting `color="danger"` turned every demo line red while every caption stayed gray.
Fixed by dropping the separate caption entirely and folding each row's description into its own
`children` instead — matching `Heading.stories.tsx`'s own identical `Wrap` story exactly, which
never used a caption line in the first place. Re-verified live: `color="danger"` now turns every
line (all three) red.

## Verification

`tsc --noEmit` (main + `.storybook`), `eslint . --max-warnings 0` (whole package), full `vitest`
unit suite (1042/1042 passing across the whole package, 25/25 for `Text` itself), `tsup` build,
`check-foundations-token-coverage` (no new semantic color tokens — `align`/`wrap` map to CSS
keywords, not tokens, same category as `Heading`'s own), and `check-component-bundle-size` (1.01KB
JS / 0.38KB CSS gzipped — comfortably within budget) all run and passing. Live-verified in
Storybook: every previously-broken control (`as`, `children`, `truncate`) confirmed fixed; the
"render ignoring args" bug reproduced live on `AllSizes` before fixing (toggling `weight` did
nothing) and re-verified after (toggling `weight` now bolds every row); `align`/`wrap` confirmed to
visibly change the canvas; both brand themes × both modes and mobile viewport spot-checked.

## Finalized

**2026-09-07**, by explicit user confirmation. This review pass (baseline correctness, a real
confirmed API-consistency gap on `id`/`className`/`style`/`data-testid`, a feature-completeness
addition of `align`/`wrap` at explicit user direction, a systemic Storybook-controls defect across
every static story, a subsequent final review that found and fixed a narrower recurrence of that
same defect in the `Wrap` story, test coverage extension, accessibility, responsiveness, design
quality, theming, Storybook documentation, and functional verification) is complete. This was the
last unreviewed atom in the Typography category — every Typography atom now has a completed,
Finalized review pass.

## Post-Finalization follow-up (2026-09-19, at explicit direction) — copy-pasteable "Show code"

Same review as the molecules' and the earlier atoms' (standard: `07-storybook-and-documentation-standards.md` §4.2). Findings: every panel printed `align="start" color="primary" fontFamily="primary" size="base" weight="regular" wrap="wrap"` on every `Text`, the gallery panels ran to 112, 92 and 42 lines of that, and "As label" printed the story's own `htmlFor="story-email-input"`. Every story now sets `parameters.docs.source.code` to a snippet from the new `Text.snippets.ts` — one representative `Text` with a comment naming the other values — and the Playground and "Narrow viewport" build theirs from the live controls, writing only what differs from the defaults. The snippets and Playground combinations were typechecked against the real types. **Finalized status unchanged** — story-file and docs-only, no component code, props, or tokens touched.

## Batch 8 scoped check (2026-12-16), fixed after approval

A long word in a flex row widens the page at 320px (as `Heading`).

Fixed: `max-inline-size: 100%` (with `box-sizing: border-box`), at zero specificity.

## Batch 9f full review (2026-12-18)

Lint, unit, storybook tests and `check-guidelines` passed; live: every Playground control drives the DOM, forced colours paints `CanvasText`, no overflow at 320px, a label click focuses its input, `truncate` does not clip descenders. Not drawn in Figma (ADR-0248).

Fixed (docs and tests only, no changeset): `Text.docs.test.ts` holds the design-tokens table to the stylesheet; Accessibility lines on `truncate`, `wrap="nowrap"` at 320px (500px of scroll width measured) and `as="legend"`.

Left as is: a long word beside a sibling in a 320px flex row can overflow by a few pixels (the Batch 8 trade-off, as `Heading`).

Not run: Firefox, WebKit, a screen reader, real Windows high contrast, a touch device.

Added 2026-12-18 (docs only): an Accessibility line that a flex item beside a sibling needs `min-width: 0` for a long word to break at 320px.

## Audit finding 004: a brand colour and a monospace font (2026-12-26, approved; stays Finalized)
**Added:** `color="brand"` (`text.brand`) and `fontFamily="mono"` (`font-family.mono`), on `Text` and `Heading` alike since they share the types. Nothing that existed changes.
**Contrast:** `text.brand` is at least 4.63:1 on `bg.surface`, `bg.preview` and `bg.neutral-subtle` in all four themes. On `bg.neutral-subtle-hover` in the dark themes it is 3.63:1 and 3.16:1, which the Docs page says.
**Limit:** `Heading`'s `trim` has no fallback margin for the monospace font, so it does nothing with it in Firefox.
**Not done:** a size above `6xl`, which is in [open-items.md](../open-items.md).
