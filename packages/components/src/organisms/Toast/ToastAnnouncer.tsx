import { useEffect, useState } from "react";
import type { RefObject } from "react";
import { Portal } from "../../atoms/Portal";
import { VisuallyHidden } from "../../atoms/VisuallyHidden";

// Timings for assistive technology, not design values.
/** How often the page is looked at while a modal is open. */
const CHECK_MS = 50;
/** How long an open modal is given to start closing. One that is still open then is staying, and the toast is announced over it. */
const STAYING_MS = 500;
/** The longest wait for a modal that is closing, in case it never leaves the page. */
const LONGEST_MS = 3000;
/** Room after the modal has gone for the screen reader to say where focus went. */
const SETTLE_MS = 100;
/** How long the text stays in the live region, as Radix's own does. */
const CLEAR_MS = 1000;

const openModals = () => Array.from(document.querySelectorAll<HTMLElement>('[aria-modal="true"]'));

/** The modal the person is in: the one that holds focus, otherwise the last on the page that is not closing. */
function currentModal(): HTMLElement | undefined {
  const modals = openModals().filter((modal) => modal.getAttribute("data-state") !== "closed");
  return modals.filter((modal) => modal.contains(document.activeElement)).pop() ?? modals.pop();
}

/**
 * Calls back at once when no modal is open, otherwise when it has closed, or with the modal that is staying. A screen reader inside a modal does
 * not read the rest of the page, and VoiceOver drops a live region that is written as its dialog goes. Modals are found by `aria-modal`, so one
 * that is not DBM's counts too.
 */
function whenModalsAllow(callback: (modal: HTMLElement | undefined) => void): () => void {
  let timer = 0;
  let waited = 0;
  const check = () => {
    const modals = openModals();
    if (modals.length === 0) {
      if (waited === 0) callback(undefined);
      else timer = window.setTimeout(() => callback(undefined), SETTLE_MS);
      return;
    }
    const closing = modals.some((modal) => modal.getAttribute("data-state") === "closed");
    if (waited >= LONGEST_MS || (!closing && waited >= STAYING_MS)) {
      callback(currentModal());
      return;
    }
    waited += CHECK_MS;
    timer = window.setTimeout(check, CHECK_MS);
  };
  check();
  return () => window.clearTimeout(timer);
}

/** What a toast says: its text, with an action's alternative text in place of its button and nothing for what is hidden or left out. */
function announcedText(container: Element): string[] {
  return Array.from(container.childNodes).flatMap((node) => {
    if (node.nodeType === Node.TEXT_NODE) return node.textContent ? [node.textContent] : [];
    if (!(node instanceof HTMLElement)) return [];
    if (node.getAttribute("aria-hidden") || node.hidden || node.style.display === "none") return [];
    if (node.dataset.radixToastAnnounceExclude === "") return node.dataset.radixToastAnnounceAlt ? [node.dataset.radixToastAnnounceAlt] : [];
    return announcedText(node);
  });
}

/**
 * Announces a toast once, in place of Radix's own announcer, which speaks as the toast appears whatever else is on the page (ADR-0280). The
 * region is in the page, or in the modal that is staying open, empty, a frame before its text, and leaves after a second so the toast is not read twice when browsing.
 */
export function ToastAnnouncer({ panelRef, urgent, label }: { panelRef: RefObject<HTMLElement | null>; urgent: boolean; label: string }) {
  const [region, setRegion] = useState<"waiting" | "empty" | "done" | { text: string }>("waiting");
  const [container, setContainer] = useState<HTMLElement>();
  useEffect(() => {
    let frame = 0;
    let timer = 0;
    const cancel = whenModalsAllow((modal) => {
      setContainer(modal);
      setRegion("empty");
      // Two frames: the region has to be painted before its text arrives.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          setRegion({ text: panelRef.current ? announcedText(panelRef.current).join(" ") : "" });
        });
      });
      timer = window.setTimeout(() => setRegion("done"), CLEAR_MS);
    });
    return () => {
      cancel();
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [panelRef]);
  if (region === "waiting" || region === "done") return null;
  return (
    // `asChild`: a wrapper would be one more item in the modal's layout.
    <Portal asChild container={container}>
      <VisuallyHidden role="status" aria-live={urgent ? "assertive" : "polite"}>
        {region === "empty" ? null : `${label} ${region.text}`}
      </VisuallyHidden>
    </Portal>
  );
}
