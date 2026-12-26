export { EmptyState } from "./EmptyState";
// Each part by its own name too, for a Next.js server file, where `EmptyState.Actions` can't be read (ADR-0292).
export { EmptyStateActions, EmptyStateDescription, EmptyStateIcon, EmptyStateMedia, EmptyStateTitle } from "./EmptyState";
export type {
  EmptyStateActionsProps,
  EmptyStateAlign,
  EmptyStateDescriptionProps,
  EmptyStateIconProps,
  EmptyStateMediaProps,
  EmptyStateProps,
  EmptyStateSize,
  EmptyStateTitleProps,
  EmptyStateTone,
  EmptyStateVariant,
} from "./EmptyState.types";
