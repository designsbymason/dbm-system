import { useEffect } from "react";

/**
 * Marks a floating panel with `data-scrolls` while its content is taller than the height its stylesheet gives it, so the
 * stylesheet scrolls it only then. A panel that always scrolled would clip the pointer arrow, which is drawn outside its box.
 * The arrow (`[data-panel-arrow]`, in the wrapper the positioning library puts around it) is left out of the measurement.
 */
export function useMarkScrolls(panel: HTMLElement | null) {
  useEffect(() => {
    if (!panel) return undefined;
    const check = () => {
      const arrow = panel.querySelector<HTMLElement>(":scope > span > [data-panel-arrow]")?.parentElement;
      const shown = arrow?.style.display ?? "";
      if (arrow) arrow.style.display = "none";
      const scrolls = panel.scrollHeight > panel.clientHeight + 1;
      if (arrow) arrow.style.display = shown;
      panel.toggleAttribute("data-scrolls", scrolls);
    };
    check();
    if (typeof ResizeObserver === "undefined") return undefined;
    const sizes = new ResizeObserver(check);
    const watch = () => {
      sizes.observe(panel);
      for (const child of panel.children) sizes.observe(child);
      check();
    };
    watch();
    // What is inside can grow while the panel is already at its height, which changes no observed box of the panel's own.
    const content = new MutationObserver(watch);
    content.observe(panel, { childList: true, subtree: true, characterData: true });
    return () => {
      sizes.disconnect();
      content.disconnect();
    };
  }, [panel]);
}
