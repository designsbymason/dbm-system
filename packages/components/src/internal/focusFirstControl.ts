// What Tab would reach: a control that can be used and is not taken out of the tab order (the roving items of a group, a hidden proxy).
const TABBABLE = ["input:not([type='hidden']):not(:disabled)", "select:not(:disabled)", "textarea:not(:disabled)", "button:not(:disabled)", "a[href]", "[tabindex]"]
  .map((selector) => `${selector}:not([tabindex="-1"])`)
  .join(", ");

/**
 * A ref callback that makes an element's own `focus()` go to the control a person would use first: `preferred` when it is there, else
 * the first thing inside that Tab reaches. For a component whose `ref` is a wrapper that can't take focus itself (a group of segments, a
 * slider's track, a list of checkboxes): a form library focuses a field that is wrong through that ref, and a plain `focus()` on such a
 * wrapper does nothing. With nothing inside to focus (it is disabled) the element's own `focus()` runs, as before. The `ref` still points at
 * the wrapper (ADR-0279).
 *
 * Call it once per component, outside render, and give the result to `mergeRefs` ahead of the caller's `ref`.
 */
export function focusFirstControl(preferred?: string) {
  return (node: HTMLElement | null) => {
    if (!node) return;
    const focus = (options?: FocusOptions) => {
      const target = (preferred ? node.querySelector<HTMLElement>(preferred) : null) ?? node.querySelector<HTMLElement>(TABBABLE);
      if (target) target.focus(options);
      else HTMLElement.prototype.focus.call(node, options);
    };
    // Defined, not assigned: a test tool can put a setter for `focus` on the prototype (Storybook does), and an assignment would then change
    // `focus()` for every element on the page.
    Object.defineProperty(node, "focus", { configurable: true, writable: true, value: focus });
  };
}
