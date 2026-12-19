import { useEffect, useLayoutEffect, useState } from "react";
import type { RefObject } from "react";
import type { ToggleGroupOrientation } from "./ToggleGroup.types";

// Before paint where there is a browser, so a row that does not fit is never drawn overflowing; the plain effect on the server.
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * For `orientation="auto"`: `"vertical"` while the items, laid out in a row, are wider than the room their parent gives the group, and
 * `"horizontal"` otherwise. The row is measured, not guessed: the group is drawn as a row for a moment (before paint), as wide as its items
 * want, and put back, so the width a row needs is known even while the group is a column. Measured again when the parent's size changes
 * when the items change, and when a font finishes loading. Not on the server, which draws a row; and not when `enabled` is off.
 */
export function useFitOrientation(ref: RefObject<HTMLElement | null>, enabled: boolean): ToggleGroupOrientation {
  const [fitted, setFitted] = useState<ToggleGroupOrientation>("horizontal");
  useBeforePaint(() => {
    const root = ref.current;
    const parent = root?.parentElement;
    if (!enabled || !root || !parent) return;
    const check = () => {
      const room = parent.clientWidth - (Number.parseFloat(getComputedStyle(parent).paddingInlineStart) || 0) - (Number.parseFloat(getComputedStyle(parent).paddingInlineEnd) || 0);
      // Nothing to measure: hidden, or a document with no layout.
      if (parent.clientWidth === 0) return;
      const orientation = root.getAttribute("data-orientation");
      const inline = root.style.inlineSize;
      const max = root.style.maxInlineSize;
      root.setAttribute("data-orientation", "horizontal");
      root.style.inlineSize = "max-content";
      root.style.maxInlineSize = "none";
      const needed = root.getBoundingClientRect().width;
      root.style.inlineSize = inline;
      root.style.maxInlineSize = max;
      if (orientation !== null) root.setAttribute("data-orientation", orientation);
      // Widths are fractions of a pixel; a row is allowed the one that rounding can add.
      setFitted(needed > room + 1 ? "vertical" : "horizontal");
    };
    check();
    const resize = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(check);
    resize?.observe(parent);
    // An item that changes (a label, a font arriving) changes what the row needs without changing the parent's width.
    const mutations = new MutationObserver(check);
    mutations.observe(root, { childList: true, subtree: true, characterData: true });
    // A web font arriving changes the width of every label without touching the DOM or the parent's size, so neither observer
    // above sees it.
    const fonts = typeof document === "undefined" ? undefined : document.fonts;
    let stopped = false;
    const afterFonts = () => {
      if (!stopped) check();
    };
    fonts?.addEventListener?.("loadingdone", afterFonts);
    void fonts?.ready?.then(afterFonts);
    return () => {
      stopped = true;
      resize?.disconnect();
      mutations.disconnect();
      fonts?.removeEventListener?.("loadingdone", afterFonts);
    };
  }, [ref, enabled]);
  return fitted;
}
