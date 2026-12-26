export { PageHeader } from "./PageHeader";
// Each part by its own name too, for a Next.js server file, where `PageHeader.Actions` can't be read (ADR-0292).
export { PageHeaderActions, PageHeaderBreadcrumbs, PageHeaderDescription, PageHeaderMeta, PageHeaderTitle } from "./PageHeader";
export type {
  PageHeaderActionsProps,
  PageHeaderBreadcrumbsProps,
  PageHeaderDescriptionProps,
  PageHeaderMetaProps,
  PageHeaderProps,
  PageHeaderSize,
  PageHeaderTitleProps,
} from "./PageHeader.types";
