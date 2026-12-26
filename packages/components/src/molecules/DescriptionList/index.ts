export { DescriptionList } from "./DescriptionList";
// Each part by its own name too, for a Next.js server file, where `DescriptionList.Details` can't be read (ADR-0292).
export { DescriptionListDetails, DescriptionListItem, DescriptionListTerm } from "./DescriptionList";
export type {
  DescriptionListDetailsProps,
  DescriptionListItemProps,
  DescriptionListOrientation,
  DescriptionListProps,
  DescriptionListSize,
  DescriptionListTermProps,
  DescriptionListVariant,
} from "./DescriptionList.types";
