# Open items: the design system, the published packages and their pipeline

What is unresolved right now in `@dbm-system/*` and the repository that builds it: decisions waiting on the maintainer, defects and standards
shortfalls found and not yet fixed, work built but not yet reviewed, and the tests and CI steps known to fail now and then. It is an index, not a record: each row is one line and points to the file that holds the detail. The docs website
keeps its own list in [docs-site/05-open-items.md](./docs-site/05-open-items.md); nothing about the website belongs here.

**How it is kept:**

- **A closed item is deleted**, not struck through. How and when it was closed is the commit message's job.
- **A real fork in the road becomes an ADR** ([adr/](./adr/README.md)) and leaves the table; the row's detail link then points to the ADR's own file in `adr/`.
- **Detail stays where it is.** A component's own gaps (a browser not tried, a feature not built) stay in its review file under
  [component-reviews/](./component-reviews/README.md); only an item that needs a decision or a fix is listed here.
- **A change to a Finalized component** needs the maintainer's go-ahead, and the component stays Finalized unless the maintainer says otherwise.
- **A fix ships in a published package**, so it needs a changeset and goes out with the next release (`RELEASING.md`).

**Kinds:** *Decision* (waits on the maintainer), *Defect* (wrong behaviour, found and not fixed), *Standard* (below a WCAG or project standard),
*Check* (suspected, to be confirmed in a real browser first), *Review* (built, its review pass not done), *Flake* (a test or step that fails now and then
and passes on a rerun), *Maintenance* (due on a date or after an event).

| Item | Kind | Affects | Detail | Waits on |
|---|---|---|---|---|
| The built manifest gives `Navbar`'s and `Sidebar`'s `variant` the default `ghost`, but the code's default (the destructured default in `Navbar.tsx` and the JSDoc `@default`) is `outlined`: react-docgen-typescript matches a destructured default by prop name across the file, and `Navbar.MenuButton`'s own `variant = "ghost"` replaces the bar's. `check-figma-map` reads the manifest, so the Figma map records `ghost` as the default of the bar's `variant` while the Figma set is drawn with `outlined` first, as the code has it; a JSDoc `@default` taking precedence in `packages/manifest/src/generate.ts` did not change it (the tag is not in the docgen output) | Defect | The built manifest, `@dbm-system/mcp`'s answers about `Navbar`, the Figma map | [figma/components/Navbar.md](./figma/components/Navbar.md), [figma/components/Sidebar.md](./figma/components/Sidebar.md) | A fix in the manifest build (read the root component's own default) or a change to how `Navbar.MenuButton` defaults `variant`; it changes the shipped manifest, so it needs a changeset |
| The boxed text-entry controls draw their edge in `border.default` at rest (about 1.35:1 on the surface in the two light themes) and in `border.neutral` on hover (2.3:1), and `ToggleGroup` draws `border.neutral` at rest; all are under the 3:1 a control's edge needs (WCAG 1.4.11). `Checkbox` and `Radio` moved to `border.neutral-strong` for the same reason | Standard | `Input`, `Textarea`, `Select`, `TagsInput`, `ColorPicker`, `DatePicker`, `ToggleGroup` and the other boxed fields | [03-token-system-spec.md](./03-token-system-spec.md) (`border.default`, `border.neutral`) | The maintainer's decision |
| Two Figma parts are named with a leading period to keep them out of a library publish, `.NumberInput.Stepper` and `.Select.Option`, and what that does to a consumer is not known until the file is published: whether the period form hides the whole set, whether a designer can still change the Stepper's `disabled` property inside a NumberInput, and whether a Select's `options` slot still offers `.Select.Option` as a preferred component; **found 2026-11-29 for Select, in a separate file that uses the library: the slot's insert list does not offer `.Select.Option`, and copying an option from the slot in the layers panel and pasting it works**, so the Select part is settled and the NumberInput Stepper's `disabled` property and the Assets panel listing are still to check | Verification | The Figma library's `NumberInput` and `Select` | [figma/components/NumberInput.md](./figma/components/NumberInput.md), [figma/components/Select.md](./figma/components/Select.md), `.claude/commands/figma-publish.md` (item 6a) | The first publish of the Figma file to the team library |

## The repository, CI, release and maintenance

Scheduled maintenance already has its home in [02-tech-stack-and-structure.md](./02-tech-stack-and-structure.md) §3 ("Scheduled maintenance"); the rows below point there instead of repeating it.

**How a flake is handled:** rerun the failed job first; nothing is changed for one failure. A fix is proposed to the maintainer on a third failure of the same check
(not before), and a check that has been hardened stays listed until it has run clean for a release. A flake that is not in the repository's
code (a runner, a registry) is listed only if it can block a release (`RELEASING.md`).

| Item | Kind | Affects | Detail | Waits on |
|---|---|---|---|---|
| The `browser-tests` job runs on a pinned Ubuntu image while GitHub moves `ubuntu-latest` to 26.04 (window ends 2026-11-19) | Maintenance | CI | [02](./02-tech-stack-and-structure.md) §3 (Scheduled maintenance) | 2026-11-19: drop the pin if the job stayed green |
| Dependencies are refreshed by hand and nothing prompts it | Maintenance | The whole repository | [02](./02-tech-stack-and-structure.md) §3.2 and [ADR-0022](./adr/0022-dependency-updates-are-a-manual-refresh-pass-not-dependabot-version-prs.md) | The next refresh pass |
| The accepted `deepmerge` advisory (dev-only, never shipped) stays accepted until a release past the fixed version reaches the registry; the override and its `ignoreGhsas` entry then change together | Maintenance | `packages/tokens` build | [02](./02-tech-stack-and-structure.md) §3.1 and §3 (Scheduled maintenance) | A `deepmerge` release at or past 4.3.2, checked at each refresh pass |
| The accepted `picomatch` advisory (high, build and test tooling only, no patched version exists) stays accepted until a release past 4.0.7 reaches the registry; the `ignoreGhsas` entry then goes | Maintenance | The whole repository's tooling | [02](./02-tech-stack-and-structure.md) §3.1 | A `picomatch` release past 4.0.7, checked at each refresh pass |
| The Radix packages are held on their current release train, because bumping one alone would split shared packages across versions | Maintenance | `@dbm-system/components` | [02](./02-tech-stack-and-structure.md) §3 (Scheduled maintenance) | A decision to move the whole family together, which would supersede the pins in several ADRs; not a security fix |
| The release's Test step fails with `window is not defined` after the tests pass (a slow runner) | Flake | Release workflow | `RELEASING.md` (troubleshooting) | A rerun of the failed job |
| Fails in CI only, passes on a rerun: the `TimePicker` arrow-key check, the `Toolbar` forced-colours check, `tokenize` ratio, the `EditableText` and `RatingInput` forced-colours and hover-preview checks, the `Menu` sheet-submenu check, the `Carousel` effects accessibility check, the `DataTableListPage` announcement unit test, and the `tsup` temporary-file race in lint | Flake | CI | This row is the record; a check's own review file where it keeps one | A third failure of the same check |
| Fails in a full local real-browser Storybook run only, passes alone: the field focus rings, `TimePicker` width, `ConfirmDialog` and `ContextMenu` scrim presses, `Calendar` week hover, `Form` busy state, `DataTableListPage` real-mouse removal, `MultiSelect` list width, `AppShell` print and `ImageViewer` pan-coast | Flake | Local runs | This row is the record | A third failure of the same check; `AppShell` print and `ImageViewer` pan-coast have already failed more than once, so the next failure of either is the trigger |
| Hardened and watched: the `ColorPicker` recent-row close wait (5 s) and the `TableOfContents` row and dropdown checks (a settle wait and 5 s closing waits) | Flake | CI and local runs | This row is the record | A failure after the hardening |
