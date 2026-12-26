export { ToggleGroup } from "./ToggleGroup";
// Each part by its own name too, for a Next.js server file, where `ToggleGroup.Item` can't be read (ADR-0292).
export { ToggleGroupItem } from "./ToggleGroup";
export type {
  ToggleGroupItemProps,
  ToggleGroupMultipleProps,
  ToggleGroupOrientation,
  ToggleGroupOrientationSetting,
  ToggleGroupProps,
  ToggleGroupSingleProps,
  ToggleGroupSize,
  ToggleGroupType,
  ToggleGroupVariant,
} from "./ToggleGroup.types";
