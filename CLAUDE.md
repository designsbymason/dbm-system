# DBM System

## What this is
An agentic React component library built for both AI coding agents and human developers to compose web and enterprise applications quickly, consistently, and accessibly — token-driven, with a strong TypeScript + JSDoc contract so agents can work against a structured, predictable API (canonical wording: `guidelines/01-vision-and-goals.md` §1). Published to npm under the `@dbm-system/*` scope (MIT licensed), the five public packages (the four libraries and the MCP server) at one version, through the release workflow in `RELEASING.md`; the API is pre-1.0 (`guidelines/01-vision-and-goals.md` §13, Phase 8). Also home to the documentation: Storybook, hosted at dbm-system.com/storybook/, and a website with the home page and the agent files (`guidelines/docs-site/`). A Figma component library, derived from the same tokens, is a separate deliverable, published at its own version, 1.2.0 (Phase 11; plan, status and upkeep in `guidelines/figma/`).

**Before making any structural or architectural change, check `guidelines/` — don't assume or re-derive decisions that are already made there.**

## Core principles
- **No/limited dependencies.** Every dependency must be justified. Currently approved: Radix UI Primitives (accessibility/interaction layer) and Phosphor Icons (wrapped by `packages/icons`), and, for `packages/mcp` only, the MCP TypeScript SDK with Zod ([ADR-0231](guidelines/adr/0231-the-mcp-package-depends-on-the-mcp-typescript-sdk-and-zod-over-a-hand-written-protocol-layer.md)); the components package takes no runtime dependency outside Radix and icons. Animation is CSS transitions and keyframes driven by the motion tokens; no animation library is approved for the published packages; an app such as the docs site decides its own ([ADR-0140](guidelines/adr/0140-the-design-system-takes-no-animation-library-and-animates-with-css-and-the-motion-tokens-over-keeping-motion-as-an-optional-peer-dependency.md)).
- **Free/open-source tooling only** — no paid SaaS in build, test, or hosting pipelines. See `guidelines/02-tech-stack-and-structure.md` for the full approved stack.
- **Tokens are the single source of truth.** Never hardcode a color, spacing value, font size, radius, shadow, or duration in component code — reference a semantic token. If a needed token doesn't exist yet, add it to the token layer first, don't inline a value.
- **Semantic over primitive.** Components reference semantic tokens (`color.bg.brand`, `space.4`) never primitives (`color.purple.600`) directly. This is what makes multi-theme/multi-brand switching work without touching component code.
- **Accessibility is not optional.** WCAG 2.2 AA minimum on every component (contrast, keyboard nav, focus states, ARIA). Run contrast checks on any new color pairing rather than assuming — see the methodology in `guidelines/03-token-system-spec.md`.
- **Atomic design tiering**: atoms → molecules → organisms → templates. Check `guidelines/04-component-inventory.md` for where a new component belongs before creating it.
- **Every component needs full TypeScript types + JSDoc** — this is what feeds the auto-generated agent-readable component manifest. Undocumented props are incomplete work, and the build enforces it: the components build and `pnpm check-manifest` fail on an undocumented prop, component, part, hook or function.
- **A change to a published package carries a changeset, in the same working session.** Any change under `packages/{components,tokens,utils,icons,mcp}` that a consumer would see (a component's look, behaviour or API, a token value, an icon, an MCP tool) gets a `.changeset/<name>.md` (`patch`, or `minor` for a breaking change before 1.0, written for a reader, `RELEASING.md` step 1) committed with it, or straight after as its own commit, so the next Version Packages pull request ships it. Docs, guidelines, tests, stories, `.claude/` and `scripts/` alone need none. Before reporting a package change done, check `.changeset/` for its entry. `pnpm check-changeset` enforces it (CI on every push and pull request, and the `.githooks/pre-push` hook); `pnpm changeset --empty` says a change needs no release.
- **A change to a component drawn in Figma checks its Figma twin before it is reported done.** Run `/figma-drift <Name>` (`pnpm figma-nudge` lists the drawn components a change touched); if it differs, show the exact Figma change and wait for approval before touching the file (`guidelines/figma/06-maintenance.md`).
- **Never commit and push without explicit confirmation.** You may stage and commit locally as a checkpoint, but never run `git push` (including force-push) without showing me exactly what's being pushed and getting an explicit go-ahead first. This applies to every phase, not just initial setup.
- **Security is not optional.** See "Security practices" below — applies to every phase, not just repo setup.
- **Responsive is not optional**, same standing as accessibility — every component works across the full breakpoint scale, not desktop-first with mobile bolted on later.
- **Self-verify before reporting a task done.** Actually run lint/build/test and report real results — never report completion based on code "looking right."
- **Update `guidelines/*.md` directly as decisions are made — no need to ask first, but always surface what changed.** These are the source of truth I control, but chat scrolls away and `guidelines/*.md` persists, so record real decisions as they happen rather than gating every edit on a round trip. **These numbered files are a current-state reference, not a changelog.** A real architecture/API decision — a genuine fork in the road, or something that constrains how future components must be built — gets its own entry in `guidelines/adr/` — effectively immutable once published: a changed decision gets a new superseding ADR, and only a small correction to a detail may be amended in place, marked (see that folder's own README for the template and the rule) instead of being narrated inline; the numbered doc then just points to it (`See ADR-0012`). A component's own review findings (from a `06-engineering-standards.md` §9 pass) go in `guidelines/component-reviews/ComponentName.md` instead (see that folder's own README) — `07-storybook-and-documentation-standards.md` §6 then just links to it via a one-line status-table row. Routine iteration — a debugging dead-end, a step-by-step verification log, an intermediate wrong turn — doesn't get recorded in any of these; it belongs in the commit message. See `guidelines/06-engineering-standards.md` §8 for the full rule (when this applies, and the one carve-out — a rewrite of a standing process rule itself is worth flagging prominently even though it doesn't need pre-approval).
- **Full engineering discipline** (clean code, scalability, performance, error handling, browser/SSR targets, i18n stance) is in `guidelines/06-engineering-standards.md` — read it alongside this file, not as an optional extra.

## Security practices
- **Never commit secrets.** No API keys, tokens, `.env` files, or credentials in the repo, ever — including in commit history, code comments, test fixtures, or Storybook examples. Use `.env.example` with placeholder values to document what's needed.
- **`.gitignore` must cover:** `.env`, `.env.*` (except `.env.example`), `node_modules`, build outputs (`dist`, `.turbo`, `build`), OS/editor cruft (`.DS_Store`, `.vscode/*` except shared settings), and any local credential/config files.
- **Dependency security:** GitHub Dependabot alerts and security updates are enabled; version-update PRs are off (pull requests are enabled for collaborators only, [ADR-0172](guidelines/adr/0172-pull-requests-are-enabled-for-collaborators-only-and-issues-are-on-over-keeping-both-off-or-opening-contributions-to-everyone.md)). Vulnerabilities are handled by hand (`guidelines/02-tech-stack-and-structure.md` §3.1), routine updates in a periodic manual refresh pass. `pnpm audit` runs in CI.
- **Secret scanning:** GitHub secret scanning + push protection (free for public repos) should be enabled at the repo level — flag this to me if it isn't, since it's a repo setting, not something committed in code.
- **Static analysis:** GitHub CodeQL (free for public repos) runs as its own workflow (`codeql.yml`) on pushes, pull requests and weekly — it catches common vulnerability patterns (XSS, injection).
- **Component-level security:** no `dangerouslySetInnerHTML` without explicit sanitization (relevant for anything rendering user-provided content — `CodeBlock`, `Combobox`, rich text areas); no `eval` or dynamic `Function` construction; sanitize any component that accepts and renders external URLs or HTML.
- **Publish security:** releases use npm provenance and trusted publishing (OIDC, no long-lived token stored as a secret, [ADR-0211](guidelines/adr/0211-the-release-job-runs-its-own-checks-and-the-first-publish-is-by-hand-before-trusted-publishing-takes-over-over-relying-on-ci-for-the-version-pull-request-or-a-stored-npm-token.md), `RELEASING.md`), never a classic npm token; 2FA is required on the npm account and the organization. Never store an npm token as a repository secret, even temporarily.
- **A pre-push hook blocks a push to `main` that changes a published package without a changeset** (`.githooks/pre-push`, the same `core.hooksPath` setting as the guard below).
- **A pre-commit guard blocks private and credential material** (`.githooks/pre-commit`: `.local/`, `.env`, key files, credential-shaped text, the strings in the gitignored `.local/blocked-strings.txt`, and a commit email that is not the GitHub no-reply address). Turn it on once per clone with `git config core.hooksPath .githooks`; details in `guidelines/docs-site/06-gitignore-and-private-notes.md`.
- **`guidelines/` is public and permanent.** Never add secrets, credentials, personal identifying information, or client/business-sensitive details to any file in `guidelines/` — the repo is public and git history is effectively permanent, so anything committed there should be treated as visible forever. If a task would involve writing something sensitive into a guideline doc, stop and ask rather than proceeding.

## Repo structure
```
apps/
  docs/            The website's home page (Astro with React islands; Storybook is the documentation,
                     ADR-0220). Built and checked on every push and live at dbm-system.com (the
                     PUBLISH_DOCS_SITE switch in pages.yml; "false" puts the placeholder from
                     .github/pages/ back at the root). Also writes the agent files at assembly (a Markdown copy of each Docs page,
                     llms.txt, llms-full.txt), published either way, and the site's
                     third-party-licenses.txt (ADR-0295)
  storybook/        Wrapper for the public Storybook build (currently a stub; the build is already
                     published at dbm-system.com/storybook/ by .github/workflows/pages.yml — the
                     Storybook actually used today lives in packages/components/.storybook/,
                     not here)
scripts/            Repo-level checks CI runs from the root: `check-publish` (publint and attw on each
                     packed public package, its packed package.json, the `"use client"` marker on the components package's entries, a path of its own for every component (ADR-0291), the package's size and the stylesheet size the docs state, the `@dbm-system/mcp` bin's shebang and executable bit, every icon name in the generated icons package, and the consumer guide's imports and install line) `check-changeset` (a change to a published package's source has a changeset in the same range of commits) `check-figma-map` (the map from each drawn Figma component to the code matches the built manifest, and its status table is current) `figma-nudge` (prints which drawn components or tokens a change touched, never fails) `figma-sync` (writes the Figma payloads from the tokens, catalog and manifest; the `/figma-sync` command runs it) `check-action-pins` (every GitHub Action in the workflows is named by its full commit) `check-radix-single-copy` (one version of each shared
                     Radix package in the lockfile, and no Radix range in a published package) `check-manifest` (the component manifest builds,
                     nothing is undocumented, what the build shipped matches the source, and
                     the generated lists in packages/components/AGENTS.md and below in this file are
                     current and what AGENTS.md's text names exists; `sync-agents` rewrites them; the components package's own `check-manifest-code` typechecks every example and listed value in it, ADR-0286) and
                     `check-fresh-app` (the packed packages install into an empty app and style a
                     component, bundled with esbuild and webpack, and a Next.js App Router server page
                     imports them with icons and hydrates, `require()` and the `nodenext` types work, an Astro page builds, the Testing guide's setup passes in jsdom, `base.css` paints the page and the first theme does not fade in, one version of each Radix package is installed, pickers work in a dialog, and the MCP server started from that app reads what is installed there; also run weekly by fresh-install.yml; needs Chromium and the network) and `check-package-managers` (the packed packages install with npm, yarn 1 and 4 and Bun, with one version of each Radix package, bundle and render on the server; weekly in fresh-install.yml, not on a push; `--published` checks the release on npm; needs the network)
packages/
  tokens/           Source of truth for all design tokens (primitive + semantic + component layers)
  utils/             Small framework-agnostic utils (classname merging, ref merging,
                     the `mergeDefined` helper for `labels` props, responsive style
                     helpers, `formatRelativeTime`, the `useAnnouncement` live-region hook, the
                     `useWindowedList`, `useSortable`, `useIsScrollable`, `useScrollEdges` and
                     `useResolvedResponsiveValue` hooks (internal), the persistent-storage
                     helpers `usePersistentDismiss` and `useRecentCommands` share (internal),
                     the `usePersistentDismiss` and `useRecentCommands` hooks, token types) — components import
                     Radix UI Primitives directly, not through this package. What a
                     consumer is meant to call (`usePersistentDismiss`, `useRecentCommands`, `formatRelativeTime`, the `Responsive`/
                     `SpaceValue`/`Breakpoint` types) is re-exported from the
                     components package, so one install covers it
  icons/             Phosphor Icons wrapper, generated by its scripts/build.mjs (ADR-0274)
  components/        The actual DBM component library (published npm package; each component's tier and category are in src/componentCatalog.json) — atoms,
                     molecules and organisms, plus src/templates/ (shells that ship,
                     AppShell and PageShell, which are components in the template tier and
                     sit with the others in Storybook; page-level templates are story-only
                     examples, ADR-0179, ADR-0226). Shared internals live in src/internal/. Also holds its own .storybook/ config, src/foundations/
                     (Storybook-only token reference pages) and src/guides/ (the Getting
                     started page and guide pages); neither is shipped in the package)
  manifest/          Private build tool (not published): generates the JSON component manifest
                     from TS + JSDoc; the components build runs it
  mcp/               The read-only stdio MCP server (@dbm-system/mcp, ADR-0229 to ADR-0231): answers an agent's
                     questions about components, hooks, functions and tokens from the files the packages
                     ship. A program run with npx, not a library; one of the five public packages
  eslint-config/      Shared lint rules
  tsconfig/           Shared TypeScript configs
guidelines/          Internal reference docs — current-state specs, inventories, conventions, and open-items.md
                       (what is unresolved in the design system, the packages and their pipeline).
  adr/                Individual, effectively immutable Architecture Decision Records (the "why"
                       behind a real fork-in-the-road decision) — numbered 01-07 files
                       point here rather than narrating decisions inline.
  component-reviews/  One living file per component holding its own review findings —
                       moved out of 07's own §6 so that file stays a compact status table
                       instead of growing unbounded as more components get reviewed.
```

## Stack quick reference
TypeScript (strict) · React 18+ · Turborepo · pnpm workspaces · Radix UI Primitives · CSS Modules + CSS Custom Properties · Style Dictionary (token build) · tsup · Vitest + React Testing Library · jest-axe · Storybook 10 · Changesets · GitHub Actions

Full rationale for each choice: `guidelines/02-tech-stack-and-structure.md`.

## Where to look before you build something
| Task | Check first |
|---|---|
| Adding/changing a design token | `guidelines/03-token-system-spec.md` |
| Building a new component | `guidelines/04-component-inventory.md` (tier + scope); then its entry in `packages/components/src/componentCatalog.json` and a `Components/{Name}` story title (`guidelines/07-storybook-and-documentation-standards.md` §3, ADR-0225) |
| Building a template (a shell that ships, or a story-only page) and in what order | `guidelines/04-component-inventory.md` (Templates, with its build order), ADR-0179 and ADR-0226 (a shell is `Components/{Name}` with a catalog entry; a page is `Templates/{Name}`) |
| Unsure about a dependency or tool choice | `guidelines/02-tech-stack-and-structure.md` |
| Changing the MCP server (`packages/mcp`): its tools, how it finds a project, its docs | ADR-0229 to ADR-0232, `guidelines/01-vision-and-goals.md` §13.1, and the tool-names test in `packages/mcp/src/docs.test.ts`, which holds the README, the Storybook page and `AGENTS.md` to the registered tools |
| Overall project goals/scope | `guidelines/01-vision-and-goals.md` |
| A component's props, file structure, or definition of done | `guidelines/05-component-api-conventions.md` |
| Reviewing or finalizing a component, or how to work across sessions | `guidelines/06-engineering-standards.md` (§8 process rules, §9 review checklist) |
| A Storybook story, Docs page, or a story's "Show code" snippet | `guidelines/07-storybook-and-documentation-standards.md` (§4 template, §4.2 snippets) |
| The docs website (plan, structure, landing page, Storybook's role) | `guidelines/docs-site/` |
| The Figma library: its plan, the rules for which props become Figma properties, the map from each drawn component's Figma properties to the code, per-component decisions, naming, and how an agent designs with it or builds from a design | `guidelines/figma/` (start with its README; the map is `component-map.json`, checked by `pnpm check-figma-map`) |
| Changing a published package end to end (checks, changeset, CI, baselines, the release, pulling it, Figma), making a release, or anything about npm publishing, trusted publishing or the release workflow | `RELEASING.md` (and ADR-0176, ADR-0211) |
| Understanding *why* a past architecture/API decision was made | `guidelines/adr/` |
| What is unresolved in the design system or the packages (decisions, defects, standards shortfalls, unreviewed builds), or logging a new one | `guidelines/open-items.md` |

To start a session, run `/start [task]` (`.claude/commands/start.md`): with no task it gives a general picture of where the project stands (phase, what is in flight, what is next, flakes and open decisions, read from `guidelines/open-items.md`); with a task it reads only the guidelines that task needs. Either way it verifies against the repo with `pnpm check-guidelines` and reports before any work.

Other project commands, in `.claude/commands/`: `/plan-component <Name>` (propose scope, API and tokens; writes nothing), `/review-component <Name>` (the §9 review as a prioritized list; no edits), `/plan-template <Name>` and `/review-template <Name>` (the same two for a template, a shell or a page), `/refresh-deps` (the §3.2 dependency pass as a plan), `/verify` (the steps CI runs, one after another, on the working tree; `quick` for lint, guidelines and unit tests; read-only), `/after-push` (classify the push, watch CI if it contained code, report per job), and `/build` (the packages, Storybook and the home page assembled into the local site-preview, starting its server if it is not running; `site-preview` rebuilds only the home page, reusing the last Storybook build). For the Figma library (`guidelines/figma/`): `/plan-figma-component <Name>` (properties, matrix and tokens; writes nothing), `/build-figma-component <Name>` (draw it from the agreed plan, stopping at a review gate), `/review-figma-component <Name>` (audit a drawn component; no edits), `/figma-sync [tokens|styles|icons|components]` (regenerate and send the payloads, then verify), `/figma-drift [Name]` (what has drifted from the code; reads only), `/figma-status` (where the library stands; reads only) and `/figma-publish` (publish a new version of the library; writes nothing until each step is approved). `/release` walks a published-package change from its checks to the pulled release and says where you are; it pushes, merges and publishes nothing without a yes.

## Component index (auto-synced)
The list below is generated from the component manifest: every public component by tier and category, then the helpers (components that support another and have no page of their own), the hooks and the functions, names only. `pnpm sync-agents` rewrites it (the same list is in `packages/components/AGENTS.md`) and `pnpm check-manifest` fails in CI when it is stale, so never hand-edit between the markers. Read it before building anything, to see what exists instead of guessing or hallucinating a component; `guidelines/04-component-inventory.md` has each one's tier and scope, and after a build `packages/components/dist/manifest/index.json` has a sentence on each.

<!-- AUTO-GENERATED-COMPONENT-INDEX:START -->

**Atoms**

- Data Display: Avatar, Badge, Skeleton, Tag
- Feedback: ProgressBar, ProgressCircle, Spinner
- Inputs: Button, Checkbox, CloseButton, FieldError, FieldHelperText, FieldLabel, IconButton, Input, Radio, Switch, Textarea
- Layout: Affix, AspectRatio, Bleed, Box, Center, Container, Divider, GridItem, Spacer, Stack
- Media: Icon, Image, Indicators
- Navigation: BackToTop
- Overlay: Backdrop, Collapse, Tooltip
- Typography: Blockquote, Code, Heading, Highlight, Kbd, Link, ListItem, Text
- Utility: ClientOnly, DirectionProvider, FocusTrap, LabelsProvider, Portal, SkipLink, ThemeProvider, VisuallyHidden

**Molecules**

- Data Display: AvatarGroup, Card, DescriptionList, EmptyState, Pagination, Stat, Table, TableToolbar
- Feedback: Alert
- Inputs: ButtonGroup, Calendar, CheckboxGroup, EditableText, FieldGroup, FormField, NumberInput, PasswordInput, PinInput, RadioGroup, RangeSlider, RatingInput, SearchInput, Select, Slider, TagsInput, TimePicker, TimeRangePicker, ToggleGroup, Toolbar
- Layout: Grid, PageHeader, ScrollArea, Splitter
- Navigation: Breadcrumb, TableOfContents, Tabs
- Overlay: Accordion, HoverCard, Popover
- Typography: CodeBlock, List

**Organisms**

- Data Display: DataTable, Timeline, Tree
- Feedback: Toast
- Inputs: ColorPicker, Combobox, DatePicker, DateRangePicker, FileUpload, Form, MultiSelect
- Media: Carousel, ImageViewer
- Navigation: CommandPalette, EditorTabs, Menu, Menubar, Navbar, NavigationMenu, Sidebar, Stepper
- Overlay: AlertDialog, ConfirmDialog, ContextMenu, Dialog, Drawer, Tour

**Templates**

- Shells: AppShell, PageShell

**Helpers:** HoverCardProvider, ImageViewerButton, TooltipProvider

**Hooks:** useAppShell, useCommandPaletteController, useContextMenuController, useDataTable, useDirection, useFormController, useFormState, useImageViewerController, useMenubarController, usePersistentDismiss, useRecentCommands, useSidebar, useTheme, useToast

**Functions:** createToaster, filterTree, formatRelativeTime, registerCodeLanguage

<!-- AUTO-GENERATED-COMPONENT-INDEX:END -->

If a task requires a decision that isn't covered in `guidelines/`, flag it rather than guessing — these documents are meant to be the standing source of truth, and gaps should get filled in explicitly, not improvised silently.
