export { Select } from "./Select";
// Each part by its own name too, for a Next.js server file, where `Select.Option` can't be read (ADR-0292).
export { SelectOption } from "./Select";
export type {
  SelectAlign,
  SelectLabels,
  SelectOptionProps,
  SelectProps,
  SelectSide,
  SelectSize,
} from "./Select.types";
