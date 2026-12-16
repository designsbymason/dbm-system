import { useEffect, useRef } from "react";

const held = new WeakSet<Event>();

/** Whether `event` is an `Escape` a field has taken for itself, so its own handler reads it although it is already handled. */
export const isHeldEscape = (event: Event) => held.has(event);

/**
 * Keeps `Escape` from closing a surrounding dialog while a field has a use for it (typed text to put back, a chip to let
 * go). A dialog listens on the document in the capture phase, so it hears the key before the field does and no handler on the
 * field can stop it. This listens earlier, on `window`, and only marks the key handled: it still reaches the field's own
 * handler, which does the work. `claims` is asked with the focused element, and must answer no while a list or panel of the
 * field's own is open, which the key should close.
 */
export function useHoldEscape(claims: (target: Node) => boolean) {
  const latest = useRef(claims);
  useEffect(() => {
    latest.current = claims;
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.composedPath()[0];
      if (event.key !== "Escape" || event.isComposing || !(target instanceof Node) || !latest.current(target)) return;
      held.add(event);
      event.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, []);
}
