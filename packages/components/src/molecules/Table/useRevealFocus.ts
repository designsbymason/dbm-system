import type { FocusEvent, RefObject } from "react";

// Room for a focus ring drawn outside the control.
const FOCUS_RING_ROOM_PX = 4;

// The cell of this table (not of one nested inside it) that holds the element.
const ownCell = (table: HTMLTableElement, element: Element): HTMLTableCellElement | undefined => {
  let cell = element.closest<HTMLTableCellElement>("td, th");
  while (cell && cell.closest("table") !== table) cell = cell.parentElement?.closest<HTMLTableCellElement>("td, th") ?? null;
  return cell ?? undefined;
};

// Scrolls sideways until no pinned column of the element's row lies over it. A pinned cell's side is read from where it is, so
// right to left needs nothing of its own.
const revealBesidePins = (frame: HTMLElement, table: HTMLTableElement, target: Element, start: number, end: number) => {
  const cell = ownCell(table, target);
  if (!cell) return;
  const cells = Array.from((cell.parentElement as HTMLTableRowElement).cells);
  const pinned = [...cells.slice(0, start), ...(end ? cells.slice(-end) : [])].filter((c) => getComputedStyle(c).position === "sticky");
  if (pinned.includes(cell)) return;
  const bounds = frame.getBoundingClientRect();
  const middle = (bounds.left + bounds.right) / 2;
  const rects = pinned.map((c) => c.getBoundingClientRect());
  const left = rects.filter((rect) => (rect.left + rect.right) / 2 < middle);
  const right = rects.filter((rect) => (rect.left + rect.right) / 2 >= middle);
  const at = target.getBoundingClientRect();
  const fromLeft = left.length ? Math.max(...left.map((rect) => rect.right)) - at.left : 0;
  const fromRight = right.length ? at.right - Math.min(...right.map((rect) => rect.left)) : 0;
  if (fromLeft > 0) frame.scrollLeft -= fromLeft + FOCUS_RING_ROOM_PX;
  else if (fromRight > 0) frame.scrollLeft += fromRight + FOCUS_RING_ROOM_PX;
};

/**
 * Keeps a control focused from the keyboard clear of a pinned header and pinned columns (WCAG 2.4.11): a browser leaves a
 * focused control where it is while any of the scroll area still shows it, and what is pinned covers part of that area. The
 * browser scrolls after the focus event, so this looks once it has.
 */
export function useRevealFocus(tableRef: RefObject<HTMLTableElement | null>, stickyHeader: boolean, start: number, end: number) {
  if (!stickyHeader && !start && !end) return undefined;
  return (event: FocusEvent<HTMLDivElement>) => {
    const frame = event.currentTarget;
    const target: Element = event.target;
    requestAnimationFrame(() => {
      const table = tableRef.current;
      // The frame itself takes focus to be scrolled from the keyboard, and is under nothing of its own.
      if (!table || target === frame || !frame.contains(target) || !target.matches(":focus-visible")) return;
      const head = table.tHead;
      if (stickyHeader && head && !head.contains(target)) {
        const covered = head.getBoundingClientRect().bottom - target.getBoundingClientRect().top;
        if (covered > 0) frame.scrollTop -= covered + FOCUS_RING_ROOM_PX;
      }
      if (start || end) revealBesidePins(frame, table, target, start, end);
    });
  };
}
