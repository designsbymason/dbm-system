import { useEffect, useRef } from "react";
import type { RefObject } from "react";

/**
 * Calls `onReset` after the form that owns `input` has been reset. The listener is on the root node, so it works
 * wherever the form is (including a `form` attribute pointing outside), and it waits a task so that a handler which
 * cancels the reset has had its say.
 */
export function useFormReset(input: () => HTMLInputElement | HTMLTextAreaElement | null | undefined, anchor: RefObject<HTMLElement | null>, onReset: () => void) {
  const latest = useRef({ input, onReset });
  useEffect(() => {
    latest.current = { input, onReset };
  });

  useEffect(() => {
    const root = anchor.current?.getRootNode();
    if (!root) return;
    let timer: number | undefined;
    const listener = (event: Event) => {
      const form = latest.current.input()?.form;
      if (!form || event.target !== form) return;
      timer = window.setTimeout(() => {
        if (!event.defaultPrevented) latest.current.onReset();
      });
    };
    root.addEventListener("reset", listener);
    return () => {
      root.removeEventListener("reset", listener);
      window.clearTimeout(timer);
    };
  }, [anchor]);
}
