import { useMemo } from "react";
import { LabelsContext } from "../../internal/useProvidedLabels";
import type { LabelsProviderProps } from "./LabelsProvider.types";

/**
 * Translates the words components write themselves, once for everything inside it: button names, announcements, summaries and the numbers in
 * them. A component's own `labels` and `formatNumber` still win, label by label, and what neither gives stays English. The parts a component is
 * made of follow too: the calendar in a `DatePicker`, the pagination in a `DataTable`.
 *
 * It bundles no translations and detects no language: the app gives it the words. It renders no element, so it takes no `ref`, `className`,
 * `style`, `id` or `data-testid`, and it does not set `lang` or `dir` (`DirectionProvider` and the page do that). A provider inside another
 * replaces it, so `<LabelsProvider>` with no `labels` is an English part of a translated page.
 *
 * @example
 * ```tsx
 * <LabelsProvider labels={{ Dialog: { close: "Fermer" }, Menu: { back: "Retour" } }}>
 *   <App />
 * </LabelsProvider>
 * ```
 */
export function LabelsProvider({ labels, formatNumber, children }: LabelsProviderProps) {
  const value = useMemo(() => ({ labels, formatNumber }), [labels, formatNumber]);
  return <LabelsContext.Provider value={value}>{children}</LabelsContext.Provider>;
}
