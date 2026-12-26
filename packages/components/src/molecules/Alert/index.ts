export { Alert } from "./Alert";
// Each part by its own name too, for a Next.js server file, where `Alert.Action` can't be read (ADR-0292).
export { AlertAction, AlertActions, AlertDescription, AlertTitle } from "./Alert";
export type {
  AlertActionProps,
  AlertActionsPlacement,
  AlertAlign,
  AlertActionsProps,
  AlertActionVariant,
  AlertDescriptionProps,
  AlertLabels,
  AlertProps,
  AlertRole,
  AlertSize,
  AlertTitleProps,
  AlertTone,
  AlertVariant,
} from "./Alert.types";
