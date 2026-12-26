# 0290 — The stylesheet holds the rules a strict policy would block, over a nonce setting on a provider

**Status:** Accepted · **Date:** 2026-12-26

## Context
Under `style-src 'self'` the browser refuses the `<style>` elements Radix adds while a page runs. The page then scrolled behind an open dialog with the keyboard, and `ScrollArea` showed the browser's scrollbar beside its own (audit finding 054).

## Decision
- **The three rules that matter are in the package's own stylesheet:** the hidden scrollbar of `ScrollArea` and of the `Select` list, and `overflow: hidden` on `body[data-scroll-locked]`. No setting and no nonce are needed, so a static site is covered too.
- **The rest is documented, not built.** Radix measures the space the page's scrollbar leaves, so without a nonce the page shifts by that width where scrollbars take up room. The Frameworks guide gives a policy that allows it: a nonce, the hashes of Radix's two fixed styles, and `style-src-attr 'unsafe-inline'` for server-rendered HTML.
- **The nonce goes through `__webpack_nonce__`,** which Radix's scroll lock already reads.
- **`require-trusted-types-for 'script'` is not supported.** The failures are in Radix's `Select` and `ScrollArea`.
- A unit test compares the hashes with the installed Radix, and `check-fresh-app` opens a dialog under `style-src 'self'` and under the guide's policy, in an esbuild and a webpack build.

## Alternatives considered
- **A `nonce` on a provider, passed to Radix.** It needs `get-nonce` as a new dependency, a new public API, and a server that makes a nonce, to fix what three static rules fix for everyone.
- **Our own scroll lock.** It would replace Radix's in every overlay.

## Consequences
- The two hashes change when Radix changes its text; the test then fails and names the guide.
- Under `style-src 'self'` alone the browser still reports the refused styles.

## Related
The Frameworks guide ("Content security policy"); `packages/components/src/styles/global.css`.
