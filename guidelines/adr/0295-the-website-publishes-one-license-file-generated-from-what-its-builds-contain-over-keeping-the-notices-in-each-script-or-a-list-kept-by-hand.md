# 0295 — The website publishes one license file generated from what its builds contain, over keeping the notices in each script or a list kept by hand

**Status:** Accepted · **Date:** 2026-12-26

## Context
The website and its Storybook serve scripts and fonts that contain about 260 other projects. Their licenses ask for the copyright notice to stay with every copy, and the builds remove it when they shrink the code (consumer audit finding 070). Most are MIT; `axe-core`, which Storybook's accessibility panel uses, is MPL-2.0, which also asks where its source can be found. The npm packages are not affected: they contain no other project's code except the icons package's copy of Phosphor, which carries its notice.

## Decision
- **The assembled site has `/third-party-licenses.txt`**, linked from the Terms of Use, with each project's name, license, notice and the address of its source.
- **The list comes from the builds.** A Vite plugin (`scripts/third-party-modules.mjs`) records the packages whose modules are in the output of the Astro and Storybook builds. Storybook's own prebuilt files are read for the comments that name what is inside them.
- **The text comes from the installed package.** What Storybook contains but does not install is in `apps/docs/scripts/licenses/embedded.json`, collected by `fetch-embedded.mjs` and committed.
- **A project without a notice stops the build of the site** (`generate-licenses`), and `check-licenses` compares the file with the published fonts and scripts.

## Alternatives considered
- **Keep the comments in each script.** Nearer the letter of the licenses, but it adds weight to every page, and Storybook's prebuilt files have already lost theirs.
- **A list kept by hand.** Simple, and wrong after the next dependency update.
- **A license plugin from npm.** Another dependency, and none sees inside Storybook's prebuilt files.

## Consequences
- A Storybook update can stop the site's build until the new projects' notices are added with one command, which the error prints.
- For a project found only inside Storybook's files the version is not known, so the notice is that of the version Storybook declares, or the newest one.

## Related
ADR-0224, ADR-0274. `guidelines/docs-site/02-structure.md` §11.
