export { EditorTabs } from "./EditorTabs";
// Each part by its own name too, for a Next.js server file, where `EditorTabs.Panel` can't be read (ADR-0292).
export { EditorTabsPanel } from "./EditorTabs";
export type {
  EditorTab,
  EditorTabsCloseSelects,
  EditorTabsCloseVia,
  EditorTabStatus,
  EditorTabsController,
  EditorTabsHotkeys,
  EditorTabsLabels,
  EditorTabsMenuContext,
  EditorTabsOverflow,
  EditorTabsPanelProps,
  EditorTabsProps,
  EditorTabsReorderVia,
} from "./EditorTabs.types";
