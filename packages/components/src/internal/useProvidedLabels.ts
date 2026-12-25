import { mergeDefined } from "@dbm-system/utils";
import { createContext, useContext, useMemo } from "react";
import type { ComponentLabels } from "../atoms/LabelsProvider/LabelsProvider.types";

/** What a `LabelsProvider` carries. Held here so a component reads it without importing the provider. */
export interface ProvidedLabels {
  labels?: ComponentLabels;
  formatNumber?: (value: number) => string;
}

export const LabelsContext = createContext<ProvidedLabels>({});

/**
 * A component's own `labels` over the nearest `LabelsProvider`'s for that component, to lay over its English defaults. Every component with a
 * `labels` prop reads it through this (`labelsProvider.coverage.test.ts`). The result keeps its identity while neither side changes.
 */
export function useProvidedLabels<Name extends keyof ComponentLabels>(name: Name, own: ComponentLabels[Name]): ComponentLabels[Name] {
  const provided = useContext(LabelsContext).labels?.[name];
  return useMemo(() => (provided && own ? mergeDefined<object>(provided, own) : (own ?? provided)), [provided, own]);
}

/** How a component writes its numbers: its own `formatNumber`, else the nearest `LabelsProvider`'s, else plain digits. */
export function useFormatNumber(own: ((value: number) => string) | undefined): (value: number) => string {
  const { formatNumber } = useContext(LabelsContext);
  return own ?? formatNumber ?? String;
}

/** The same, for a component that does something more when it was given a formatter at all: `undefined` when nobody gave one. */
export function useProvidedFormatNumber(own: ((value: number) => string) | undefined): ((value: number) => string) | undefined {
  const { formatNumber } = useContext(LabelsContext);
  return own ?? formatNumber;
}
