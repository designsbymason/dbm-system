export { Stat } from "./Stat";
// Each part by its own name too, for a Next.js server file, where `Stat.Description` can't be read (ADR-0292).
export { StatDescription, StatIcon, StatLabel, StatTrend, StatValue } from "./Stat";
export type {
  StatDescriptionProps,
  StatIconProps,
  StatLabelProps,
  StatOrientation,
  StatProps,
  StatSize,
  StatTone,
  StatTrendGoodDirection,
  StatTrendLabels,
  StatTrendProps,
  StatValueProps,
  StatVariant,
} from "./Stat.types";
