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
| An Escape pressed during IME composition in `TagsInput`, `MultiSelect` or `DatePicker` inside a `Dialog` leaves the field's text alone but still closes the Dialog (seen with a synthetic composing event) | Check | `Dialog`, `AlertDialog` | [useHoldEscape test](../packages/components/src/internal/useHoldEscape.test.tsx) | A real IME in a real browser, to confirm; if it reproduces, `Dialog` and `AlertDialog` ignore an Escape with `isComposing` |
| VoiceOver in Safari skipped `Calendar`'s days because of a focus ring drawn inside them as an outline (audit finding 042). Nine other places with that ring read every item (the maintainer, 2026-12-25): `Menu`, `Menubar`, `Tabs` (underline and outlined), `EditorTabs`, `ToggleGroup`, `Toolbar`, `NavigationMenu` and `Sidebar`. The rest, most of them a single stop, were not checked one by one | Check | The other components with a negative `outline-offset` | [Calendar review](./component-reviews/Calendar.md), `05-component-api-conventions.md` §6 | A report that one skips; it then gets `Calendar`'s ring |
| Every app loads the CSS for every component, about 67 KB gzipped (audit finding 055). A file per component would be about 11 KB for ten common ones, and 13 components looked the same with it at rest, in either import order. Hover, focus and the other components were not compared, and a forgotten import leaves a component unstyled with no error | Decision | `styles.css` | [ADR-0291](./adr/0291-each-component-also-has-a-path-of-its-own-over-one-entry-only-a-wrapper-file-in-each-app-or-marking-the-internal-files.md) | A request for it from someone using the package, or a landing page of our own that needs it |
| `TimePicker`, `TimeRangePicker`, `DatePicker` and `DateRangePicker` read an input method's digits wrongly: composing full-width `12` in the first part gives 11 there and 21 in the next, since every step of the composition is taken as new digits (seen 2026-12-26 with Chromium's simulated input method) | Defect | The four pickers | This row is the record; `PinInput` had the same kind of fault ([PinInput.md](component-reviews/PinInput.md)) | The maintainer's go-ahead: the four are Finalized |
| Figma 1.2.0 is not published. Its Changelog entry is started and gathers every Figma change from the consumer audit fixes; the date, the code version and the cover's version stamp are set on the day of the publish | Maintenance | The Figma library | [figma/06-maintenance.md](./figma/06-maintenance.md) | The last audit fix and the npm release it ships in, then the maintainer's publish |

## The repository, CI, release and maintenance

Scheduled maintenance already has its home in [02-tech-stack-and-structure.md](./02-tech-stack-and-structure.md) §3 ("Scheduled maintenance"); the rows below point there instead of repeating it.

**How a flake is handled:** rerun the failed job first; nothing is changed for one failure. A fix is proposed to the maintainer on a third failure of the same check
(not before), and a check that has been hardened stays listed until it has run clean for a release. A flake that is not in the repository's
code (a runner, a registry) is listed only if it can block a release (`RELEASING.md`).

| Item | Kind | Affects | Detail | Waits on |
|---|---|---|---|---|
| Dependencies are refreshed by hand and nothing prompts it | Maintenance | The whole repository | [02](./02-tech-stack-and-structure.md) §3.2 and [ADR-0022](./adr/0022-dependency-updates-are-a-manual-refresh-pass-not-dependabot-version-prs.md) | The next refresh pass |
| The accepted `deepmerge` advisory (dev-only, never shipped) stays accepted until a release past the fixed version reaches the registry; the override and its `ignoreGhsas` entry then change together | Maintenance | `packages/tokens` build | [02](./02-tech-stack-and-structure.md) §3.1 and §3 (Scheduled maintenance) | A `deepmerge` release at or past 4.3.2, checked at each refresh pass |
| The accepted `picomatch` advisory (high, build and test tooling only, no patched version exists) stays accepted until a release past 4.0.7 reaches the registry; the `ignoreGhsas` entry then goes | Maintenance | The whole repository's tooling | [02](./02-tech-stack-and-structure.md) §3.1 | A `picomatch` release past 4.0.7, checked at each refresh pass |
| The Radix packages are held on their current release train, each at one exact version ([ADR-0273](./adr/0273-every-radix-package-is-asked-for-by-one-exact-version-over-pinning-only-the-overlay-packages-or-leaving-ranges-to-the-lockfile.md)), because bumping one alone would split shared packages across versions | Maintenance | `@dbm-system/components` | [02](./02-tech-stack-and-structure.md) §3 (Scheduled maintenance) | A decision to move the whole family together, which would supersede the pins in several ADRs; not a security fix |
| The release's Test step fails with `window is not defined` after the tests pass (a slow runner) | Flake | Release workflow | `RELEASING.md` (troubleshooting) | A rerun of the failed job |
| Fails in CI only, passes on a rerun: the `TimePicker` arrow-key check, the `Toolbar` forced-colours check, `tokenize` ratio, the `EditableText` and `RatingInput` forced-colours and hover-preview checks, the `Menu` sheet-submenu check, the `Carousel` effects accessibility check, the `DataTableListPage` announcement unit test, and the `tsup` temporary-file race in lint | Flake | CI | This row is the record; a check's own review file where it keeps one | A third failure of the same check |
| Fails now and then in a full local run, passes alone: `Toast`'s "Focus in the fan spreads it out" (timed out at 15 s) and `ImageViewer`'s "A caption too long for its box" (the scroll position was read before the scroll ended). Seen once each, 2026-12-25, and not on the commit before (four runs) | Flake | The local Storybook run | This row is the record | A second failure of either; for `ImageViewer` the fix is to wait for the scroll to end |
| Fails in a full local real-browser Storybook run only, passes alone: the field focus rings, the `Sidebar` "Groups that open" interaction (once, 2026-12-25), `PageShell`'s "Choosing a link in the bar with a real click" (once, 2026-12-25), `TimePicker` width, `ConfirmDialog` and `ContextMenu` scrim presses, `Calendar` week hover, `Form` busy state, `DataTableListPage` real-mouse removal, `MultiSelect` list width, `AppShell` print and `ImageViewer` pan-coast | Flake | Local runs | This row is the record | A third failure of the same check; `AppShell` print and `ImageViewer` pan-coast have already failed more than once, so the next failure of either is the trigger |
| Hardened and watched: the `ColorPicker` recent-row close wait (5 s) and the `TableOfContents` row and dropdown checks (a settle wait and 5 s closing waits) ; both failed again in full local runs on 2026-12-25, on the last commit as well as on the accessibility fixes, and pass alone (`TableOfContents`: the pill's menu was open again after it had closed; `ColorPicker`: the row was still on the page) | Flake | CI and local runs | This row is the record | Due: they failed after the hardening, so find the cause rather than wait longer |
