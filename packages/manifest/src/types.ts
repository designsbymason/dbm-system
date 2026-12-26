/**
 * The shape of `manifest.json` (schema version 1, ADR-0205). `schema/manifest.schema.json` describes the same shape for
 * anything that reads the file without this package; change the two together.
 */

/** A component's tier, from the components package's catalog (`src/componentCatalog.json`). A template-level component (an application shell) is the `template` tier. */
export type ManifestTier = "atom" | "molecule" | "organism" | "template";

/** One example of a component in use. */
export interface ManifestExample {
  /** A short name for the example, when the JSDoc gives one. */
  title?: string;
  /** TSX source. */
  code: string;
}

/** What a prop's `values` are when they are not strings. */
export type ManifestValueType = "number" | "mixed";

/** One prop a component declares or overrides. */
export interface ManifestProp {
  /** The prop's name. */
  name: string;
  /** The type as written (`ButtonVariant`). */
  type: string;
  /** Whether the prop must be passed. */
  required: boolean;
  /** The `@default` from the JSDoc, as written. */
  default?: string;
  /** What the prop does. */
  description: string;
  /** The allowed values when the type is a union of literals, or `Responsive<…>` of one. Always written as text; `valueType` says when they are not strings. */
  values?: string[];
  /** Present when the `values` are not all strings: `"number"` when each is a number (`level={2}`, not `level="2"`), `"mixed"` when some are. */
  valueType?: ManifestValueType;
  /** Present when the prop is deprecated: what to use instead. */
  deprecated?: string;
}

/**
 * One type of this system that a component's props name (`DataTableColumn`), so a prop can be used from the manifest alone. It is
 * described by one of `propsOf`, `definedIn`, `properties`, `values` or `type`.
 */
export interface ManifestType {
  /** The name as the props write it: `DataTableColumn`, or `PaginationProps["labels"]` for one prop of another type. */
  name: string;
  /** What it is, from its JSDoc. */
  description: string;
  /** Its type parameters, as written (`TRow`). */
  typeParameters?: string[];
  /** Present when it is the props of a component or part the manifest describes (`AlertDialog.Action`); look there. */
  propsOf?: string;
  /** Present when another component's entry holds the definition, in its `types` (`Dialog`). */
  definedIn?: string;
  /** The fields of an object type, sorted by name. */
  properties?: ManifestProp[];
  /** The library types an object type also takes its fields from, by name. */
  extends?: string[];
  /** The allowed values when it is a union of literals. */
  values?: string[];
  /** As on a prop. */
  valueType?: ManifestValueType;
  /** The type as written, for any other type (a function, a union of objects). */
  type?: string;
}

/** One part of a compound component (`Menu.Item`). */
export interface ManifestPart {
  /** The public name (`Menu.Item`). */
  name: string;
  /** The part's own name (`MenuItem`), imported from the same place: the same component, and the only way to use it in a Next.js server file. */
  importName: string;
  /** The first paragraph of the part's JSDoc. */
  summary: string;
  /** Whether a `ref` passed to it reaches an element: it is made with `forwardRef`. */
  forwardsRef?: boolean;
  /** The element type a ref gives (`HTMLDivElement`), when it forwards one. */
  refElement?: string;
  /** The native or library prop types it inherits, by name. */
  extends: string[];
  /** The props it declares or overrides, sorted by name. */
  props: ManifestProp[];
}

/** One public component. */
export interface ManifestComponent {
  /** The component's name, as imported (`Button`). */
  name: string;
  /** From the components package's catalog. */
  tier: ManifestTier;
  /** From the same place (`Inputs`). */
  category: string;
  /** The first paragraph of the component's JSDoc. */
  summary: string;
  /** The rest of the JSDoc, when there is more than the summary. */
  description?: string;
  /** Whether a `ref` passed to it reaches an element (the root one): it is made with `forwardRef`. A component with no single root takes none. */
  forwardsRef?: boolean;
  /** The element type a ref gives (`HTMLButtonElement`), when it forwards one. */
  refElement?: string;
  /** What to import from `@dbm-system/components`. */
  importName: string;
  /**
   * The component file's path in the repository, relative to `packages/components`. The published package ships only `dist`, so
   * the path does not exist in an installed copy: it is for linking to the source, not for opening.
   */
  source: string;
  /** Whether it merges its props onto a single child element. */
  asChild: boolean;
  /** Whether it renders as another element through an `as` prop. */
  as: boolean;
  /** The native or library prop types it inherits, by name; not listed in `props`. */
  extends: string[];
  /** The props it declares or overrides, sorted by name. */
  props: ManifestProp[];
  /** The parts of a compound component, sorted by name. */
  parts: ManifestPart[];
  /** How to use the parts in a Next.js server file. Left out for a component with no parts. */
  serverFiles?: string;
  /** Every type of this system that the props, the parts' props and these types themselves name, sorted by name. Left out when there are none. */
  types?: ManifestType[];
  /** Other words people use for it (`snackbar` for `Toast`), from the components package's catalog, for a search. Left out when there are none. */
  keywords?: string[];
  /** Examples from the JSDoc. */
  examples: ManifestExample[];
}

/**
 * One exported component that supports another and has no page of its own (`TooltipProvider` supports `Tooltip`). It is written in
 * its component's folder, takes that folder's tier and category, and is described in full like a component; it is listed apart so
 * that "components" means what has a page of its own.
 */
export interface ManifestHelper extends ManifestComponent {
  /** The component whose folder it is written in and which it supports (`Tooltip`). */
  helperOf: string;
}

/** One parameter of a hook or function. */
export interface ManifestParameter {
  /** The parameter's name. */
  name: string;
  /** The type as written. */
  type: string;
  /** Whether the parameter must be passed. */
  required: boolean;
  /** The `@param` text from the JSDoc. */
  description: string;
}

/** One exported hook or function (`useToast`, `formatRelativeTime`). */
export interface ManifestUtility {
  /** The name, as imported. */
  name: string;
  /** `hook` for a `use…` function, otherwise `function`. */
  kind: "hook" | "function";
  /** The first paragraph of the JSDoc. */
  summary: string;
  /** The rest of the JSDoc, when there is more than the summary. */
  description?: string;
  /** The call signature as TypeScript writes it. */
  signature: string;
  /** The first overload's parameters, in order. */
  params: ManifestParameter[];
  /** The type it returns. */
  returns: string;
  /** Every type of this system that the parameters and the return type name, sorted by name. Left out when there are none. */
  types?: ManifestType[];
  /** The file it is written in, as a path in the repository (see `ManifestComponent.source`); left out when it comes from another package. */
  source?: string;
  /** Examples from the JSDoc. */
  examples: ManifestExample[];
}

/** One exported value that is neither a component nor a function (`pythonLanguage`). */
export interface ManifestConstant {
  /** The name, as imported. */
  name: string;
  /** The type as written, shortened when it is long. */
  type: string;
  /** The first paragraph of the JSDoc. */
  summary: string;
  /** The file it is written in, as a path in the repository (see `ManifestComponent.source`); left out when it comes from another package. */
  source?: string;
}

/** The whole manifest for one release of `@dbm-system/components`. */
export interface Manifest {
  /** Raised only by a change that removes or renames a field, or changes what one means. */
  schemaVersion: 1;
  /** The package this describes. */
  package: "@dbm-system/components";
  /** The version of `@dbm-system/components` this describes. */
  version: string;
  /** Every public component that has a page of its own, sorted by name. */
  components: ManifestComponent[];
  /** Every exported component that supports another and has no page of its own, sorted by name. */
  helpers: ManifestHelper[];
  /** Every exported hook and function, sorted by name. */
  utilities: ManifestUtility[];
  /** Every other exported value, sorted by name. */
  constants: ManifestConstant[];
}

/** One component's row in `manifest/index.json`. */
export interface ManifestIndexComponent {
  /** The component's name, as imported. */
  name: string;
  /** From the components package's catalog. */
  tier: ManifestTier;
  /** From the same place. */
  category: string;
  /** The first sentence of the component's summary. */
  summary: string;
  /** Other words people use for it, for a search. Left out when there are none. */
  keywords?: string[];
  /** Where the whole entry is, relative to the `manifest` folder (`components/Button.json`). */
  file: string;
}

/** One helper's row in `manifest/index.json`. */
export interface ManifestIndexHelper {
  /** The helper's name, as imported. */
  name: string;
  /** The component it supports. */
  helperOf: string;
  /** The first sentence of its summary. */
  summary: string;
  /** Where the whole entry is, relative to the `manifest` folder (`helpers/TooltipProvider.json`). */
  file: string;
}

/** One hook's or function's row in `manifest/index.json`; the whole entry is in `utilities.json`. */
export interface ManifestIndexUtility {
  /** The name, as imported. */
  name: string;
  /** `hook` for a `use…` function, otherwise `function`. */
  kind: "hook" | "function";
  /** The first sentence of the summary. */
  summary: string;
}

/** `manifest/index.json`: what there is, in a few thousand tokens, and where to read each in full. */
export interface ManifestIndex {
  /** The same schema version as `manifest.json`. */
  schemaVersion: 1;
  /** The package this describes. */
  package: "@dbm-system/components";
  /** The version of `@dbm-system/components` this describes. */
  version: string;
  /** Every public component, sorted by name. */
  components: ManifestIndexComponent[];
  /** Every helper, sorted by name. */
  helpers: ManifestIndexHelper[];
  /** Every exported hook and function, sorted by name; each is in full in `utilities.json`. */
  utilities: ManifestIndexUtility[];
  /** Where the hooks, functions and constants are in full, relative to the `manifest` folder. */
  utilitiesFile: "utilities.json";
}

/** `manifest/utilities.json`: every hook, function and constant in full. */
export interface ManifestUtilitiesFile {
  /** The same schema version as `manifest.json`. */
  schemaVersion: 1;
  /** The package this describes. */
  package: "@dbm-system/components";
  /** The version of `@dbm-system/components` this describes. */
  version: string;
  /** Every exported hook and function, sorted by name. */
  utilities: ManifestUtility[];
  /** Every other exported value, sorted by name. */
  constants: ManifestConstant[];
}
