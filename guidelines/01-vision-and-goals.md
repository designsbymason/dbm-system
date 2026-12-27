# DBM System — Vision & Goals

**Project brief · Status: v1 in progress**

---

## 1. Executive summary

DBM System is an **agentic** component library. The word means the library is built for AI coding agents as much as for people: every component has full TypeScript types and JSDoc, a hand-written snippet for each example, and a token-driven API, so an agent can work against a structured, predictable contract and a developer gets the same clarity. It is a dependency-light React library built from first principles for the age of AI-assisted development, to build web and enterprise applications quickly, consistently, and accessibly.

**Canonical wording.** Other documents and pages quote these; change them here first.

| Tier | Where it is used | Wording |
|---|---|---|
| Tagline | Website hero, `README.md`, the placeholder page | Let your agent read the manual. |
| Lede | Under the tagline in the website hero, and the social image | An agentic React component library built for both AI coding agents and developers alike. |
| Manual sentence | The lede of "What your agent reads" on the home page | DBM System ships its manual as typed JSON. Before writing a line, an agent reads every component, prop and token: its type, its allowed values and its default. It builds from facts, not guesses. |
| Page title | The home page's `<title>` | DBM System: the agentic component library |
| One sentence | Meta descriptions, the npm `description`, the lead of the Getting started page | An agentic React component library for building web and enterprise applications quickly, consistently and accessibly, with a typed, token-driven API that AI coding agents and developers can both rely on. |
| Full definition | `README.md`, the GitHub repository description | An agentic React component library built for both AI coding agents and human developers to compose web and enterprise applications quickly, consistently, and accessibly. Token-driven, multi-brand, multi-theme (light/dark), and built with a strong TypeScript + JSDoc contract so AI agents can work against a structured, predictable API. |

It ships as versioned npm packages, backed by a token-driven multi-brand theming system, with Storybook as its public documentation, a website, and a companion Figma component library derived from the same design tokens.

The system is built and maintained using Claude Code, and its own component APIs, documentation, and metadata are being designed to be legible to AI agents from day one, not retrofitted for it later.

---

## 2. Problem statement

Most design systems were built for a world where a human developer reads documentation, copies a code example, and hand-wires props together. That workflow is changing: AI coding agents are increasingly the ones assembling UI, and they work best against APIs that are consistent, strongly typed, well-documented, and predictable — not against tribal knowledge, inconsistent prop naming, or documentation that assumes a human is scanning a rendered webpage.

At the same time, most existing design systems fall into one of two traps:
- **Heavy, opinionated, single-brand systems** that fight you the moment your product needs to look like *your* product, not the system's.
- **Unopinionated copy-paste collections** that give freedom but no shared upgrade path, no cross-project consistency, and leave accessibility and correctness as each team's individual problem.

DBM System exists to avoid both traps: a real, versioned, installable package — not copy-paste — but built dependency-light and token-driven enough that it can carry multiple brands and themes without becoming someone else's product.

---

## 3. Vision statement

**A modern, premium, fully accessible React design system — built on rigorous design tokens, agent-legible by design, and light enough on dependencies to be trusted as the foundation of any web or enterprise product.**

---

## 4. Goals & objectives

### Primary goals
1. **Agent-usable from day one.** Every component ships with complete TypeScript types and JSDoc sufficient to feed an auto-generated, machine-readable component manifest — giving AI agents a structured, authoritative contract instead of requiring them to infer behavior from scraped docs.
2. **Dependency-light.** Minimize what consumers are forced to install. Every dependency taken on (currently: Radix UI Primitives and Phosphor Icons through `packages/icons`) is a deliberate, justified exception, not a default.
3. **Free/open-source tooling throughout.** No paid SaaS anywhere in the build, test, or hosting pipeline — the system should be buildable and maintainable by anyone without a procurement conversation.
4. **Token-driven, multi-brand, multi-mode.** A rigorous 3-layer token architecture (primitive → semantic → component) that supports multiple brand themes and light/dark modes without touching component code.
5. **Accessible by default, not by retrofit.** WCAG 2.2 AA as the enforced floor on every component — contrast, keyboard navigation, focus handling, ARIA semantics — verified, not assumed.
6. **Comprehensive and scalable.** A component set complete enough to build real products without leaving gaps that force teams back to one-off custom components; an architecture that scales in component count without architectural rework.
7. **Premium, feature-rich, and unique.** Modern visual language, considered micro-interactions and motion, and API ergonomics that feel deliberate rather than default-generated. Components should be comprehensive enough to match or exceed mature design systems' feature sets for the same role, while staying visually and behaviorally identifiable as DBM's own rather than a generic primitive-library default. Operationalized as a formal review process — see `06-engineering-standards.md` §9.
8. **Cross-platform-ready foundation.** v1 targets web + enterprise on shared primitives; the token layer is structured so a future React Native package can consume the same source of truth without a redesign.

### Success criteria (what "done" looks like for v1)
- Component library installable via npm with no required runtime dependencies beyond React, Radix primitives and Phosphor Icons.
- Full token set (primitive + semantic) covering color, typography, spacing, radius, shadow, motion, breakpoints — with both v1 brand themes (Purple, Emerald) in light and dark mode, contrast-verified.
- A defined, documented component inventory covering atoms through organisms sufficient to build a real web/enterprise application end to end (forms, navigation, data display, feedback, overlays).
- Storybook instance covering every component, with accessibility and interaction tests passing in CI.
- Auto-generated component manifest accurately reflecting every published component's API.
- Published, versioned npm package with a working semver/changelog release pipeline.

---

## 5. Who this is for

- **AI coding agents** (Claude Code, and other agentic tooling) assembling UI on behalf of a developer — the primary novel audience this system is designed around.
- **Product/engineering teams** building web applications who want a real, installable, upgrade-path-having design system rather than a component pile.
- **Enterprise/internal-tooling teams** who need data-dense components (tables, forms, filters) alongside consumer-facing polish.
- **(Future) Designers**, once the companion Figma library exists, working from the same token source as engineering.

---

## 6. Scope

### In scope for v1
- React component library (web + enterprise, shared primitives)
- Full design token system: primitive + semantic layers, 2 brand themes × light/dark
- Phosphor Icons integration
- Storybook, hosted publicly as the documentation, with a website for the home page
- Component-level accessibility and unit testing
- Auto-generated JSON component manifest (agent-readable API contract)
- npm publishing pipeline (Changesets-based)
- Figma component library from the same token source, so Figma variables mirror the CSS custom properties 1:1 (published at its own version, [figma/](./figma/README.md))

### Explicitly deferred (not forgotten — sequenced later)
- **CLI scaffolder** for agent tooling — deferred until the component API is stable; building it against a shifting API means rebuilding it repeatedly. The MCP server is built and published, because it only reads the shipped manifest, token index and `AGENTS.md` ([ADR-0229](adr/0229-the-mcp-server-is-built-now-as-a-read-only-server-over-stdio-that-reads-the-shipped-files-over-waiting-for-a-stable-api-a-hosted-server-or-a-server-that-can-write.md))
- **React Native / mobile components** — token layer is built to support this later; actual mobile primitives are a separate future package
- **Component-layer tokens** — added incrementally as specific components need overrides, not pre-populated speculatively
- **3rd+ brand theme** — architecture supports it; not built until a concrete need exists

### Out of scope (not currently planned)
- Non-React framework support (Vue, Svelte, Angular components)
- A visual theme-builder tool (may be reconsidered post-v1)

---

## 7. Competitive landscape

DBM is not positioned against any one system. Component libraries and design systems for the web are a mature field, and the common approaches share a few patterns that DBM deliberately handles differently. (This repo does not name other design systems; see `06-engineering-standards.md` §8.)

**What the field commonly looks like**
- **Styling is tied to a build step or a runtime:** a CSS-in-JS library, a compile-time plugin or a utility framework the consumer has to adopt and configure.
- **The dependency footprint is large**, and a consumer inherits everything the library pulls in.
- **Theming and brand variation are an afterthought**, added to a single default look.
- **Accessibility is real but uneven:** strong where a component was designed with it first, thinner elsewhere.
- **Documentation is written for people.** It is hard for an AI coding agent to read structured facts such as props, constraints and variants without parsing prose.
- **Design files and code drift apart**, because the two are maintained separately.

**Where DBM is strong**
- **Zero build requirement for the consumer.** Styling is CSS Custom Properties plus CSS Modules, with no plugin, no runtime style engine and no framework to adopt.
- **Very few dependencies.** The approved set is Radix UI Primitives for interaction and accessibility, and Phosphor Icons behind one wrapper. Animation is plain CSS driven by tokens, and every dependency has to be justified.
- **Tokens are the single source of truth.** Components reference semantic tokens, never primitives or literal values, so multi-brand and light/dark theming works without touching component code. It is a first-class goal from v1, not a later add-on.
- **Accessibility is verified, not assumed.** WCAG 2.2 AA is the floor, with contrast checked per pairing, automated axe tests, and keyboard, focus and screen-reader behaviour exercised in a real browser (jsdom checks alone are not accepted for layout or focus).
- **Responsive and right-to-left by construction.** Every component works across the full breakpoint scale, directional CSS is logical, and right-to-left is checked in a real browser.
- **Built to be legible to agents.** Full TypeScript types and JSDoc on every prop feed the JSON component manifest that ships in the package, with a hand-written snippet for every story. The CLI is deliberately sequenced after the API is proven stable, rather than shipped against a moving target; the MCP server is read-only and reads those same shipped files, so it was built first.
- **A documented, enforced process.** Every component passes one review checklist before it is called Finalized. Architecture decisions are recorded as ADRs. Bundle size is budgeted per component in CI, and guideline drift is flagged automatically.
- **Free and open-source tooling only,** across the whole build, test and hosting pipeline.
- **Design-to-code loop from the same tokens:** a Figma library whose variables are written from the token source, with a checked map from each drawn component to the code.

DBM's goal is to be the system an agent or a developer can compose a real application from without negotiating a build step, a dependency tree or an accessibility gap, not to imitate any other system's feature list.

---

## 8. Design principles

1. **Tokens are law.** No hardcoded values in component code — ever. If a value is needed and no token exists, the token gets created first.
2. **Semantic over primitive, always.** Components never reference raw color/spacing values directly — only semantic tokens. This is what makes theming free.
3. **Guidance over restriction.** Components should be composable and unopinionated about content — the system provides capability and strong defaults, not walls, so a consumer (human or agent) can reach for the right building block without fighting the API to get an unusual-but-valid layout.
4. **Accessible is not a variant.** There is no "accessible mode" — every component is accessible by default, verified, not assumed.
5. **Motion with restraint.** Micro-interactions should clarify state changes and feel premium, not decorate for their own sake. CSS transitions and keyframes driven by the motion tokens do all of it; the packages take no animation library ([ADR-0140](adr/0140-the-design-system-takes-no-animation-library-and-animates-with-css-and-the-motion-tokens-over-keeping-motion-as-an-optional-peer-dependency.md)).
6. **Documented as-built, not after-the-fact.** JSDoc and prop documentation are part of the definition of "done" for a component, not a follow-up task.
7. **Agent-legible is a design constraint, not a feature flag.** Prop names, types, and component composition patterns should be predictable and consistent enough that an agent can infer correct usage from the API shape alone.

---

## 9. Guiding constraints

- **Dependency budget:** every dependency must be justified against the "no/limited dependencies" goal. Current approved exceptions: Radix UI Primitives (accessibility/interaction logic), and Phosphor Icons (wrapped by `packages/icons`); no animation library ([ADR-0140](adr/0140-the-design-system-takes-no-animation-library-and-animates-with-css-and-the-motion-tokens-over-keeping-motion-as-an-optional-peer-dependency.md)).
- **Free/open-source only:** no paid SaaS anywhere in the build, test, or hosting pipeline.
- **Accessibility floor:** WCAG 2.2 AA, verified via automated testing (axe) and manual contrast checks — not assumed from "looks fine."
- **Performance:** tree-shakeable exports, minimal bundle footprint per component, no unnecessary runtime CSS-in-JS cost.
- **Framework target:** React 18+, built with an eye toward React Server Component compatibility where a component doesn't require interactivity. The package entry is marked `"use client"`, so a server component can import and render a component; every component is client code, and a server-only subset is not built. A server file imports each component by its own path, and a part by its own name (`CardHeader`, [ADR-0292](adr/0292-every-part-has-a-name-of-its-own-and-a-parent-recognises-it-through-one-helper-over-dotted-names-only-or-a-server-build.md)), so a page downloads only what it uses ([ADR-0291](adr/0291-each-component-also-has-a-path-of-its-own-over-one-entry-only-a-wrapper-file-in-each-app-or-marking-the-internal-files.md); [ADR-0227](adr/0227-the-components-package-marks-its-public-entry-as-client-code-over-leaving-the-marker-to-each-app-or-splitting-a-server-safe-entry.md)).

---

## 10. Key decisions log

A running record of foundational decisions, cross-referenced to the detailed docs that contain the full rationale.

| Decision | Chosen | Detail |
|---|---|---|
| Monorepo tooling | Turborepo + pnpm workspaces | `02-tech-stack-and-structure.md` |
| Styling architecture | CSS Custom Properties + CSS Modules (no CSS-in-JS runtime) | `02-tech-stack-and-structure.md` |
| Accessibility primitives | Radix UI Primitives | `02-tech-stack-and-structure.md` |
| Animation | CSS transitions and keyframes from the motion tokens; no library | `02-tech-stack-and-structure.md` |
| Icons | Phosphor Icons, wrapped by `packages/icons` | `02-tech-stack-and-structure.md` |
| Token architecture | 3-layer: primitive → semantic → component | `03-token-system-spec.md` |
| v1 brand themes | Purple (`#5548A4`) + Emerald (`#2E8A7D`), each × light/dark | `03-token-system-spec.md` |
| Typography | Nunito (primary/UI), Lora (secondary/editorial), fluid clamp()-based scaling | `03-token-system-spec.md` |
| Spacing base unit | 4px | `03-token-system-spec.md` |
| Corner radius style | Soft/rounded (6–24px range) | `03-token-system-spec.md` |
| Elevation style | Soft layered shadows, distinct light/dark values | `03-token-system-spec.md` |
| Neutral gray undertone | Cool, subtly purple-tinted | `03-token-system-spec.md` |
| v1 platform scope | Web + Enterprise, shared primitives | This document |
| Agent tooling scope for v1 | Types + JSDoc + manifest, plus a read-only stdio MCP server; CLI deferred | This document, ADR-0229 |
| npm scope | `@dbm-system/*` (e.g. `@dbm-system/components`, `.../tokens`, `.../icons`, `.../utils`, `.../mcp`) | [ADR-0113](adr/0113-the-npm-scope-is-dbm-system-matching-the-repository-over-keeping-dbm-design-system.md) |
| License | MIT | This document |
| Repo visibility & governance | Public GitHub repo; MIT license; sole maintainer. **Pull requests are enabled for collaborators only and Issues are on**; write access is controlled via the Collaborators list (empty), not by visibility. The repository settings that implement this are changed on GitHub by the maintainer (`docs-site/05-open-items.md`) | [ADR-0172](adr/0172-pull-requests-are-enabled-for-collaborators-only-and-issues-are-on-over-keeping-both-off-or-opening-contributions-to-everyone.md) |
| Dependency updates | Dependabot alerts and security updates on; **version-update PRs off**; routine updates in a periodic manual refresh pass, vulnerabilities fixed by hand | [ADR-0022](adr/0022-dependency-updates-are-a-manual-refresh-pass-not-dependabot-version-prs.md), `02-tech-stack-and-structure.md` §3.2 |
| Color-scale generation tooling | `culori` (MIT), devDependency scoped to `packages/tokens` only — used solely by the one-off OKLCH scale generation script, never shipped in any published package. Distinct from the "dependency budget" above, which governs runtime dependencies of `@dbm-system/components` | `03-token-system-spec.md` |
| Yellow / highlight colour | `yellow` primitive scale anchored at `#949415` = `yellow.600` with its own light-end chroma; semantic family `highlight` (the general highlight and accent colour, not a status), shared across both brands | [ADR-0042](adr/0042-yellow-is-an-anchored-scale-with-its-own-light-end-chroma-and-the-highlight-semantic-family.md), `03-token-system-spec.md` |

---

## 11. Success metrics (post-launch)

- npm weekly downloads / installs (adoption signal)
- Number of AI-agent-driven builds successfully using the manifest without human API corrections
- Lighthouse/axe accessibility score across Storybook-documented components
- Bundle size per component (tracked in CI, regression-alerted)
- Time-to-first-component for a new consumer (developer or agent) integrating the package

---

## 12. Risks & open questions

What is unresolved right now is listed in [`open-items.md`](open-items.md); the entries below are the standing risks and how they are met.

- **Contrast target:** AA is the enforced floor for all text and non-text, error and critical-alert text included; AAA is no target for anything ([ADR-0272](adr/0272-error-text-is-held-to-the-aa-floor-like-all-other-text-over-keeping-aaa-as-a-target.md), which superseded the AAA target for error text in ADR-0002). Light-mode error text is 5.10:1 for `text.danger` on `bg.surface` ([ADR-0178](adr/0178-light-mode-error-text-stays-at-aa-on-red-600-over-splitting-the-text-token-to-reach-the-aaa-target.md)).
- **Storybook's docgen vs. the manifest generator:** Storybook uses `react-docgen`, which drops inherited native props from the Properties table (components work around it by hand, `05-component-api-conventions.md` §3); the manifest extracts with `react-docgen-typescript` itself ([ADR-0174](adr/0174-the-manifest-generator-extracts-props-itself-with-react-docgen-typescript-over-reusing-storybooks-docgen-output.md)). A check that the two agree where they overlap is built (`packages/manifest/src/storybookDocgen.test.ts`).
- **Storybook's Accessibility panel needs `@storybook/addon-vitest`**, not just `@storybook/addon-a11y`, so `pnpm test:storybook:watch` must run alongside `pnpm storybook` (`guidelines/adr/0003`).
- **Dependency refresh is manual, not prompted** ([ADR-0022](adr/0022-dependency-updates-are-a-manual-refresh-pass-not-dependabot-version-prs.md)): nothing reminds anyone to run the refresh pass in `02-tech-stack-and-structure.md` §3.2, which is due every few weeks and before a release.
- **How a consumer loads the CSS and tokens is built** ([ADR-0175](adr/0175-a-consumer-imports-an-explicit-stylesheet-and-one-bundled-theme-file-and-supplies-the-fonts-over-implicit-css-or-shipped-fonts.md), [ADR-0207](adr/0207-the-shipped-token-css-drops-the-token-descriptions-the-bundles-are-named-brand-mode-bundled-and-the-components-package-marks-its-css-as-having-side-effects-over-shipping-the-descriptions-or-leaving-the-stylesheet-to-a-bundlers-tree-shaking.md)): an app imports `@dbm-system/components/styles.css` (or `styles.layer.css` with Tailwind 4, [ADR-0289](adr/0289-the-layered-stylesheet-is-a-second-file-in-tailwinds-components-layer-over-making-it-the-default-or-a-layer-of-its-own.md)), the optional page styles `base.css` ([ADR-0276](adr/0276-the-page-styles-ship-as-an-optional-stylesheet-with-no-specificity-over-adding-them-to-the-component-stylesheet-or-only-documenting-them.md)) and one `@dbm-system/tokens/css/<brand>-<mode>.bundled.css`, sets `data-theme` on the root element and loads the `Nunito` and `Lora` fonts itself; the steps and the font snippets are in the components README and the Getting started page. `pnpm check-fresh-app` installs the packed packages into an empty app and builds it with esbuild and webpack, then builds a Next.js App Router app (Turbopack and webpack) whose server page imports the package and hydrates it ([ADR-0227](adr/0227-the-components-package-marks-its-public-entry-as-client-code-over-leaving-the-marker-to-each-app-or-splitting-a-server-safe-entry.md): the package entry starts with `"use client"`), an Astro page, and the Testing guide's setup in Vitest and jsdom, with the code taken from the guides themselves, a page with Tailwind 4 and 3, and one under a strict content security policy ([ADR-0290](adr/0290-the-stylesheet-holds-the-rules-a-strict-policy-would-block-over-a-nonce-setting-on-a-provider.md)), and `check-publish` guards the `exports`, the `sideEffects`, that entry's marker and that every import and token the guides show exists. Not covered: a Vite app of your own.
- **Text direction:** components keep the explicit `dir` prop and the left-to-right default, and the opt-in `DirectionProvider` sets it for a subtree ([ADR-0177](adr/0177-an-optional-direction-provider-sets-the-text-direction-for-a-subtree-over-reading-the-page-direction-automatically.md)).

---

## 13. Roadmap phases (high-level)

The phase numbers below are the ones other docs cite. Vision, tech stack, token spec and component inventory (`01`–`04`) predate Phase 1 as planning input, not a phase of their own. Per-component status is in `07-storybook-and-documentation-standards.md` §6; what was found and fixed in each component's review is in `component-reviews/`.

- **Phase 1 — Repo scaffold & tooling (done):** monorepo, Turborepo/pnpm, shared configs, CI, security setup.
- **Phase 2 — Design token pipeline (done):** Style Dictionary build producing CSS custom properties and typed TS constants from the primitive/semantic token JSON.
- **Phase 3 — Foundational atom layer (done):** utility primitives, layout primitives, typography and core atoms; Storybook 10; Vitest/RTL/jest-axe test infrastructure.
- **Phase 4 — OKLCH color re-derivation (done):** the primitive color scales derived in OKLCH for perceptual evenness, with every contrast pairing in `03-token-system-spec.md` re-verified.
- **Phase 4.5 — Atom review & enhancement pass (done):** every atom taken through the two-track rubric in `06-engineering-standards.md` §9 (objective checklist plus design-quality pass) before molecules were built on top of it.
- **Phase 4.75 — Comprehensive atom completion (done):** every remaining atom-tier component in `04-component-inventory.md` built to the full definition of done. `Radio` joined the atom tier when it was split from `RadioGroup` ([ADR-0012](adr/0012-item-components-are-atom-tier-even-when-their-container-is-a-molecule.md)).
- **Phase 4.9 — Storybook & documentation pass (done):** every atom given a hand-authored Docs page, an interactive Playground, `play`-function interaction tests and the sidebar taxonomy. The plan, template and status table are in `07-storybook-and-documentation-standards.md`.
- **Phase 4.9b — Storybook infrastructure & CI hardening (done):** `pnpm audit`, a real `build-storybook` and bundle-size tripwires in CI; `.storybook/**` type-checked; the version-upgrade checklist first exercised. Detail: `07-storybook-and-documentation-standards.md` §§9–10.
- **Phase 5 — Molecules (done):** all 40 planned molecules are built, reviewed and Finalized. Each molecule gets the full `06-engineering-standards.md` §9 pass, including the composition-specific checkpoints (compound sub-part completeness, atom reuse, consumed-atom defects, Radix prop audit, cross-part ARIA wiring, composed tab order). The molecule list and build order are in `04-component-inventory.md`.
- **Phase 6 — Organisms (done):** `Dialog`, `AlertDialog`, `ConfirmDialog`, `Drawer`, `Menu`, `Toast`, `Form`, `Combobox`, `DatePicker`, `DataTable`, `Navbar`, `Sidebar` and `FileUpload` are built, reviewed and Finalized, which completes the 🟢 v1 organisms; `ContextMenu`, the first 🟡 v1.5 organism, `MultiSelect`, `DateRangePicker`, `CommandPalette`, `Stepper`, `Timeline`, `Tree`, `EditorTabs`, `Carousel`, `ImageViewer`, `ColorPicker`, `NavigationMenu` and `Menubar` are also built, reviewed and Finalized; `Tour`, the last ⚪ organism, is built, reviewed and Finalized, which completes the organism tier in the build order in `04-component-inventory.md`
- **Phase 7 — Templates (in progress):** every planned component is built, so what is left is the page-level templates listed in `04-component-inventory.md`. Shells ship as composable components and pages are story-only examples ([ADR-0179](adr/0179-templates-ship-as-composable-shells-in-the-components-package-with-story-only-example-pages-over-shipping-finished-pages-or-keeping-all-templates-storybook-only.md)). A few are built before Phase 8, one at a time; two shells (`AppShell`, the dashboard shell, and `PageShell`, the shell without a sidebar), the Data Table List Page (the first story-only page), the Documentation Page and the Marketing Page (story-only recipes on `PageShell`) are built and Finalized, the order of the rest is in `04-component-inventory.md`, and none is started without the maintainer's confirmation. The rest follow publishing.
- **Phase 8 — Manifest & publish (done):** full `packages/manifest` JSON component manifest generation; npm publishing pipeline (Changesets-based). See §13.1 for the full required/recommended agent-consumption deliverable list. **Pull requests are now enabled for collaborators only** ([ADR-0172](adr/0172-pull-requests-are-enabled-for-collaborators-only-and-issues-are-on-over-keeping-both-off-or-opening-contributions-to-everyone.md); Dependabot version updates stay off, [ADR-0022](adr/0022-dependency-updates-are-a-manual-refresh-pass-not-dependabot-version-prs.md)), so the standard Changesets release action, which opens a "Version Packages" pull request, is the chosen release flow ([ADR-0176](adr/0176-releases-use-the-changesets-version-packages-pull-request-with-npm-provenance-over-a-manual-or-fully-automatic-publish.md)). The release workflow is live (`.github/workflows/release.yml`, [ADR-0211](adr/0211-the-release-job-runs-its-own-checks-and-the-first-publish-is-by-hand-before-trusted-publishing-takes-over-over-relying-on-ci-for-the-version-pull-request-or-a-stored-npm-token.md), the runbook is `RELEASING.md`): `0.1.0` was published by hand and `0.1.1` through the workflow with npm provenance, so the publish pipeline is done. The workflow's Actions must declare a supported Node runtime (`02` §3.2).
  - **Package metadata for the first publish:** the public packages carry a `repository` field (with their `directory`), which npm provenance checks against the repository that built them, so it must keep matching the one trusted publishing is bound to (`designsbymason/dbm-system`; [ADR-0113](adr/0113-the-npm-scope-is-dbm-system-matching-the-repository-over-keeping-dbm-design-system.md)). `homepage` is `https://dbm-system.com` and `bugs` is the repository's issue tracker (Issues are on, [ADR-0172](adr/0172-pull-requests-are-enabled-for-collaborators-only-and-issues-are-on-over-keeping-both-off-or-opening-contributions-to-everyone.md)). The `dbm-system` npm organization exists, with 2FA on its owner account (`docs-site/05-open-items.md` §1). The four public packages are versioned together and the first release is `0.1.0` ([ADR-0209](adr/0209-four-packages-are-published-and-versioned-together-and-the-manifest-generator-is-a-private-tool-over-publishing-it-as-a-fifth-package.md)).
  - **Groundwork in place before the build:** the four public packages (`components`, `tokens`, `icons` and `utils`; `mcp` joined the group in Phase 10, [ADR-0230](adr/0230-the-mcp-server-is-a-fifth-public-package-in-the-fixed-version-group-over-folding-it-into-the-components-package-or-leaving-it-outside-the-group.md)) are one fixed Changesets group and the first release is `0.1.0`, and `@dbm-system/manifest` is a private tool that is not published ([ADR-0209](adr/0209-four-packages-are-published-and-versioned-together-and-the-manifest-generator-is-a-private-tool-over-publishing-it-as-a-fifth-package.md)); each public package has a `README.md`, a `LICENSE`, `homepage` and `bugs`; `exports` split the types per condition; CI runs `check-publish` (publint and attw) and `check-radix-single-copy`; dependencies were refreshed ([02](02-tech-stack-and-structure.md) §3.2). The component manifest is built: its generator, schema and checks exist, the components build writes `manifest.json`, `manifest.schema.json` and the split `manifest/` folder into the package, and CI fails on any gap ([ADR-0204](adr/0204-the-manifest-ships-inside-the-components-package-as-manifest-json-with-its-schema-and-the-generator-stays-in-the-manifest-package-over-a-separate-package-that-holds-the-file.md), [ADR-0205](adr/0205-manifest-version-1-describes-components-and-their-parts-then-hooks-and-functions-records-the-native-props-a-component-inherits-by-name-and-fails-on-an-undocumented-prop-over-listing-every-native-prop.md)). Both are now built: the release workflow and the trusted-publisher binding are live and `0.1.1` was published through them.
- **Phase 9 — Surface expansion (complete, 2026-11-18):** documentation website, public Storybook hosting. Planned in `docs-site/`: an Astro site at `dbm-system.com` with Storybook at `/storybook/`, one GitHub Pages deployment ([ADR-0170](adr/0170-the-docs-website-is-an-astro-app-with-react-islands-deployed-with-storybook-as-one-github-pages-site-on-the-apex-of-dbm-system-com.md)). The Pages pipeline is live (the site at `/`, Storybook at `/storybook/`). The website is the home page and Storybook is the documentation ([ADR-0220](adr/0220-the-docs-website-is-the-home-page-only-and-storybook-is-the-documentation-with-a-header-that-links-into-it-and-search-over-its-index-over-docs-pages-on-the-website.md)): the foundation (M0) and a first docs core (M1) are built, and S1, Storybook's docs pages (Getting started, Guides, Resources and Foundations, indexed by search engines), and S2, the site trimmed to the home page with a header into Storybook, are built; S3, the interactive home page, and S4, the agent files (`llms.txt`, `llms-full.txt`, `manifest.json` and a Markdown copy of each Docs page at the site root, [ADR-0228](adr/0228-the-agent-files-are-generated-by-a-script-in-the-docs-app-from-storybooks-mdx-and-its-rendered-property-tables-over-an-astro-endpoint-a-storybook-addon-or-the-manifest.md)), are built too (`docs-site/01-plan.md`, ADRs 0220 to 0223, 0228). The site went live at the root on 2026-11-18 (the `PUBLISH_DOCS_SITE` switch in the Pages workflow).
- **Phase 10 — Agent tooling (MCP server done, 2026-11-19; the CLI scaffolder is deferred):** CLI scaffolder and MCP server. The MCP server is read-only over stdio and is published as `@dbm-system/mcp`, a fifth public package in the fixed group, built on the MCP TypeScript SDK and Zod ([ADR-0229](adr/0229-the-mcp-server-is-built-now-as-a-read-only-server-over-stdio-that-reads-the-shipped-files-over-waiting-for-a-stable-api-a-hosted-server-or-a-server-that-can-write.md), [ADR-0230](adr/0230-the-mcp-server-is-a-fifth-public-package-in-the-fixed-version-group-over-folding-it-into-the-components-package-or-leaving-it-outside-the-group.md), [ADR-0231](adr/0231-the-mcp-package-depends-on-the-mcp-typescript-sdk-and-zod-over-a-hand-written-protocol-layer.md)). The auto-synced component index is already built: `pnpm sync-agents` writes it into `CLAUDE.md` and the shipped `AGENTS.md` from the manifest, and `check-manifest` fails in CI when it is stale ([ADR-0208](adr/0208-the-agents-md-is-a-committed-file-with-a-marked-generated-list-that-a-sync-command-rewrites-and-a-check-keeps-in-step-over-writing-it-in-the-build-or-generating-it-into-dist.md)), so a consuming agent gets an always-current inventory of what's actually shipped instead of guessing. The CLI is deferred until the API is proven stable, so it isn't built against a shifting target. See §13.1 for the full required/recommended agent-consumption deliverable list.
- **Phase 11 — Platform expansion (the Figma component library is done and published, 1.0.0 on 2026-12-08 and 1.1.0 since):** the Figma component library, planned and tracked in [figma/](./figma/README.md) (the plan, the standing rules, a machine-readable map to the code, and the status of each drawn component). All 87 drawable components are drawn, reviewed and approved (the live list is the status table in [figma/components/README.md](./figma/components/README.md)), the organisms among them once four became recipes from drawn parts ([ADR-0258](./adr/0258-four-organisms-are-not-drawn-and-are-recipes-built-from-drawn-parts-over-drawing-them-as-components.md)). The library has its own version, starting at 1.0.0 ([ADR-0261](./adr/0261-the-figma-library-has-its-own-version-starting-at-1-0-0-and-each-version-records-the-code-version-it-was-drawn-against-over-sharing-the-npm-version.md)), and is published to the team and as a Community file under the MIT license. The map from each drawn component to the code ships in `@dbm-system/components` and the MCP server serves it ([ADR-0244](./adr/0244-the-figma-map-ships-in-the-components-package-and-the-mcp-server-serves-it-over-leaving-it-in-the-repository-or-adding-it-to-the-manifest.md)); the website has a Figma section and a header link. What remains is upkeep: a component change is checked against its Figma twin ([figma/06-maintenance.md](./figma/06-maintenance.md)).

### 13.1 Agent-consumption deliverables (required vs. recommended)

Reviewed 2026-08-31, following a best-practices/industry-standard pass. Distinct from
`guidelines/` and `CLAUDE.md` themselves, which are internal-only and never published
(`packages/components/package.json`'s `"files"` field is `dist`, `AGENTS.md` and `CHANGELOG.md`) —
this list is what a *consuming* agent (one building an app with this package, not
contributing to it) needs, shipped as part of the published package or its docs site.

**Required — already this project's own stated mission (goal #1), built in Phase 8:**

| Artifact | Why | Target phase |
|---|---|---|
| JSON component manifest | The single most load-bearing artifact for programmatic agent use — a structured, typed index of every component's props/variants/constraints, queryable directly instead of parsed from prose. Already primary goal #1 (§4). | Built (Phase 8): generated by `packages/manifest` and shipped as `@dbm-system/components/manifest.json` with its schema, and as an index plus one file per component for an agent to read piecemeal ([ADR-0206](adr/0206-the-manifest-is-also-shipped-as-an-index-and-one-file-per-component-beside-the-whole-file-over-the-single-file-alone-or-waiting-for-an-mcp-server.md); [ADR-0204](adr/0204-the-manifest-ships-inside-the-components-package-as-manifest-json-with-its-schema-and-the-generator-stays-in-the-manifest-package-over-a-separate-package-that-holds-the-file.md)) |
| Per-package `CHANGELOG.md` | Lets an agent doing an upgrade know what broke without diffing source across versions. | Built (Phase 8): the Release workflow writes each package's `CHANGELOG.md` in the Version Packages pull request |

Already in place, not a gap: comprehensive `.d.ts` declarations (shipped via `tsup`) and
complete JSDoc on every export (`05-component-api-conventions.md` §7) — both keep feeding
the manifest above as more components ship; no new artifact needed, just keep the
discipline going.

**Recommended — real external precedent (all built but the example registry):**

| Artifact | Precedent | What it adds |
|---|---|---|
| Consumer-facing agent usage guide, shipped in `"files"` (e.g. `AGENTS.md`/`USAGE.md` at the package root); **built:** `packages/components/AGENTS.md`, hand-written with a generated component list (`pnpm sync-agents`), shipped in the package, with what it names checked against the manifest and the token CSS, and its rules on `size` and state checked to name every component that breaks them ([ADR-0208](adr/0208-the-agents-md-is-a-committed-file-with-a-marked-generated-list-that-a-sync-command-rewrites-and-a-check-keeps-in-step-over-writing-it-in-the-build-or-generating-it-into-dist.md); [ADR-0203](adr/0203-the-consumer-agents-md-is-hand-written-and-shipped-in-the-package-with-the-component-list-generated-from-the-manifest-over-generating-the-whole-file.md)) | The `AGENTS.md` convention is spreading across coding-agent tooling as the standard place for agent-facing instructions, distinct from a human-oriented `README.md`. | A condensed, public rewrite of the consumption rules currently internal to `05`/`06` — import patterns, "reference semantic tokens, never hardcode," `as`/`asChild` composability — for someone building *with* the library, not the internal guidelines themselves. |
| `llms.txt` / `llms-full.txt` | Emerging convention (llmstxt.org) for a curated, LLM-optimized index of a docs site. | Built (Phase 9's S4): generated from Storybook's docs MDX at assembly and served at the site root, with a Markdown copy of each page ([ADR-0228](adr/0228-the-agent-files-are-generated-by-a-script-in-the-docs-app-from-storybooks-mdx-and-its-rendered-property-tables-over-an-astro-endpoint-a-storybook-addon-or-the-manifest.md), `docs-site/02-structure.md` §6). |
| Structured example/registry format | Machine-readable, queryable example catalog (a pattern several component-distribution tools use). | Not planned. The manifest already holds an example for every component, and the MCP server serves it. |
| MCP server | A structured query interface in front of the manifest, for an agent that wants to ask questions rather than fetch a static file. | Built (Phase 10) and published: read-only over stdio, reading the manifest, token index and `AGENTS.md` ([ADR-0229](adr/0229-the-mcp-server-is-built-now-as-a-read-only-server-over-stdio-that-reads-the-shipped-files-over-waiting-for-a-stable-api-a-hosted-server-or-a-server-that-can-write.md)). |

**Sequencing note:** the manifest is the one item worth prioritizing — everything else
here is more valuable *with* a real manifest behind it than without one.

---

## 14. Related documents
- `02-tech-stack-and-structure.md` — full technical stack and monorepo layout
- `03-token-system-spec.md` — complete token architecture and values
- `04-component-inventory.md` — component list and atomic-design tiering
- `05-component-api-conventions.md` — how any component's props, files and definition of done must look
- `06-engineering-standards.md` — code quality, process rules and the per-component review checklist
- `07-storybook-and-documentation-standards.md` — Storybook infrastructure, the Docs-page template and per-component status
- `adr/` — Architecture Decision Records, the reasoning behind each fork-in-the-road decision
- `component-reviews/` — one file per component with its review findings
