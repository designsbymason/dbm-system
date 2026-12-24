# 0273 — Every Radix package is asked for by one exact version, over pinning only the overlay packages or leaving ranges to the lockfile

**Status:** Accepted · **Date:** 2026-12-24 · Extends [0052](./0052-dialog-wraps-radix-dialog-draws-its-scrim-with-backdrop-inside-radixs-overlay-and-pins-the-radix-family-to-one-release-train.md)

## Context
[ADR-0052](./0052-dialog-wraps-radix-dialog-draws-its-scrim-with-backdrop-inside-radixs-overlay-and-pins-the-radix-family-to-one-release-train.md) pinned `@radix-ui/react-dialog` exactly so that it shares one `dismissable-layer` with the other overlays, and later ADRs did the same for the menu, toast and navigation packages. Fifteen others kept a caret range, `react-popover` and `react-select` among them. This repository's lockfile held those to the shared versions, so every check here passed.

A consumer's install does not read that lockfile. On 2026-12-17 Radix published newer releases, and from then on a new install of `@dbm-system/components` got the pinned packages on `dismissable-layer` 1.1.19 and `focus-scope` 1.1.16, and the ranged ones on 1.2.5 and 1.3.5: 22 shared packages in two versions. Inside a `Dialog` or a `Drawer`, `Combobox`, `MultiSelect`, `DatePicker`, `ColorPicker` and `Popover` could not be used, `Select` could not be used with the keyboard, and Escape closed the dialog with the list (audit finding 035).

Radix packages name their own Radix dependencies by exact version, so exact versions here are enough to settle the whole tree.

## Decision
- A published package asks for every `@radix-ui/*` dependency by one exact version, never a range, all from one release train. They move together in the refresh pass (`02` §3.2, step 4).
- `check-radix-single-copy` fails on a Radix range in a published package's `package.json`.
- `check-fresh-app` requires one version of every Radix package in what a new install resolves, and uses a `Combobox` and a `Select` inside a `Dialog` there, with the mouse, the keyboard and Escape. It runs on every push and once a week (`fresh-install.yml`), because the packages Radix itself asks for by a range can still move between pushes.

## Alternatives considered
- **Pin only the four packages that carry the layer stack** (`popover`, `select`, `tooltip`, `hover-card`), as the audit suggested. It repairs the pickers, but a new install still gets 15 shared Radix packages in two versions, `presence`, `slot` and `react-primitive` among them, and versions of `Tabs`, `Slider`, `Accordion` and others that nothing here was tested with. A gzipped test page with the pickers is about 293 KB with every package pinned and 345 KB with ranges.
- **Move the family to the newest release and keep ranges.** Rejected: the next release that moves a shared package splits it again, and moving the train is a task of its own (`02` §3, Scheduled maintenance).
- **Make the Radix packages peer dependencies.** Rejected: the app would have to install and match 27 packages by hand, for something it never uses directly.
- **Bundle Radix into the package.** Rejected: it removes the split, but hides the versions from an app's own audit and update tools and ships a second copy to every app that uses Radix itself.

## Consequences
- A new install gets the versions this repository was tested with.
- A Radix fix, a security fix included, reaches consumers only through a DBM release, so the refresh pass and the advisory checks (`02` §3.1) carry that duty.
- An app that depends on other versions of the Radix packages itself still has a second copy, and a Radix overlay of its own does not share a layer stack with DBM's. No pin here can prevent that.
- A new Radix dependency is added at the version on the train, with no caret.

## Related
`02-tech-stack-and-structure.md` §3.2 (step 4) and §3 (Scheduled maintenance); [ADR-0064](./0064-menu-wraps-radix-dropdown-menu-on-the-pinned-release-train-holds-its-own-open-state-is-modal-by-default-and-opens-on-arrowup.md), [ADR-0069](./0069-toast-wraps-radix-toast-pinned-at-1-2-23-on-the-shared-layer-stack-over-a-hand-rolled-toast-or-the-newest-release.md); `component-reviews/Dialog.md`, `Drawer.md`, `Popover.md`, `Combobox.md`, `MultiSelect.md`, `DatePicker.md`, `ColorPicker.md`, `Select.md`.
