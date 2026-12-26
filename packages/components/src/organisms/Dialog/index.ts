export { Dialog } from "./Dialog";
// Each part by its own name too, for a Next.js server file, where `Dialog.Body` can't be read (ADR-0292).
export { DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "./Dialog";
export type {
  DialogBodyProps,
  DialogCloseProps,
  DialogContentProps,
  DialogDescriptionProps,
  DialogFooterAlign,
  DialogFooterProps,
  DialogHeaderProps,
  DialogLabels,
  DialogOpenChangeDetails,
  DialogOpenChangeReason,
  DialogPlacement,
  DialogProps,
  DialogSize,
  DialogTitleProps,
  DialogTriggerProps,
} from "./Dialog.types";
