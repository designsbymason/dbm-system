export { Splitter } from "./Splitter";
// Each part by its own name too, for a Next.js server file, where `Splitter.Pane` can't be read (ADR-0292).
export { SplitterPane } from "./Splitter";
export type {
  SplitterLabels,
  SplitterOrientation,
  SplitterPaneProps,
  SplitterPaneState,
  SplitterProps,
  SplitterSize,
  SplitterVariant,
} from "./Splitter.types";
