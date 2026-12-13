import { forwardRef } from "react";
import type { ComponentPropsWithoutRef, PointerEvent as ReactPointerEvent } from "react";

/**
 * What a draggable, focusable separator needs that is the same wherever it is drawn (`Splitter`'s handles, `AppShell`'s sidebar handle): the
 * WAI-ARIA window-splitter element, and the lifecycle of a pointer drag. What the separator moves and by how much is each component's own.
 */

/** The ARIA window splitter: a separator that takes focus and reports a value. Pass `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and the handlers. */
export const SeparatorHandle = forwardRef<HTMLDivElement, ComponentPropsWithoutRef<"div"> & { orientation: "vertical" | "horizontal" }>(
  ({ orientation, ...props }, ref) => (
    // A focusable separator is a widget (the ARIA window-splitter pattern); the lint rule that treats every separator as static content doesn't know that.
    <div
      {...props}
      ref={ref}
      role="separator"
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-orientation={orientation}
    />
  ),
);
SeparatorHandle.displayName = "SeparatorHandle";

/** How far a press may travel, in pixels, and still be a click or tap rather than a drag. */
const TAP_SLOP = 4;
/** How long the click that follows a placing tap may take to arrive; on touch it can come after the release. */
const CLICK_WAIT_MS = 400;
const MODIFIER_KEYS = ["Shift", "Control", "Alt", "Meta"];

/** Where a separator was told to go, in viewport pixels. */
interface SeparatorPoint {
  clientX: number;
  clientY: number;
}

interface SeparatorDragOptions {
  /**
   * Called each time the separator is told where to go: a drag's moves, or the tap that places it. `scrolled` is how far the handle itself has
   * moved on screen since it was picked up (the page or a box was scrolled): take it off a distance measured from the first press. A consumer
   * that measures from the live position of something that scrolls with the handle ignores it.
   */
  onMove: (point: SeparatorPoint, scrolled: { x: number; y: number }) => void;
  /** Called once when the drag, or the pick-up, is over. */
  onEnd: () => void;
  /** Turns on picking up: a press released without moving leaves the separator in hand, and this is called. */
  onPick?: () => void;
  /** Called when a picked-up separator is placed somewhere. */
  onPlace?: () => void;
  /** Called when a picked-up separator is put back without moving it. */
  onCancel?: () => void;
}

/**
 * Starts a drag from a pointer press on a separator: the pointer is captured, and the window hears every move, the end and a cancel, so the drag
 * carries on when the pointer leaves the handle. A pointer that is not active (a synthetic event, or one that has just ended) cannot be captured,
 * and the window listeners carry the drag either way.
 *
 * With `onPick`, dragging is not the only way (WCAG 2.5.7): a click or tap on the handle picks it up, and the next click or tap says where it goes.
 * That press is taken at the window, so whatever is under it is not activated. Escape, or a tap on the handle again, puts it back; any other key
 * puts it down and does what it does.
 *
 * Returns a function that stops all of it (it removes the listeners and releases the pointer); `onEnd` runs when the drag or the pick-up is over,
 * after it has stopped.
 */
export function startSeparatorDrag(event: ReactPointerEvent<HTMLElement>, { onMove, onEnd, onPick, onPlace, onCancel }: SeparatorDragOptions): () => void {
  const handle = event.currentTarget;
  const pointerId = event.pointerId;
  const origin = { x: event.clientX || 0, y: event.clientY || 0 };
  const travelled = (from: { x: number; y: number }, to: PointerEvent) => Math.hypot((to.clientX || 0) - from.x, (to.clientY || 0) - from.y);
  try {
    handle.setPointerCapture(pointerId);
  } catch {
    // Not active, so it cannot be captured; the window listeners below carry the drag either way.
  }
  const release = () => {
    try {
      handle.releasePointerCapture(pointerId);
    } catch {
      // Already released, or never captured (see above).
    }
  };

  let stopped = false;
  let moved = false;
  // The press that may place a picked-up separator.
  let press: { id: number; x: number; y: number } | null = null;

  const move = (next: PointerEvent) => {
    if (!moved && travelled(origin, next) <= TAP_SLOP) return;
    moved = true;
    onMove(next, { x: 0, y: 0 });
  };
  // Where the handle was when it was picked up.
  let picked = { left: 0, top: 0 };
  const up = () => {
    if (moved || !onPick) {
      finish();
      return;
    }
    removeDragListeners();
    release();
    picked = handle.getBoundingClientRect();
    window.addEventListener("pointerdown", pickedDown, true);
    window.addEventListener("pointerup", pickedUp, true);
    window.addEventListener("pointercancel", pickedAbort, true);
    window.addEventListener("keydown", pickedKey, true);
    onPick();
  };
  const pickedDown = (next: PointerEvent) => {
    if (next.button > 0) return;
    next.preventDefault();
    next.stopPropagation();
    press = { id: next.pointerId, x: next.clientX || 0, y: next.clientY || 0 };
  };
  const pickedUp = (next: PointerEvent) => {
    if (!press || next.pointerId !== press.id) return;
    // A press that travelled was a scroll or a drag of something else, not a choice of place.
    const travelledOn = travelled(press, next) > TAP_SLOP;
    press = null;
    if (travelledOn) return;
    if (next.target instanceof Node && handle.contains(next.target)) {
      onCancel?.();
    } else {
      swallowNextClick();
      const now = handle.getBoundingClientRect();
      onMove(next, handle.isConnected ? { x: now.left - picked.left, y: now.top - picked.top } : { x: 0, y: 0 });
      onPlace?.();
    }
    finish();
  };
  const pickedAbort = () => {
    press = null;
  };
  const pickedKey = (next: KeyboardEvent) => {
    if (MODIFIER_KEYS.includes(next.key)) return;
    if (next.key === "Escape") {
      next.preventDefault();
      next.stopPropagation();
      onCancel?.();
    }
    finish();
  };

  function removeDragListeners() {
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", finish);
  }
  const stop = () => {
    if (stopped) return;
    stopped = true;
    removeDragListeners();
    window.removeEventListener("pointerdown", pickedDown, true);
    window.removeEventListener("pointerup", pickedUp, true);
    window.removeEventListener("pointercancel", pickedAbort, true);
    window.removeEventListener("keydown", pickedKey, true);
    release();
  };
  function finish() {
    stop();
    onEnd();
  }
  window.addEventListener("pointermove", move);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", finish);
  return stop;
}

/** Keeps the click that follows a placing tap from activating what is under it. */
function swallowNextClick() {
  const swallow = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();
    done();
  };
  const done = () => {
    window.clearTimeout(timer);
    window.removeEventListener("click", swallow, true);
    window.removeEventListener("pointerdown", done, true);
  };
  const timer = window.setTimeout(done, CLICK_WAIT_MS);
  window.addEventListener("click", swallow, true);
  window.addEventListener("pointerdown", done, true);
}
