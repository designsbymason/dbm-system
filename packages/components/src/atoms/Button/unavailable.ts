import type { HTMLAttributes, KeyboardEvent, SyntheticEvent } from "react";

type CaptureHandlers = Pick<
  HTMLAttributes<HTMLButtonElement>,
  "onClickCapture" | "onAuxClickCapture" | "onPointerDownCapture" | "onKeyDownCapture"
>;

// A key that presses a button, or opens the menu it announces. Tab and the arrows of a toolbar are left alone.
const opens = (event: KeyboardEvent<HTMLButtonElement>) =>
  event.key === "Enter" || event.key === " " || (event.key === "ArrowDown" && event.currentTarget.hasAttribute("aria-haspopup"));

/**
 * The capture handlers of a button that says `aria-disabled` instead of being natively disabled: a slotted link, or one
 * that started loading under the keyboard and has to keep focus. They run before any bubble-phase handler, a slotted
 * child's own included, and leave nothing for one to act on. A press is stopped; a pointer press or an opening key is
 * only claimed, so a menu trigger doesn't open and a popover still sees the press outside it. When the button is
 * available the caller's own handlers run.
 */
export function unavailableHandlers(unavailable: boolean, own: CaptureHandlers): CaptureHandlers {
  if (!unavailable) return own;
  const stop = (event: SyntheticEvent) => {
    event.preventDefault();
    event.stopPropagation();
  };
  return {
    onClickCapture: stop,
    // A middle click would otherwise open a link in a new tab.
    onAuxClickCapture: stop,
    onPointerDownCapture: (event) => event.preventDefault(),
    onKeyDownCapture: (event) => {
      if (opens(event)) event.preventDefault();
    },
  };
}
