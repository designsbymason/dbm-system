export { AlertDialog } from "./AlertDialog";
// Each part by its own name too, for a Next.js server file, where `AlertDialog.Action` can't be read (ADR-0292).
export { AlertDialogAction, AlertDialogBody, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "./AlertDialog";
export type {
  AlertDialogActionProps,
  AlertDialogBodyProps,
  AlertDialogCancelProps,
  AlertDialogContentProps,
  AlertDialogDescriptionProps,
  AlertDialogFooterProps,
  AlertDialogHeaderProps,
  AlertDialogOpenChangeDetails,
  AlertDialogOpenChangeReason,
  AlertDialogProps,
  AlertDialogTitleProps,
  AlertDialogTone,
  AlertDialogTriggerProps,
} from "./AlertDialog.types";
