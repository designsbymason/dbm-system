export { Accordion } from "./Accordion";
// Each part by its own name too, for a Next.js server file, where `Accordion.Content` can't be read (ADR-0292).
export { AccordionContent, AccordionItem, AccordionTrigger } from "./Accordion";
export type {
  AccordionContentProps,
  AccordionHeadingLevel,
  AccordionItemProps,
  AccordionMultipleProps,
  AccordionOrientation,
  AccordionProps,
  AccordionSingleProps,
  AccordionTriggerProps,
} from "./Accordion.types";
