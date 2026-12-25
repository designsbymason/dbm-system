import type { TableToolbarFilterLabels } from "./TableToolbar.types";

/** The English words of `TableToolbar.Filter`: the filter's own panel uses them, and so does its section in the sheet of `TableToolbar.Filters`. */
export const makeFilterLabels = (formatNumber: (value: number) => string): TableToolbarFilterLabels => ({
  clear: "Clear",
  activeCount: (count) => `${formatNumber(count)} active`,
  panel: (label) => `${label} filter`,
  named: (label, value) => `${label}: ${value}`,
  before: (label) => `${label}:`,
});
