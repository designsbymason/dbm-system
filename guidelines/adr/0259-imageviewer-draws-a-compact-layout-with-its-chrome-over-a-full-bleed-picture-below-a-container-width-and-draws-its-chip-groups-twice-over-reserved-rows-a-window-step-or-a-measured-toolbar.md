# 0259 — `ImageViewer` draws a compact layout with its chrome over a full-bleed picture below a container width, and draws its chip groups twice, over reserved rows, a window step or a measured toolbar

**Status:** Accepted · **Date:** 2026-12-06

## Context
The viewer's toolbar is one wrapping row above the stage, and the caption and thumbnail strip are rows below it. On a phone (375 by 812, every option on) that is 172 px of toolbar in three rows, with the close button alone on the third, and the picture is fitted into what is left. A lightbox on a phone is for looking at the picture, so the chrome should float over it and get out of the way, with every gesture still having a button ([ADR-0150](./0150-imageviewer-is-a-prop-driven-radix-dialog-over-an-images-array-with-its-own-single-stage-and-fixed-dark-controls-over-composing-dialog-embedding-carousel-or-reusing-iconbutton.md)). The code has no phone rule today.

## Decision
- **A compact layout, chosen by a container query on the panel** (`05` §3), not a window query: an `inline` viewer in a narrow box goes compact by its own width. The step is `compactBelow` (`"sm"` the default, `"md"`, `"lg"` or `"never"`), the breakpoint tokens written out in the stylesheet, as `Navbar.collapseBelow` and `DataTable.Pagination.compactBelow` do. A short viewer (30rem or less, such as a phone on its side) also overlays the chrome, with the wide toolbar, as a fixed rule that is not a prop. The stylesheet's container queries set a few `--iv-*` switches that the plain rules read, so each rule is written once for all three steps. Nothing is measured to draw, so a server render is right at first paint.
- **In the compact layout the chrome is over the picture,** which is fitted to the whole panel less the safe areas, so it does not move when the chrome hides. A **top bar** holds the counter (start), the pause button and close (end), always one row. A **bottom bar** holds zoom out, the zoom value, zoom in, rotate clockwise, full screen and a **More** chip, then the caption and the thumbnails.
- **More is an in-place disclosure** (`aria-expanded`, `aria-controls`): a row above the bottom bar with 1:1, rotate counterclockwise, flip and the consumer's `actions`. It is not a popover or a menu, because a theme-coloured surface does not belong on a stage that is dark in every theme. Its chips are mounted only while it is open. It closes when the controls hide and when the viewer opens afresh; a viewer resized back to the wide layout keeps it set but does not show it, because nothing is measured to know the layout changed. Esc still closes the viewer.
- **The built-in zoom, turn and full screen chips are drawn twice,** once in the toolbar of the wide layout and once in the compact bottom bar (the counter, the slideshow button and close are drawn once, in the one top bar), and the stylesheet shows one (`display: none` on the other, so it is out of the tab order and the accessibility tree), as `Navbar` does with its links ([ADR-0091](./0091-navbar-collapses-by-a-css-breakpoint-and-draws-its-links-in-the-bar-and-in-the-menu-panel-over-measuring-its-width-or-writing-two-lists.md)). DOM order is then the visual order in both layouts: top bar, stage, bottom bar, caption, thumbnails. The `actions` slot is drawn in the toolbar and again in the More row while it is open, so an `id` on a node in it would be on the page twice; the Docs say not to give one.
- **`tapToToggleControls` becomes `boolean | "auto"`, default `"auto"`:** on while the controls float over the picture (the compact layout or a short viewer), with a coarse pointer, when the viewer is not `inline` (a tap on an inline stage should not fight page scrolling). It is read from the stylesheet at the moment of the tap, so nothing is measured while drawing. `false` and `true` behave as before.
- **One new label,** `labels.moreControls` (`"More tools"`). No new token: the bars use the spacing scale and `image-viewer.control-size`, and the thumbnail band is `bg.overlay` at `opacity.60`. The desktop layout is unchanged.

## Alternatives considered
- **A window media query.** Rejected: an inline viewer in a narrow box, or beside a sidebar, would still draw the wide layout.
- **One DOM, with the bars reordered by the stylesheet.** Rejected: the tab order would differ from what is seen in one of the two layouts.
- **Measure the toolbar and draw once.** Rejected for the reason in ADR-0091: it needs a DOM read on every commit and a first paint that differs from the measured one.
- **Pin close and wrap the tools below it (still reserved rows).** Rejected: it shortens the toolbar but still takes a quarter of a phone's height from the picture.
- **A "More" popover or menu.** Rejected: its surface follows the theme.
- **Fewer chips on a phone** (zoom folded away, since pinch and double tap exist). Rejected: every gesture has a button so nothing needs a touch screen or a mouse.
- **Overlay the chrome on large screens too.** Rejected: a desktop has room, and the picture is not covered by controls there.

## Consequences
- The `actions` slot content is mounted twice while the More row is open (once otherwise).
- `tapToToggleControls` changes its default on phones, so a first tap hides the chrome; a consumer sets `false` to keep it.
- The viewer's JS budget (`06` §4) holds at its 13 KB override: the build measures 12.7 KB.
- The Figma set gains a `platform` property (`desktop`, `mobile`) and a `state=more` for the open More row (drawn 2026-12-06; see `figma/components/ImageViewer.md`).

## Related
[ADR-0150](./0150-imageviewer-is-a-prop-driven-radix-dialog-over-an-images-array-with-its-own-single-stage-and-fixed-dark-controls-over-composing-dialog-embedding-carousel-or-reusing-iconbutton.md), [ADR-0152](./0152-imageviewer-shows-zoom-as-pixels-adds-a-history-entry-for-back-draws-inline-and-holds-its-slideshow-over-a-fit-relative-percent-a-bare-popstate-listener-a-separate-inline-component-or-an-unattended-slideshow.md) (`tapToToggleControls`), ADR-0091, `05-component-api-conventions.md` §3, `component-reviews/ImageViewer.md`.
