# Keeping the Figma library and the code in step

Nothing in Figma updates itself when the code changes ([01-plan.md](./01-plan.md) §8). What keeps the two honest is a set of checks that run on a schedule, and one place that records the mapping.

| What | How | When |
|---|---|---|
| The map against the code | `pnpm check-figma-map`: every mapped prop and value exists in the built manifest, defaults agree, every prop is mapped or named as not modelled, the status table is current. Runs in CI on every push | Every push |
| The values left undrawn | `pnpm check-figma-map` also checks that each enumerated property's drawn and undrawn values add up to every value the code's type allows, and that a set over the budget has a recorded exception | Every push |
| The file against the code | `/figma-drift`: tokens and styles against `90-verify.js`, each drawn component's properties against the map and the manifest, every link in the file | Every release that changes a published package, and when a drawn component's code changes (`RELEASING.md`, item 7 of the sequence) |
| The tokens into Figma | `/figma-sync`, which regenerates the payloads and sends them in order, then verifies | When a token changes |
| Code Connect against the repository | `/figma-drift` reads each drawn component's mapping and reports a missing one, a wrong name or a source path that no longer exists; a mapping is edited by hand in Figma, so a moved or renamed source file stays stale until it is | When a drawn component's source file moves or is renamed |
| Every theme | A test frame on `bg/surface` with each Semantic mode set on it (`setExplicitVariableModeForCollection`), a sample of instances in it, and each text layer's colour and background resolved for that mode (`variable.resolveForConsumer(node)`), compared at 4.5:1 (3:1 from 24 px), then a screenshot; the frame is deleted afterwards. First run 2026-11-28: 13 components at their default states, 35 text layers in each of the four modes, all passed. A link on `bg/canvas` fails by design, so test on the surface | Before a component is approved, and after a token change |
| Where the library stands | `/figma-status` | Start of a Figma session |
| A component, step by step | `/plan-figma-component`, `/build-figma-component`, `/review-figma-component` | Each new component |
| The first publish | `/figma-publish` | Once, when the first complete version is ready |

## When a code component's props change

1. Run `/figma-drift <Name>`. It names what no longer matches the map or the file.
2. Update the set in Figma, then the entry in [component-map.json](./component-map.json), its file in [components/](./components/README.md) and its spec frame, in the same sitting.
3. Run `pnpm check-figma-map --write`, which rewrites the status table, and `pnpm check-guidelines`.
4. A component that was approved and changes is back to reviewed: set `status.state` and `approved` in the map.

## When the code starts to use a new icon

`node scripts/figma-sync.mjs` stops when the glyph groups in the script are out of step with the icons the component source imports. Add the glyph to `ICON_GROUPS`, rerun the script and send the `07-iconset` payload that holds it (it is the only payload that changes). It adds the glyph's three variants to the hidden `.IconSet`, lays the grid out alphabetically and adds the glyph's label to the "Matrix labels (.IconSet)" frame; nothing already in the set is redrawn, and no `Icon` instance, node id or Code Connect mapping changes ([components/Icon.md](./components/Icon.md)). Then reorder the `name` options by renaming every `name` value out with a trailing underscore in one call and back in alphabetical order in a second, and check the glyph has one layer named `Vector` (the payload reports one that does not). The public `Icon` set needs nothing: it offers the new name through its `Glyph`.

## A component's state

`drawn` (set and spec frame are in the file), `reviewed` (a `/review-figma-component` pass with its findings applied) and `approved`, which only the maintainer declares. Nobody else sets `approved`.
