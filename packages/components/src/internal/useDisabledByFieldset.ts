import { useEffect, useState } from "react";
import type { RefObject } from "react";

/**
 * Whether a surrounding `fieldset` has switched `control` off, which no prop says. The browser stops only the native controls
 * inside it: a portaled panel, a pointer surface or a slider drawn from a `span` would stay usable. `control` must take its own
 * `disabled` from the component's prop alone, so that `:disabled` without the prop can only mean a `fieldset`.
 */
export function useDisabledByFieldset(control: RefObject<Element | null>, disabled: boolean): boolean {
  const [byFieldset, setByFieldset] = useState(false);
  useEffect(() => {
    const element = control.current;
    if (!element || disabled) return undefined;
    const check = () => setByFieldset(element.matches(":disabled"));
    check();
    const observer = new MutationObserver(check);
    for (let node = element.closest("fieldset"); node; node = node.parentElement?.closest("fieldset") ?? null) {
      observer.observe(node, { attributes: true, attributeFilter: ["disabled"] });
    }
    return () => observer.disconnect();
  }, [control, disabled]);
  return byFieldset && !disabled;
}
