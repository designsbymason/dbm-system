import { useEffect, useRef } from "react";

/**
 * Calls `onDisabled` if `control` is disabled, or becomes so, while `active`. A surrounding `fieldset` can switch a field off
 * without any prop saying so, and the browser stops only the controls inside it: a panel portaled out of the field would stay
 * usable. So while the panel is open, the control is asked, and every `fieldset` around it is watched.
 */
export function useCloseWhenDisabled(control: () => Element | null | undefined, active: boolean, onDisabled: () => void) {
  const latest = useRef({ control, onDisabled });
  useEffect(() => {
    latest.current = { control, onDisabled };
  });

  useEffect(() => {
    const element = active ? latest.current.control() : null;
    if (!element) return undefined;
    const check = () => {
      if (element.matches(":disabled")) latest.current.onDisabled();
    };
    check();
    const observer = new MutationObserver(check);
    for (let node = element.closest("fieldset"); node; node = node.parentElement?.closest("fieldset") ?? null) {
      observer.observe(node, { attributes: true, attributeFilter: ["disabled"] });
    }
    return () => observer.disconnect();
  }, [active]);
}
