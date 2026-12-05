---
description: Load context for a session (general with no argument; reads only what the task needs when one is given; verifies against the repo, then waits)
argument-hint: <optional task, e.g. "build the Dialog organism", "review Tabs", "fix the docs site build">
---

This is the DBM System project (@dbm-system npm scope, monorepo at this path). Before any work, get up to speed. This is a context-loading step only: make no code or guideline changes.

Task (may be empty): $ARGUMENTS

CLAUDE.md and my memory are already loaded; don't re-read them. Pick the mode:

- **No task given: general mode.** Get a picture of where the project stands, so whatever I ask next starts informed. Do not ask me for a task first.
- **A task given: task mode.** Read only what that task needs.

**Keep the context small.** This step only orients; the command that follows reads its own sources in detail.

- Read sections, not whole files: find a section with `grep -n` on its heading, then read that range. The numbered guidelines run from 40 KB to over 100 KB each, so a whole-file read of several of them fills most of the session.
- Read one file per call. Never print several files in one command, and never read a saved oversized output in full.
- Don't read what the next command reads anyway (`/plan-component`, `/review-component`, `/plan-template`, `/review-template`, `/plan-figma-component`, `/review-figma-component`, `/build-figma-component`): name those guidelines and leave them to it.
- For the git history run `git log -15 --format='%h %<(100,trunc)%s'` once (the subjects are long), and `git status -sb`, which also shows what is unpushed.

## General mode (no task)

1. Read `guidelines/open-items.md` (what is unresolved in the design system, the packages and their pipeline), `guidelines/01-vision-and-goals.md` §13 (the roadmap and each phase's status) and the status sentences at the top of `guidelines/04-component-inventory.md` (what is built, what is next, the templates' build order).
2. Verify against the repo, not the docs: run `pnpm check-guidelines`, `git status -sb` and the short `git log` above, and look at what changed recently (`git log -15 --name-only --format=` piped to `sort -u`, not the diffs).
3. Reply with a short summary:
   - which phase the project is in and what is in flight (unpushed or uncommitted work, anything built but not Finalized);
   - what the inventory and the roadmap say comes next;
   - known flakes, accepted advisories and open decisions that could affect the next task (from `guidelines/open-items.md`, and my memory index for anything not yet there);
   - anything `check-guidelines` or the git state flagged;
   - the commands that fit the likely next steps: `/plan-component`, `/review-component`, `/plan-template`, `/review-template`, `/refresh-deps`, `/verify`, `/after-push`, `/build`.

## Task mode (a task given)

1. Work out what kind of task it is, and say so: a **component** (atom, molecule, organism), a **template** (a shell or a page), a **Storybook or Docs change**, a **token change**, a **dependency or tooling change**, a **docs site change**, a **guideline change**, or something else.
2. Read the guidelines this task needs. Choose them with CLAUDE.md's "Where to look before you build something" table and `guidelines/01-vision-and-goals.md` §13 (the roadmap). State which ones you chose and why, read the sections the task needs (not whole files), and skip the rest. Typical sets:
   - **a component:** its entry in `04-component-inventory.md` and in `componentCatalog.json`, and its review file if it has one; name `05`, `06` §8–§9 and `07` §4–§6 for `/plan-component` or `/review-component` to read, rather than reading them here;
   - **a template:** its rows in `04` (Templates, its build order and naming rule) and the decisions of ADR-0179 and ADR-0184; name `05` §1 and §8, `06` §9 and `07` §3–§6 and §11 for `/plan-template` or `/review-template`;
   - **the Figma library:** the status paragraph of `guidelines/figma/README.md`, the component's row and batch in `guidelines/figma/components/README.md` (status table and build order), its own file there if it is drawn, and its review file's opening status; leave `guidelines/figma/02-component-rules.md`, `guidelines/figma/01-plan.md` §4–§6 and the ADRs to `/plan-figma-component` or `/review-figma-component`;
   - **a token:** `03-token-system-spec.md`; **a dependency or tool:** `02-tech-stack-and-structure.md`; **the docs site:** `guidelines/docs-site/`.
3. Check `guidelines/open-items.md` for rows that affect the task (and `guidelines/docs-site/05-open-items.md` for a docs site task). Verify against the repo, not the docs: run `pnpm check-guidelines`, `git status -sb` and the short `git log` above, and list the packages or folders the task touches (file names and sizes, not their contents).
4. Reply with a short summary:
   - the task as you understand it, and its kind;
   - what already exists for it, and what the relevant guidelines require;
   - open decisions, known flakes or accepted advisories that could affect it (from the open-items rows you found);
   - anything `check-guidelines` or the git state flagged;
   - the command that fits next, if one does: `/plan-component` or `/plan-template` before building something new, `/review-component` or `/review-template` for a finished one, `/plan-figma-component` or `/review-figma-component` for the Figma library, `/verify` before a commit or a push.

Then wait for my instruction.
