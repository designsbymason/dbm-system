# Keeping the Figma library and the code in step

Nothing in Figma updates itself when the code changes ([01-plan.md](./01-plan.md) §8). What keeps the two honest is a set of checks that run on a schedule, and one place that records the mapping.

| What | How | When |
|---|---|---|
| The map against the code | `pnpm check-figma-map`: every mapped prop and value exists in the built manifest, defaults agree, every prop is mapped or named as not modelled, the status table is current. Runs in CI on every push | Every push |
| The values left undrawn | `pnpm check-figma-map` also checks that each enumerated property's drawn and undrawn values add up to every value the code's type allows, and that a set over the budget has a recorded exception | Every push |
| The file against the code | `/figma-drift`: tokens and styles against `90-verify.js`, each drawn component's properties against the map and the manifest, every link in the file | Every release that changes a published package, and when a drawn component's code changes (`RELEASING.md`, item 7 of the sequence) |
| Which drawn components changed | `pnpm figma-nudge`: the drawn components whose shipped source changed, and whether tokens changed, between `origin/main` and the working tree, with the command to run for each. It only prints and never blocks; `.githooks/pre-push` runs it before a push to main. It sees what `check-figma-map` cannot: a stylesheet, a state or a token change | Before a commit or a push that touches a drawn component |
| The tokens into Figma | `/figma-sync`, which regenerates the payloads and sends them in order, then verifies | When a token changes |
| Code Connect against the repository | `/figma-drift` reads each drawn component's mapping and reports a missing one, a wrong name or a source path that no longer exists; a mapping is edited by hand in Figma, so a moved or renamed source file stays stale until it is | When a drawn component's source file moves or is renamed |
| Every theme | A test frame on `bg/surface` with each Semantic mode set on it (`setExplicitVariableModeForCollection`), a sample of instances in it, and each text layer's colour and background resolved for that mode (`variable.resolveForConsumer(node)`), compared at 4.5:1 (3:1 from 24 px), then a screenshot; the frame is deleted afterwards. First run 2026-11-28: 13 components at their default states, 35 text layers in each of the four modes, all passed. A link on `bg/preview` is a narrow pass (4.52:1 in light), so test on the surface | Before a component is approved, and after a token change |
| Where the library stands | `/figma-status` | Start of a Figma session |
| A component, step by step | `/plan-figma-component`, `/build-figma-component`, `/review-figma-component` | Each new component |
| A publish | `/figma-publish` | Each time the library is published; each publish cuts a version, and the first, 1.0.0, was 2026-12-08 ([ADR-0261](../adr/0261-the-figma-library-has-its-own-version-starting-at-1-0-0-and-each-version-records-the-code-version-it-was-drawn-against-over-sharing-the-npm-version.md)) |

## When a code change touches a drawn component

A change to the source of a component the map lists (its props, its styles, its states or the tokens it uses) is not done until its Figma twin has been checked, and the maintainer approves any change to Figma before it is made:

1. Run `/figma-drift <Name>` (or `pnpm figma-nudge` to see which drawn components a change touched). It names what no longer matches the map or the file. Nothing is written.
2. If something differs, run `/plan-figma-component <Name>` and show the maintainer the exact change: properties, variants, spec frame, tokens, the map entry. Change nothing in Figma until they approve it. If nothing differs, say so in the report.
3. After approval, make the change (`/build-figma-component <Name>` for a redraw, `/figma-sync tokens` for a token) and carry on with the steps below. A change the maintainer defers is listed in `guidelines/open-items.md`.

## When a code component's props change

1. Run `/figma-drift <Name>`. It names what no longer matches the map or the file.
2. Update the set in Figma, then the entry in [component-map.json](./component-map.json), its file in [components/](./components/README.md) and its spec frame, in the same sitting.
3. Run `pnpm check-figma-map --write`, which rewrites the status table, and `pnpm check-guidelines`.
4. A component that was approved and changes is back to reviewed: set `status.state` and `approved` in the map.

## When the code starts to use a new icon

`node scripts/figma-sync.mjs` stops when the glyph groups in the script are out of step with the icons the component source imports. Add the glyph to `ICON_GROUPS`, rerun the script and send the `07-iconset` payload that holds it (it is the only payload that changes). It adds the glyph's three variants to the hidden `.IconSet`, lays the grid out alphabetically and adds the glyph's label to the "Matrix labels (.IconSet)" frame; nothing already in the set is redrawn, and no `Icon` instance, node id or Code Connect mapping changes ([components/Icon.md](./components/Icon.md)). Then reorder the `name` options by renaming every `name` value out with a trailing underscore in one call and back in alphabetical order in a second, and check the glyph has one layer named `Vector` (the payload reports one that does not). The public `Icon` set needs nothing: it offers the new name through its `Glyph`.

## A component's state

`drawn` (set and spec frame are in the file), `reviewed` (a `/review-figma-component` pass with its findings applied) and `approved`, which only the maintainer declares. Nobody else sets `approved`.
