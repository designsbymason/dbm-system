# Figma library — internal reference

The plan, decisions and status for the DBM System Figma component library (Phase 11, `../01-vision-and-goals.md` §13). These files are a **current-state reference, not a changelog**, like the numbered docs in `guidelines/`. A real fork in the road is recorded as an ADR in `../adr/` and linked from here, not narrated here.

**Status:** every phase in [01-plan.md](./01-plan.md) §7 is done. The 427 variables, the styles, the Foundations page, the cover, the Getting started page (with the License frame), the Icons page and the spec frame are built, and all 87 drawable components are drawn, reviewed and approved (29 atoms, 35 molecules and 23 organisms; what is not drawn is on the Components page with a recipe, and what each set draws follows the coverage rule, [ADR-0242](../adr/0242-a-component-set-draws-a-core-of-values-with-every-state-at-every-drawn-size-and-documents-the-rest-over-drawing-every-combination-of-every-value.md), with four organisms recipes by [ADR-0258](../adr/0258-four-organisms-are-not-drawn-and-are-recipes-built-from-drawn-parts-over-drawing-them-as-components.md)). The library is at version 1.1.0, with 1.2.0 being prepared ([ADR-0261](../adr/0261-the-figma-library-has-its-own-version-starting-at-1-0-0-and-each-version-records-the-code-version-it-was-drawn-against-over-sharing-the-npm-version.md)), published to the team library and, since 2026-12-08, as a Community file under the MIT license; dev-ready was not set, by the maintainer's choice. Every drawn component has a Code Connect mapping by path and name ([ADR-0243](../adr/0243-code-connect-mappings-are-entered-in-figmas-own-screen-as-a-path-and-a-name-and-the-prop-mapping-stays-in-the-map-over-generating-and-sending-them-from-the-map.md)), and the map to the code ships in `@dbm-system/components` and is served by the MCP server ([ADR-0244](../adr/0244-the-figma-map-ships-in-the-components-package-and-the-mcp-server-serves-it-over-leaving-it-in-the-repository-or-adding-it-to-the-manifest.md)). What is left is upkeep: a change to a drawn component's code is checked against its Figma twin before it is reported done ([06-maintenance.md](./06-maintenance.md)), and each component's state is in [components/README.md](./components/README.md). Decided in [ADR-0233](../adr/0233-the-figma-library-is-written-from-the-built-tokens-by-a-one-way-script-over-the-tokens-studio-plugin-or-typing-the-variables-by-hand.md), [ADR-0234](../adr/0234-figma-is-a-design-tool-outside-the-build-test-and-hosting-pipelines-and-the-file-needs-professional-or-higher-over-applying-the-free-tooling-rule-to-it.md), [ADR-0235](../adr/0235-the-figma-library-is-one-file-with-a-page-per-category-and-one-lean-spec-frame-per-component-over-split-files-pages-per-tier-or-full-documentation-in-figma.md) and [ADR-0236](../adr/0236-the-figma-variables-are-four-collections-primitives-semantic-with-four-theme-modes-component-and-viewport-over-one-collection-or-a-collection-per-theme.md).

**Private data never goes in this folder.** The Figma file's key, URL and node IDs live in `.local/figma.json`, which is gitignored (`01-plan.md` §3). Refer to "the Figma file", never its address.

## Files

| File | What it holds |
|---|---|
| [01-plan.md](./01-plan.md) | Goals, scope, the decisions taken, the structure of the Figma file, the build rules, the phases with their review gates, risks and open questions |
| [02-component-rules.md](./02-component-rules.md) | The standing rules for which components are drawn, which props become Figma properties, what is drawn (the coverage rule) and the spec frame |
| [03-agent-guide.md](./03-agent-guide.md) | How an agent designs with the library and how another builds from the design, so they do not drift apart |
| [04-naming-and-structure.md](./04-naming-and-structure.md) | How pages, sets, properties, layers, variables and styles are named |
| [05-deviations.md](./05-deviations.md) | The patterns where a Figma property or value is not the code's, and why |
| [06-maintenance.md](./06-maintenance.md) | What keeps the library and the code in step, and what to do when a component's props change |
| [component-map.json](./component-map.json) | The machine-readable map from each drawn component's Figma properties to the code, checked by `pnpm check-figma-map` ([ADR-0240](../adr/0240-a-machine-readable-map-from-each-drawn-figma-component-to-the-code-is-checked-against-the-manifest-over-the-spec-frame-alone-or-waiting-for-code-connect.md)) |
| [07-community-and-code-connect.md](./07-community-and-code-connect.md) | What is decided, recommended and verified about publishing the library as a Community file and about Code Connect (what the Code Connect test showed on our plan), and what is not yet known |
| [components/](./components/README.md) | One file per drawn component: its decisions, differences from the code, what is not drawn and its reviews, with the generated status table |

## Using the commands on your own file

The repository is MIT licensed, so the Figma commands in `.claude/commands/` (`/plan-figma-component`, `/build-figma-component`, `/review-figma-component`, `/figma-sync`, `/figma-drift`, `/figma-status`, `/figma-publish`) work on any Figma file you own, not only the maintainer's. The maintainer's file is not in the repository and nothing here can reach it; each clone points the commands at its own file:

1. Create a Figma file on a Professional plan or higher (ADR-0234) and connect the Figma MCP server to your Claude Code session; its own sign-in is the only credential, and no token is ever stored in the repository.
2. Create `.local/figma.json` (gitignored; the shape is in `01-plan.md` §3) with your file's key and URL, and add the key to `.local/blocked-strings.txt` so the pre-commit guard catches it.
3. Run `/figma-status`, then `/figma-sync` to write the tokens and styles into your file. Each command shows the file's name and asks you to confirm it before the first write.

Which components are drawn is read from the file itself (a spec frame instance named `Spec: <Name>` on a category page), so nothing in the repository records it and nothing needs updating as you build.
