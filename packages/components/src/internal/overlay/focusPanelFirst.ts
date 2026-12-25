/**
 * Puts focus on an opening panel, a step before its first control or `initialFocus` takes it. VoiceOver in Safari says nothing at all when a
 * keyboard shortcut opens a dialog and focus lands straight in a text field; with the panel focused first it reads the dialog's name and the field
 * (ADR-0283). Called from `onOpenAutoFocus`, after the app's own handler and only when that has not taken focus over. Nothing waits, so no typed
 * letter is lost.
 */
export function focusPanelFirst(event: Event) {
  if (event.defaultPrevented) return;
  if (event.currentTarget instanceof HTMLElement) event.currentTarget.focus({ preventScroll: true });
}
