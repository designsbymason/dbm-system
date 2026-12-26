export { Tabs } from "./Tabs";
// Each part by its own name too, for a Next.js server file, where `Tabs.Content` can't be read (ADR-0292).
export { TabsContent, TabsItem, TabsList, TabsTrigger } from "./Tabs";
export type {
  TabsActivationMode,
  TabsAlign,
  TabsContentProps,
  TabsItemProps,
  TabsListLabels,
  TabsListProps,
  TabsOrientation,
  TabsProps,
  TabsSize,
  TabsTriggerProps,
  TabsVariant,
} from "./Tabs.types";
