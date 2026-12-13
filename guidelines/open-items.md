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
| Two Figma parts are named with a leading period to keep them out of the library publish, `.NumberInput.Stepper` and `.Select.Option`. Settled by the 1.0.0 publish: a period part is not published with the library, but a designer can still see it in the component's layers and copy and paste it (for Select, the slot's insert list does not offer `.Select.Option`, and pasting a copied option works). Still to check in a file that uses the library: whether a designer can change the Stepper's `disabled` property inside a NumberInput, and whether the Assets panel lists the hidden parts | Verification | The Figma library's `NumberInput` and `Select` | [figma/components/NumberInput.md](./figma/components/NumberInput.md), [figma/components/Select.md](./figma/components/Select.md) | The maintainer, in a file that uses the published library |
| A large `Stat` beside its icon is wider than a very narrow card: in its Docs preview at 320px (a card about 130px wide) the value spills out. The story view fits, and `fitValue` in that demo made the number unreadable | Defect | `Stat` | [Stat.md](./component-reviews/Stat.md), [Stat](../packages/components/src/molecules/Stat/) | A decision on what a large value does with so little room |
| `Button`'s `isLoading` sets the native `disabled` attribute, so a focused button that starts loading loses keyboard focus to the page, as `Switch` did before [ADR-0270](./adr/0270-a-loading-switch-is-aria-disabled-and-ignores-presses-over-being-natively-disabled.md). Seen by reading the code; not yet pressed in a browser | Defect | `Button`, `IconButton` if it shares it | [Switch.md](./component-reviews/Switch.md) | A go-ahead to change a Finalized component |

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
