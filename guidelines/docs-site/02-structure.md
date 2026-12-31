# Docs website — structure

**Decided in:** [ADR-0170](../adr/0170-the-docs-website-is-an-astro-app-with-react-islands-deployed-with-storybook-as-one-github-pages-site-on-the-apex-of-dbm-system-com.md), [ADR-0212](../adr/0212-the-docs-site-animates-with-css-scroll-timelines-and-view-transitions-and-adds-motion-only-for-what-css-cannot-do-over-gsap-or-a-javascript-animation-library-by-default.md), [ADR-0214](../adr/0214-storybook-keeps-its-own-interface-and-is-bridged-to-the-docs-site-by-a-shared-mode-shared-fonts-view-transitions-and-links-both-ways-over-an-iframe-workshop-page-or-an-injected-header.md), [ADR-0215](../adr/0215-the-docs-site-and-storybook-self-host-nunito-and-lora-over-loading-them-from-google-fonts.md), [ADR-0217](../adr/0217-the-docs-sites-illustrations-are-geometric-svg-and-css-3d-compositions-drawn-in-code-from-the-tokens-over-commissioned-artwork-webgl-or-raster-images.md) and [ADR-0220](../adr/0220-the-docs-website-is-the-home-page-only-and-storybook-is-the-documentation-with-a-header-that-links-into-it-and-search-over-its-index-over-docs-pages-on-the-website.md) to [ADR-0223](../adr/0223-the-sites-mode-is-a-light-and-dark-toggle-that-starts-light-over-light-dark-and-system.md). The plan is [01-plan.md](./01-plan.md).

## 1. The home page's header

The site is `https://dbm-system.com` (the apex is canonical; `www` redirects). It is the home page; the documentation is Storybook at `/storybook/` ([ADR-0220](../adr/0220-the-docs-website-is-the-home-page-only-and-storybook-is-the-documentation-with-a-header-that-links-into-it-and-search-over-its-index-over-docs-pages-on-the-website.md)).

A frosted bar that sticks (the `Navbar` variant `frosted`: a translucent surface that blurs what scrolls behind it), with no line under it at the top of the page: the line appears once the page has scrolled (the Navbar's `data-stuck`). The header carries no `view-transition-name`: a named element is a backdrop root, and the blur of its own surface could then see nothing behind the bar. **From `lg` (1024 px) it is three columns**, the two sides sharing the room equally so the middle is truly centred:

```
[dbM system] [v0.x.y]        Docs ▾   Foundations ▾   Components                [Search] [Mode] [Figma] [GitHub]
```

**Below `lg` it is three columns too** (`Navbar.Row`'s `columns`), with the wordmark centred however wide the sides are:

```
[Menu] [Search]               [dbM system]               [Figma] [GitHub]
```

| Item | What |
|---|---|
| Logo | The "dbM system" wordmark, inline SVG coloured with `text.brand`, about 24 px tall; links to `/` |
| Version | The current version as a subtle brand-toned `Badge` inside the home link, read from the packages at build; shown from `lg` only, so the wordmark is alone and centred below it |
| **Docs** | A simple dropdown list of Storybook pages, no descriptions, in two groups side by side, each with its label in capitals: Getting started (with AI agents, the MCP server, the Changelog and the FAQ), Guides |
| **Foundations** | A simple dropdown list, one link per Storybook Foundations page, in one labelled group |
| **Components** | A direct link (no menu) to Storybook's Index page (the Components table) |
| Icon buttons | Search, the mode toggle, the Figma library (the Community file, in a new tab) and GitHub: tertiary `IconButton`s at the bar's medium size, with accessible names and tooltips (the name alone, no shortcut), one group with one small equal space between each, no divider. All four are at the end from `lg`. Below it search is beside the menu button, Figma and GitHub stay at the end (and are also links in the menu panel, after Components), and the mode is a control in the menu panel. Storybook is not in the bar (the Docs menu and Components link lead into it); it is a link in the menu panel |
| Search | A `CommandPalette` over Storybook's `index.json`: every Docs page, component and story by title; a result opens in Storybook. Opened by its icon button or with ⌘K or Ctrl K. From `lg` it is the palette's usual panel; **below `lg` it opens as a bottom sheet, 85% of the screen tall** (the palette's panel restyled in `SiteSearch.module.css`, since the component has no sheet presentation) |
| Mode | From `lg` an icon button that toggles light and dark; below it a "Mode" segmented control (an attached `ToggleGroup`: Light, Dark) at the top of the menu panel; a first visit is light; remembered and shared with Storybook ([ADR-0223](../adr/0223-the-sites-mode-is-a-light-and-dark-toggle-that-starts-light-over-light-dark-and-system.md)) |

Every menu link goes into Storybook in the same tab. The menus are on the home page only; inside Storybook its sidebar navigates and the logo links home.

**Below `lg`** the menu button opens a panel from the start edge: the Mode control and a divider, then Docs and Foundations as expandable groups (the same labelled simple lists, their links lined up with the top-level labels and a subtle line between groups), Components as a link, then a divider and Storybook, GitHub and the Figma library as links with a leading icon, and the external mark on the two that leave the site.

**Footer:** one compact row on `bg.brand-subtle`, in three columns: the wordmark at the start, the Accessibility, Privacy Policy and Terms of Use links (the site's own pages) centred, and "DBM System © 2026 Designs by Mason" at the end; below `md` they stack. There is no links section. The links are in `text.brand` in every state (resting, visited, hover, pressed, focus), since `text.link` is only 4.5:1 on that band in light. The 404 offers search and the way into the docs.

## 2. Site map

### On the website

| URL | What | Source |
|---|---|---|
| `/` | The home page | Astro, from [03-landing-page-brief.md](./03-landing-page-brief.md) |
| `/404` | Not found, with search | Astro |
| `/accessibility`, `/privacy`, `/terms` | The accessibility statement for the site, the Privacy Policy and the Terms of Use ([ADR-0224](../adr/0224-the-website-carries-a-privacy-policy-and-terms-of-use-as-two-pages-of-its-own-over-putting-them-in-storybook-or-leaving-them-out.md)) | Astro, plain prose in `src/pages/` |
| `/AGENTS.md`, `/manifest.json`, `/llms.txt`, `/llms-full.txt` and `/docs/<id>.md` | The agent files (§6) | Generated at assembly by `apps/docs/scripts/generate-agent-files.mjs`, not committed; published whether or not the home page is live |
| `/third-party-licenses.txt` | The license notices of what the site contains ([ADR-0295](../adr/0295-the-website-publishes-one-license-file-generated-from-what-its-builds-contain-over-keeping-the-notices-in-each-script-or-a-list-kept-by-hand.md)), linked from the Terms of Use | Generated at assembly by `apps/docs/scripts/generate-licenses.mjs`, not committed |
| `/sitemap.xml`, `/robots.txt` | §12 | Generated at assembly by `apps/docs/scripts/assemble-seo.mjs` from Storybook's own (it leaves out a root page marked `noindex`); not committed |
| `/storybook/` | The documentation | The `storybook-static` build |

A version path (`/v1/…`) is added from 1.0; until then the site is the latest release only.

### In Storybook

| Group | Pages |
|---|---|
| **Getting started** | Introduction · Installation · Quick start · Frameworks · AI agents · MCP server · Changelog (generated from the packages' `CHANGELOG.md` at build) · FAQ |
| **Guides** | Theming · Create your own theme · Accessibility (with the statement: what components are built to do, how it is checked, the known exceptions, browsers, how to report) · Responsive · Translate your app · Right-to-left · Hooks and utilities · Composition patterns · Icons · Testing your app · Figma library |
| **Foundations** | Overview · Color · Typography · Spacing · Radius · Shadows · Motion · Icon sizes · Miscellaneous · Breakpoints |
| **Components** | **Index** (the Components table) first, then every component alphabetically by name (the two application shells included), a part under its component; tier and category are in `componentCatalog.json` and the Index table, not in the sidebar ([ADR-0225](../adr/0225-storybooks-sidebar-lists-every-component-alphabetically-in-one-group-and-a-catalog-holds-tier-and-category-over-tier-and-category-groups-in-the-story-title.md)); no component address changes |
| **Templates** | **Index** (the Templates table, which lists the two application shells with an asterisk and the example pages) first, then the example pages alphabetically, with no sub-groups; the shells themselves are in Components ([ADR-0226](../adr/0226-the-application-shells-are-components-in-the-template-tier-and-the-manifest-lists-helpers-apart-over-keeping-the-shells-in-templates-and-counting-helpers-as-components.md)) |

The order is set in `preview.tsx`'s `storySort` (`07-storybook-and-documentation-standards.md` §11). Each group's **Index** holds its table, the Components one the components and the Templates one the templates (the `ComponentIndex` block over `index.json`, with a `section`); every group but Getting started starts collapsed in the sidebar; the home page's All components section shows the same data from the manifest. A page whose address changes keeps no page at the old one ([04-content-inventory.md](./04-content-inventory.md) §4).

## 3. Design direction: "an annotated instrument"

The home page reads as a precise instrument, documented: editorial and technical, like a type specimen book crossed with an engineering drawing. Professional and highly finished first; the personality lives in the annotation motif, the editorial type and the interactive sections ([03-landing-page-brief.md](./03-landing-page-brief.md)).

| Element | Rule |
|---|---|
| Colour | **Purple as ink**: neutral surfaces throughout, the page on `bg.neutral-subtle` (every text token clears 4.5:1 on it in both modes) with rules in `border.neutral`; purple only for emphasis, links, focus, annotations, the brand-toned icon buttons and the primary action. No gradient washes. Illustrations use the brand's tonal range with the neutrals ([ADR-0217](../adr/0217-the-docs-sites-illustrations-are-geometric-svg-and-css-3d-compositions-drawn-in-code-from-the-tokens-over-commissioned-artwork-webgl-or-raster-images.md)) |
| Type | **Lora** (secondary) for display headlines and editorial moments, in the `4xl` to `6xl` steps; **Nunito** (primary) for the interface and body; the **mono** family for annotations, token labels and code |
| Layout | **Editorial asymmetry**: a 12-column grid with deliberate offsets, headlines in a narrow column, content and live components spanning wider, generous margins for notes |
| Section openers | A Lora headline and one sentence; one idea per section. No numbered or all-caps eyebrow above it; mono is kept for real code. (This is about the home page's section openers; a component's small group labels, such as `Sidebar`'s sections or the docs dropdown's groups, are in capitals by the system's pattern.) |
| Annotation motif | Hairline rules, dimension lines and token labels measured onto real components: in the hero, the specification and the theme card, and on hover. A signature, not wallpaper |
| Motion | **Expressive** on the home page (§5, [ADR-0222](../adr/0222-the-home-pages-motion-is-expressive-with-motion-allowed-for-pointer-and-spring-interaction-over-the-restrained-motion-of-the-first-direction.md)); calm in Storybook |
| Surfaces | Space, alignment to the spacing scale, and the shadow and radius scales; light and dark designed together |
| Voice | Plain, confident, specific; short sentences; no hype words |
| Avoid | Gradient backgrounds, glassy blurred panels, glowing blobs, emoji, sparkle icons, abstract floating 3D shapes, a centred hero over a grid of identical icon cards, stock imagery, invented metrics or logos |

Site-only CSS uses semantic tokens only; a missing token or component is proposed to the maintainer, never replaced by a one-off value.

**Site compositions** (built in the site from DBM components, not added to DBM):

| Piece | Composed from |
|---|---|
| Header and phone menu panel | `Navbar` (a frosted, sticky bar with a `Navbar.Row` in columns), `NavigationMenu`, `Badge`, `IconButton`, `Button` |
| Search | `CommandPalette` (`filter={false}`), Storybook's `index.json` |
| Mode toggle | `IconButton`, `ToggleGroup` (the menu panel), `ThemeProvider`, the shared storage key |
| Install line with package-manager tabs (pnpm, npm, yarn, bun), remembered | `Tabs`, `CodeBlock` |
| All components table | `DataTable`, `SearchInput`, `Select` or `ToggleGroup`, `Badge` |

## 4. How Storybook fits

Storybook is the documentation and the workshop, at `https://dbm-system.com/storybook/`. It keeps its own interface and is bridged to the home page ([ADR-0214](../adr/0214-storybook-keeps-its-own-interface-and-is-bridged-to-the-docs-site-by-a-shared-mode-shared-fonts-view-transitions-and-links-both-ways-over-an-iframe-workshop-page-or-an-injected-header.md)):

| Bridge item | What |
|---|---|
| Shared mode | One mode key, `dbm-mode`, in the origin's `localStorage`. The site writes it; Storybook's preview reads it into `initialGlobals` (a `mode` in the URL still wins), the manager starts in it, and a change from the Mode toolbar is written back. Light and dark only ([ADR-0223](../adr/0223-the-sites-mode-is-a-light-and-dark-toggle-that-starts-light-over-light-dark-and-system.md)) |
| Self-hosted fonts | Storybook bundles the same Fontsource files itself, the manager only the Latin subset ([ADR-0215](../adr/0215-the-docs-site-and-storybook-self-host-nunito-and-lora-over-loading-them-from-google-fonts.md)) |
| Transitions | Both opt into cross-document View Transitions; the manager paints the mode's background from the token index before it loads |
| Logo | The "dbM system" wordmark as two files generated from the tokens (light and dark), switched with the Mode toolbar, relative so it resolves under `/storybook/`, linking to `https://dbm-system.com/` in the same tab ([ADR-0221](../adr/0221-storybooks-docs-pages-are-indexed-by-search-engines-with-plain-text-copies-for-agents-over-keeping-storybook-out-of-results.md)) |
| Search engines | The Docs pages are indexed; story canvases (the Playground and the check stories) are kept out of results; the Docs pages are in the sitemap ([ADR-0221](../adr/0221-storybooks-docs-pages-are-indexed-by-search-engines-with-plain-text-copies-for-agents-over-keeping-storybook-out-of-results.md)) |

The site never embeds Storybook, and Storybook gets no injected header.

## 5. Motion

Expressive on the home page, calm in Storybook ([ADR-0222](../adr/0222-the-home-pages-motion-is-expressive-with-motion-allowed-for-pointer-and-spring-interaction-over-the-restrained-motion-of-the-first-direction.md), [ADR-0212](../adr/0212-the-docs-site-animates-with-css-scroll-timelines-and-view-transitions-and-adds-motion-only-for-what-css-cannot-do-over-gsap-or-a-javascript-animation-library-by-default.md)).

| Layer | What | How |
|---|---|---|
| Micro-interactions | Hover, press, focus, copy feedback, menu and palette entrances, on most interactive elements | The DBM components' own transitions; site additions use the motion tokens (`duration.fast` to `slower`, `easing.standard` and `emphasized`, `scale.98` and `102`) |
| Pointer and spring | The hero page leaning toward the pointer on desktop, controls that respond to the pointer | A small script and CSS so far; Motion (MIT) is allowed on the home page only for what CSS cannot express, and is not used yet |
| Page transitions | Between the home page and Storybook, and the mode change | Cross-document View Transitions; the mode change is a short reveal from the toggle. No client router |
| Scroll-driven | The Specification's drawings playing as they scroll into view (armed by an observer, from either direction), the hero page tilting as the page scrolls, the theme card stepping through the themes on wide screens | CSS scroll timelines (`scroll()`, `view()`, named ranges), sticky sections, `@property` custom properties, SVG stroke drawing |

**Rules:** reduced motion gives a static, complete page with every control present; content is in the HTML before any script; no scroll-jacking; time-based motion uses the motion tokens; every scroll animation is inside `@supports (animation-timeline: view())`, and a browser without it gets the static page. A scroll timeline is written as longhands (`animation-timeline`, `animation-range`) beside the shorthand, and the build minifies CSS with esbuild so they stay apart; `pnpm check-css` (§11) fails the build on the folded form, which Chrome rejects whole.

## 6. Agent files

| File | What | When |
|---|---|---|
| `/AGENTS.md` | The consumer usage guide, copied byte for byte from the components package | Built (S4) |
| `/manifest.json` | The full component manifest, copied byte for byte from the built components package | Built (S4) |
| `<page>.md` | A Markdown copy of each Storybook Docs page, generated from its MDX at build ([ADR-0221](../adr/0221-storybooks-docs-pages-are-indexed-by-search-engines-with-plain-text-copies-for-agents-over-keeping-storybook-out-of-results.md)), at `/docs/<id>.md` with the id as Storybook has it, without `--docs` | Built (S4) |
| `/llms.txt` | A short curated index of the docs (the llmstxt.org convention): the pages in the sidebar's order, a sentence each (a lead-in such as "Welcome to the docs." is replaced by the next sentence when the two are too long), and the MCP server page also under Start here | Built (S4) |
| `/llms-full.txt` | Every copy in one file, in the sidebar's order (about 3 MiB; the index and the single pages are the lighter way in) | Built (S4) |

**How the copies are made:** each Storybook Docs page's MDX is parsed with the unified tools at build. Headings, prose, lists, tables and code pass through; imports, `<Meta>` and `<ThemeSync />` are dropped; every block has its own text form, and a block with none fails the build, so nothing disappears silently:

| Block | Text form |
|---|---|
| `Callout` | A blockquote beginning "Note:", "Do:" or "Don't:" |
| `ReferenceTable`, `FieldsTable` | A table from the same props or imported data |
| `ComponentIndex` | The Index table, from Storybook's index and the catalog |
| `RelatedLinks`, `FoundationsCards` | A list of links |
| The Foundations token blocks | Token tables from `tokens.json` |
| Live demos and `Canvas` | The story's snippet where it has one, and a "Live example:" link to Storybook |

Links become absolute, pointing at the `.md` copy where one exists. A check fails if a Docs page in `index.json` has no copy; `llms-full.txt` is built from the same output.

**How they are written** ([ADR-0228](../adr/0228-the-agent-files-are-generated-by-a-script-in-the-docs-app-from-storybooks-mdx-and-its-rendered-property-tables-over-an-astro-endpoint-a-storybook-addon-or-the-manifest.md)): `apps/docs/scripts/generate-agent-files.mjs` runs on the assembled site once Storybook is built, in both of the workflow's branches, so the files are published while the placeholder is still at the root. The prose and structure of a page come from its MDX; a Properties table is read from the rendered page in headless Chromium, because the page shows Storybook's own prepared prop descriptions and the manifest differs from them (it has no `children` prop, among other things); a `Canvas` is a link to its story and its hand-written snippet; the Foundations visuals are tables of the token values; a block with no text form fails the build, as does a page whose Properties table count differs from its MDX's. The module hooks in `agent-files/ts-source-hooks.mjs` let Node read the components package's own TypeScript (the snippets, the component rows and descriptions) without a bundler. `pnpm check-agent-files` (§11) holds the result to the site.

The AI agents page says what the website serves and points to the MCP server page (Getting started, after AI agents), which says how to add the server and what its tools do; a name for a tool on that page is checked against the server by `pnpm test` in `packages/mcp`. Something that is not published yet is an info callout titled "In active development", never promised as built.

## 7. Illustrations

Geometric, diagram-style illustrations drawn in code from the tokens ([ADR-0217](../adr/0217-the-docs-sites-illustrations-are-geometric-svg-and-css-3d-compositions-drawn-in-code-from-the-tokens-over-commissioned-artwork-webgl-or-raster-images.md)), in two techniques: inline SVG (including isometric views) and CSS 3D compositions (of live DBM components, or of the tokens themselves, as the hero's page of the manual is). Built from the radius scale, the spacing grid and real component silhouettes; coloured from the brand's tonal range and the neutrals, every colour a semantic token, so one asset serves both modes; the final, flat frame under reduced motion; decorative ones `aria-hidden`, informative ones with a `<title>` and `<desc>`. No WebGL. The set: the hero's 3D stack, the home page's section pieces and the 404.

## 8. Repository layout

```
apps/
  docs/                    The Astro app: the home page, the 404, the agent files
    src/
      pages/               Routes: /, 404, and the Accessibility, Privacy and Terms pages (the agent files are written at assembly, not routes)
      components/          The header, the footer and the home page's sections, built on DBM
      illustrations/       The SVG illustrations, as Astro components
      layouts/             The page layout
      data/                The header's links into Storybook
      styles/              Site-only CSS on DBM tokens
    brand/                 The round logo (`logo-round-brand.svg`), the source of the icons
    public/                The icons (`favicon.svg`, `favicon.ico`, the Apple touch icon, two app icons), the web manifest and the share image, all written by `scripts/generate-brand-assets.mjs` and committed
    scripts/               The scoped token themes, the agent files (`generate-agent-files.mjs`, `agent-files/`) and their check, the license file (`generate-licenses.mjs`, `licenses/`), the gates (§11), the local server
packages/components/
  src/guides/              Storybook's Getting started and Guides pages (MDX)
  src/foundations/         Storybook's Foundations pages
  .storybook/              The sidebar order, the bridge, the logo, the indexing setup
.github/
  workflows/pages.yml      The combined build and deploy
```

Generated files (`apps/docs/dist/`, `apps/docs/.astro/`, the assembled `_artifact/` with the agent files and the license file) are gitignored; see [06-gitignore-and-private-notes.md](./06-gitignore-and-private-notes.md).

## 9. Build and deploy

One GitHub Actions workflow, run on every push to `main` while the packages are 0.x:

1. Install with pnpm on the Node version in `.nvmrc`, and build the packages through Turborepo.
2. Build Storybook (`pnpm build-storybook`) to `storybook-static`, with the generated Changelog and logo files.
3. Build the site. Once Storybook is built too, write the agent files from the manifest and Storybook's MDX and rendered pages (§6).
4. Assemble one artifact: the site at the root and `storybook-static` in `storybook/`. Then `assemble-seo.mjs` writes the root `robots.txt` and `sitemap.xml` from what Storybook's build left (§12).
5. Run the gates on that artifact (§11).
6. Publish it with the Pages actions. The workflow's `PUBLISH_DOCS_SITE` switch is `"true"`, so the site is at the root; set to `"false"` the placeholder in `.github/pages/` is at the root instead while the site is still built and checked, and Storybook is published at `/storybook/` either way.

`main` builds, runs the gates and deploys, and a failed gate stops the deploy. Pull requests are checked by `ci.yml` only (`pages.yml` runs on a push to `main` and by hand); giving them the Pages gates too, with their own concurrency group and a deploy job guarded to `main`, is an option for when pull requests are in use. From 1.0 the deploy moves to release tags. Development and previews import the workspace packages (which resolve to their built `dist`).

## 10. Dependencies of `apps/docs`

The docs app is not published, so the packages' runtime budget does not apply, but each dependency is listed here with its reason, and one that is not listed needs a new ADR ([ADR-0173](../adr/0173-the-docs-apps-dependencies-are-each-justified-in-a-list-and-the-landing-page-may-use-gsap-over-holding-it-to-the-packages-budget-or-leaving-it-unrestricted.md)). Every one is free and open source. Confirm each licence when adding it and again at the refresh pass (`02-tech-stack-and-structure.md` §3.2).

| Dependency | Why | Licence |
|---|---|---|
| `astro` | The site framework, static output | MIT |
| `@astrojs/react` | React islands for live DBM components | MIT |
| `react`, `react-dom` | Required by the islands and by DBM | MIT |
| `@dbm-system/tokens`, `utils`, `icons`, `components` | The system the site is built from | MIT |
| `@fontsource/nunito`, `@fontsource/lora` | Self-hosted fonts for the site and Storybook ([ADR-0215](../adr/0215-the-docs-site-and-storybook-self-host-nunito-and-lora-over-loading-them-from-google-fonts.md)) | SIL Open Font License |
| `motion` | Pointer and spring interaction on the home page only ([ADR-0222](../adr/0222-the-home-pages-motion-is-expressive-with-motion-allowed-for-pointer-and-spring-interaction-over-the-restrained-motion-of-the-first-direction.md)); not added: nothing on the home page needs it so far | MIT |
| `playwright`, `axe-core` (development only) | The accessibility scan; the link check and the local server are scripts with no dependency | Apache-2.0, MPL-2.0 |
| `unified`, `remark-parse`, `remark-mdx`, `remark-gfm`, `remark-stringify`, `unist-util-visit` (development only) | The agent files: parsing each Storybook Docs page's MDX and writing its Markdown copy at build ([ADR-0228](../adr/0228-the-agent-files-are-generated-by-a-script-in-the-docs-app-from-storybooks-mdx-and-its-rendered-property-tables-over-an-astro-endpoint-a-storybook-addon-or-the-manifest.md))| MIT |
| `typescript`, `@types/react`, `@types/react-dom` (development only) | Type-checking, at the versions the components package uses | Apache-2.0, MIT |

No animation library is ever a dependency of `packages/*` ([ADR-0140](../adr/0140-the-design-system-takes-no-animation-library-and-animates-with-css-and-the-motion-tokens-over-keeping-motion-as-an-optional-peer-dependency.md)); a lint rule enforces it.

## 11. Quality gates

| Gate | What it fails on | Status |
|---|---|---|
| Link check | Any internal link or asset that resolves to nothing in the build, including links into `/storybook/` (checked against Storybook's `index.json`), and any same-page `#fragment` with no id (`apps/docs/scripts/check-links.mjs`) | Built |
| Accessibility scan | An axe-core WCAG 2.2 A or AA violation on any built page, in light and dark, with and without reduced motion; a page that scrolls sideways at 320px; an endless loop, or motion still running after 5 seconds (except the hero's opening while its skip button shows) (`apps/docs/scripts/check-accessibility.mjs`) | Built |
| Privacy check | The Privacy Policy no longer matching the site: a file that uses browser storage or cookies and is not listed in `src/data/remembered.json`; a key written to local or session storage that is neither a listed choice nor one of Storybook's own; a listed choice never written; a cookie; or a request to another origin, found by driving the built site and Storybook in Chromium and opening every Docs page to its end; or a story whose source loads an image, frame or style from another host (`apps/docs/scripts/check-privacy.mjs`). A demo picture is a file in `packages/components/.storybook/public`, addressed without a leading slash (`photo.jpg`) because Storybook is not at the root of the site, and an image meant to fail is `data:,`, which makes no request. The policy's list of choices is built from the same file | Built |
| Third-party licenses | A project whose code or font the site contains and that has no notice in `/third-party-licenses.txt` (`generate-licenses.mjs` stops and names it; `check-licenses.mjs` compares the file with the published fonts and scripts); the Terms of Use without the link to it ([ADR-0295](../adr/0295-the-website-publishes-one-license-file-generated-from-what-its-builds-contain-over-keeping-the-notices-in-each-script-or-a-list-kept-by-hand.md)). After a Storybook update, add what it names with `scripts/licenses/fetch-embedded.mjs` | Built |
| Built CSS | A stylesheet with a scroll timeline (`scroll()`, `view()` or a dashed name) written inside an `animation` shorthand: Lightning CSS, Vite's default minifier, folds `animation-timeline` in that way and current Chrome rejects the whole declaration, so a scroll-driven animation works in development and vanishes in the build; `astro.config.mjs` minifies with esbuild (`apps/docs/scripts/check-css.mjs`) | Built |
| Brand assets | A page without the share tags (`og:*`, `twitter:*`), the two `theme-color` tags or the icon and manifest links, a file they name that is missing or not its announced size, a `favicon.svg` that is not the round logo, or a web manifest naming an icon that is not there (`apps/docs/scripts/check-brand-assets.mjs`; the PNGs are checked by size, not bytes, because a render differs between machines) | Built |
| Home page behaviour | The mode toggle not setting or remembering the mode; a header menu not opening by keyboard, holding a link marked external or not closing on Escape; the search not finding "Button" or not opening its Storybook page; the theme section not stepping through the themes in Purple-light-first order in light mode and Purple-dark-first order in dark mode, or its scroll timelines or the hero's not applied; reduced motion not static and complete, or its controls not picking one composition and following the mode; a phone's bar not holding its buttons in order or letting them overlap, its search not giving focus back, its menu panel not opening or its Mode control not setting the mode, or the page scrolling sideways; a console error, failed request or unused preload on the way (`apps/docs/scripts/check-home-page.mjs`, in headless Chromium on the assembled site) | Built |
| Docs pages | A sidebar-visible Docs page in Storybook that never draws, draws its error or no-preview screen, has no heading, throws, logs a console error, fails a request to its own origin or scrolls sideways at 320px, found by opening each in headless Chromium and scrolling it to its end, with Storybook served under `/storybook/` as on the site (`apps/docs/scripts/check-docs-pages.mjs`; the story tests do not open MDX pages) | Built |
| Agent files | A Docs page with no Markdown copy or a copy with no page; MDX left in a copy; a broken link in a copy or in `llms.txt`; an `llms.txt` out of form or missing a page; an `llms-full.txt` that is not every copy in order; a `manifest.json` or `AGENTS.md` that differs from the package's (`apps/docs/scripts/check-agent-files.mjs`, with unit tests in `scripts/agent-files/`) | Built |
| Animation libraries | `gsap`, `motion` or a similar library imported in `packages/*` (`no-restricted-imports` in `packages/eslint-config/base.js`) | Built |
| Storybook docs | Storybook's own checks and the guide-file consistency in `check-publish`, which the new Getting started pages join (and `check-logo` for the logo files) | Built |

Not adopted: a Lighthouse score or a hard page-weight budget. The home page's weight is reported in the build log and the job summary (`apps/docs/scripts/report-weight.mjs`: HTML, CSS, the JavaScript that loads with the page and the JavaScript its islands load later, and the preloaded fonts, raw and gzipped), with a warning, never a failure, past a soft limit per row; the limits are in the script, about a quarter above the weight when they were set, and move with a reason.

## 12. SEO and sharing

`sitemap.xml` (the home page and Storybook's Docs pages, the `docs` entries of `index.json`), `robots.txt` (Storybook allowed, its story canvases kept out), a canonical URL and page metadata on every page, with the share tags (`og:*`, `twitter:card` as `summary_large_image`, the 1200 by 630 `social.png` and its description) and the two `theme-color` tags (light and dark, from the tokens) and the icons and web manifest (`brand/` and `public/`, `scripts/generate-brand-assets.mjs`; the share image is the tagline and the subline beside a card of the real Button manifest, and the tab icon is the round logo, one for both modes); Storybook's Docs pages indexed ([ADR-0221](../adr/0221-storybooks-docs-pages-are-indexed-by-search-engines-with-plain-text-copies-for-agents-over-keeping-storybook-out-of-results.md)); a web app manifest and favicons from the logo. No structured data at launch.

**Keeping the story canvases out:** Storybook serves each page at the manager address (`/storybook/?path=/docs/…` or `?path=/story/…`) and renders it in `iframe.html`, which must stay crawlable or the Docs pages index empty.

| Where | What |
|---|---|
| `robots.txt` | `Disallow: /storybook/*?path=/story/`; `iframe.html` is never disallowed |
| The preview's head (`iframe.html`) | `<meta name="robots" content="noindex, indexifembedded">`: the frame is never a result itself, but its content counts for the page that embeds it |
| The manager's head (`managerHead`) | A short script: `noindex` on a story path, on a Docs path a canonical URL and a `rel="alternate" type="text/markdown"` link to the page's copy (§6); the static head is the same for every path, so only a script can tell them apart |
| The manager's `index.html` | A static title, description and share tags, and a `<noscript>` block of links to `llms.txt`, `llms-full.txt` and the Introduction's copy, written after the build by `generate-seo.mjs` (`patchManagerShell`) for a crawler that runs no script; no canonical (it differs per page); `check-docs-pages` fails without them |
| `sitemap.xml` | The home page, the site's other pages and the Docs entries; `assemble-seo.mjs` fails when an entry is not in `index.json` |

How well a search engine renders the manager and its frame is checked in Search Console after launch; the plain-text copies (§6) make the docs readable either way.

## 13. Community and licence

Issue templates (bug, feature, docs problem), `SECURITY.md`, `CONTRIBUTING.md` (pull requests by invitation), `CODE_OF_CONDUCT.md` ([ADR-0172](../adr/0172-pull-requests-are-enabled-for-collaborators-only-and-issues-are-on-over-keeping-both-off-or-opening-contributions-to-everyone.md)). MIT for the code and the written content; the fonts keep their own licence, stated on the site.
