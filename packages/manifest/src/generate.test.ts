import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { beforeAll, describe, expect, it } from "vitest";
import { generateManifest } from "./generate";
import type { GenerateResult } from "./generate";
import { renderAgentsList } from "./agents";
import { splitManifest } from "./split";
import { validateManifest, validateManifestFile } from "./validate";

// Runs against the real components package, so what is checked is what ships. One run takes a few seconds, more on a slow runner.
const packageRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "components");

describe("generateManifest on the components package", () => {
  let result: GenerateResult;
  beforeAll(() => {
    result = generateManifest({ packageRoot });
  }, 180_000);

  it("conforms to the schema", () => {
    expect(validateManifest(result.manifest)).toEqual([]);
  });

  it("describes the package and its version", () => {
    const { version } = JSON.parse(readFileSync(join(packageRoot, "package.json"), "utf8")) as { version: string };
    expect(result.manifest.package).toBe("@dbm-system/components");
    expect(result.manifest.version).toBe(version);
  });

  it("lists every component once, sorted by name", () => {
    const names = result.manifest.components.map((component) => component.name);
    expect(names.length).toBeGreaterThan(100);
    expect(new Set(names).size).toBe(names.length);
    expect(names).toEqual([...names].sort((a, b) => (a < b ? -1 : 1)));
  });

  it("reads Button's props, defaults and allowed values from its types and JSDoc", () => {
    const button = result.manifest.components.find((component) => component.name === "Button");
    expect(button).toMatchObject({ tier: "atom", category: "Inputs", importName: "Button", source: "src/atoms/Button/Button.tsx", asChild: true, as: false });
    expect(button?.extends).toEqual(['ComponentPropsWithoutRef<"button">']);
    expect(button?.summary).toMatch(/^The primary interactive action element\./);
    expect(button?.examples.length).toBeGreaterThan(0);
    const variant = button?.props.find((prop) => prop.name === "variant");
    expect(variant).toMatchObject({ type: "ButtonVariant", required: false, default: "'primary'", values: ["primary", "secondary", "tertiary", "ghost", "destructive"] });
    expect(variant?.description).not.toBe("");
  });

  it("lists the values inside Responsive, and says when values are numbers", () => {
    const prop = (component: string, name: string) => result.manifest.components.find((entry) => entry.name === component)?.props.find((entry) => entry.name === name);
    expect(prop("Stack", "justify")?.values).toEqual(["start", "center", "end", "between", "around", "evenly"]);
    expect(prop("Stack", "justify")?.valueType).toBeUndefined();
    expect(prop("Stack", "gap")).toMatchObject({ valueType: "number", values: expect.arrayContaining(["4", "32"]) });
    expect(prop("Heading", "level")).toMatchObject({ valueType: "number", values: ["1", "2", "3", "4", "5", "6"] });
    // `"1"` is a real string here: the marker of an ordered list.
    expect(prop("List", "type")).toMatchObject({ values: expect.arrayContaining(["1"]) });
    expect(prop("List", "type")?.valueType).toBeUndefined();
    // A responsive number or boolean has no list of values.
    expect(prop("Carousel", "slidesPerView")?.values).toBeUndefined();
  });

  it("defines the types the props name, and the ones those name", () => {
    const typesOf = (name: string) => result.manifest.components.find((entry) => entry.name === name)?.types ?? [];
    const type = (component: string, name: string) => typesOf(component).find((entry) => entry.name === name);
    const column = type("DataTable", "DataTableColumn");
    expect(column?.typeParameters).toHaveLength(1);
    expect(column?.properties?.find((field) => field.name === "headerLabel")).toMatchObject({ required: false, description: expect.stringMatching(/\S/) });
    expect(type("DataTable", "DataTableSortDirection")?.values).toEqual(["ascending", "descending"]);
    expect(type("DataTable", "DataTableSortItem")?.properties?.map((field) => field.name)).toEqual(["columnId", "direction"]);
    for (const [component, name] of [["Tree", "TreeNode"], ["Tour", "TourStep"], ["ImageViewer", "ImageViewerImage"], ["FileUpload", "FileUploadEntry"], ["FormField", "FormFieldControlProps"]] as const) expect(type(component, name)?.properties?.length, name).toBeGreaterThan(0);
    // The props of another component are pointed at, and so is a type another entry holds, which must hold it.
    expect(type("ConfirmDialog", "AlertDialogActionProps")).toMatchObject({ propsOf: "AlertDialog.Action" });
    expect(type("LabelsProvider", "DialogLabels")).toMatchObject({ definedIn: "Dialog" });
    expect(type("Dialog", "DialogLabels")?.properties?.length).toBeGreaterThan(0);
    // A prop that takes one prop of another type has that one, not the whole type.
    expect(type("Alert", 'ButtonProps["children"]')?.type).toBe("ReactNode");
    expect(result.manifest.utilities.find((entry) => entry.name === "useToast")?.types?.length).toBeGreaterThan(0);
  });

  it("writes a type under the name a reader can import, and what a type parameter must be", () => {
    const typeOf = (component: string, name: string) => result.manifest.components.find((entry) => entry.name === component)?.props.find((entry) => entry.name === name)?.type;
    // The source imports `Icon` as `PhosphorIcon`, a name no package exports.
    expect(typeOf("IconButton", "icon")).toBe("Icon");
    expect(typeOf("Alert", "icon")).toBe("Icon | false");
    expect(JSON.stringify(result.manifest)).not.toMatch(/"type":"[^"]*PhosphorIcon/);
    expect(typeOf("Stack", "as")).toBe("ElementType");
    expect(typeOf("DataTable", "data")).toBe("TRow[]");
    expect(typeOf("CodeBlock", "maxHeight")).toBe('CSSProperties["maxHeight"]');
    // `tabs: TTab[]`, where `TTab extends EditorTab`: what a tab is has to be there.
    const tab = result.manifest.components.find((entry) => entry.name === "EditorTabs")?.types?.find((entry) => entry.name === "EditorTab");
    expect(tab?.properties?.map((field) => field.name)).toContain("id");
  });

  it("describes every type in exactly one way", () => {
    for (const entry of [...result.manifest.components, ...result.manifest.helpers, ...result.manifest.utilities]) {
      for (const type of entry.types ?? []) {
        const ways = [type.propsOf, type.definedIn, type.properties, type.values, type.type].filter((way) => way !== undefined);
        expect(ways, `${entry.name}: ${type.name}`).toHaveLength(1);
        expect(type.description, `${entry.name}: ${type.name}`).not.toBe("");
      }
    }
  });

  it("carries the catalog's keywords to the entry and the index", () => {
    expect(result.manifest.components.find((entry) => entry.name === "Toast")?.keywords).toContain("snackbar");
    const index = splitManifest(result.manifest)["index.json"] as { components: { name: string; keywords?: string[] }[] };
    expect(index.components.find((entry) => entry.name === "Toast")?.keywords).toContain("snackbar");
  });

  it("keeps an example whole when its code has an @ in it", () => {
    expect(result.manifest.components.find((entry) => entry.name === "CodeBlock")?.examples[0]?.code).toContain("pnpm add @dbm-system/components");
  });

  it("says whether a ref reaches an element, and which", () => {
    const find = (name: string) => result.manifest.components.find((component) => component.name === name);
    expect(find("Button")).toMatchObject({ forwardsRef: true, refElement: "HTMLButtonElement" });
    expect(find("Input")).toMatchObject({ forwardsRef: true, refElement: "HTMLInputElement" });
    // Roots with no element of their own take no ref, and neither do providers.
    for (const name of ["Tooltip", "Dialog", "Menu"]) expect(find(name)?.forwardsRef, name).toBe(false);
    expect(result.manifest.helpers.find((helper) => helper.name === "TooltipProvider")?.forwardsRef).toBe(false);
    expect(result.manifest.components.filter((component) => component.forwardsRef).length).toBeGreaterThan(100);
    // A polymorphic component's ref type is a type parameter, which says nothing, so it is left out.
    expect(find("Box")).toMatchObject({ forwardsRef: true });
    expect(find("Box")?.refElement).toBeUndefined();
    const parts = result.manifest.components.flatMap((component) => component.parts);
    expect(parts.find((part) => part.name === "Menu.Item")?.forwardsRef).toBe(true);
    expect(parts.find((part) => part.name === "Menu.Sub")?.forwardsRef).toBe(false);
  });

  it("lists only the props this system declares, not the native ones, and not ref", () => {
    const button = result.manifest.components.find((component) => component.name === "Button");
    const names = button?.props.map((prop) => prop.name) ?? [];
    expect(names).toContain("variant");
    expect(names).not.toContain("onMouseEnter");
    expect(names).not.toContain("ref");
    // `ref` is forwarded by every component and documented by none, so it is in no entry (it was in 7 before it was filtered out).
    const withRef = result.manifest.components.filter((component) => component.props.some((prop) => prop.name === "ref")).map((component) => component.name);
    expect(withRef).toEqual([]);
  });

  it("gives every part a name of its own, says how to use it in a server file, and lists none as a component", () => {
    const compounds = result.manifest.components.filter((component) => component.parts.length > 0);
    expect(compounds.length).toBeGreaterThan(30);
    for (const component of compounds) {
      expect(component.serverFiles).toContain("Next.js server file");
      for (const part of component.parts) expect(part.importName).toBe(part.name.replace(".", ""));
    }
    const names = new Set(compounds.flatMap((component) => component.parts.map((part) => part.importName)));
    expect([...result.manifest.components, ...result.manifest.helpers].filter((component) => names.has(component.name))).toEqual([]);
    expect(result.manifest.components.find((component) => component.name === "Button")?.serverFiles).toBeUndefined();
  });

  it("finds a compound component's parts under their public names, including ones its file does not export", () => {
    const menu = result.manifest.components.find((component) => component.name === "Menu");
    expect(menu?.parts.map((part) => part.name)).toEqual(expect.arrayContaining(["Menu.Item", "Menu.Content", "Menu.Sub"]));
    const accordion = result.manifest.components.find((component) => component.name === "Accordion");
    const item = accordion?.parts.find((part) => part.name === "Accordion.Item");
    expect(item?.props.length).toBeGreaterThan(0);
  });

  it("reads a part whose props are a union by the main type, and leaves `| undefined` out of an optional prop's type", () => {
    const part = (component: string, name: string) => result.manifest.components.find((entry) => entry.name === component)?.parts.find((entry) => entry.name === name);
    const link = part("Breadcrumb", "Breadcrumb.Link");
    expect(link?.extends).toEqual(['Omit<LinkProps, "underline">']);
    expect(link?.props.find((prop) => prop.name === "href")?.required).toBe(false);
    expect(part("PageHeader", "PageHeader.Title")?.props.find((prop) => prop.name === "data-testid")?.type).toBe("string");
  });

  it("reads the tier and category from the catalog, an application shell's included", () => {
    const tiers = new Set(result.manifest.components.map((component) => component.tier));
    expect([...tiers].sort()).toEqual(["atom", "molecule", "organism", "template"]);
    expect(result.manifest.components.find((component) => component.name === "ConfirmDialog")?.tier).toBe("organism");
    expect(result.manifest.components.filter((component) => component.tier === "template").map((component) => [component.name, component.category])).toEqual([["AppShell", "Shells"], ["PageShell", "Shells"]]);
  });

  it("reads a compound component's summary and example from the root it is built from, and a shared part's from the part it points at", () => {
    const menu = result.manifest.components.find((component) => component.name === "Menu");
    expect(menu?.summary).not.toBe("");
    expect(menu?.examples.length).toBeGreaterThan(0);
    const shared = result.manifest.components.find((component) => component.name === "ContextMenu")?.parts.find((part) => part.name === "ContextMenu.Item");
    expect(shared?.summary).not.toBe("");
  });

  it("lists the hooks and functions with their parameters, sorted by name", () => {
    const { utilities } = result.manifest;
    const names = utilities.map((utility) => utility.name);
    expect(names).toEqual([...names].sort((a, b) => (a < b ? -1 : 1)));
    const dismiss = utilities.find((utility) => utility.name === "usePersistentDismiss");
    expect(dismiss).toMatchObject({ kind: "hook" });
    expect(dismiss?.params.length).toBeGreaterThan(0);
    expect(dismiss?.source).toBeUndefined();
    const toast = utilities.find((utility) => utility.name === "useToast");
    expect(toast).toMatchObject({ kind: "hook", source: "src/organisms/Toast/Toast.tsx" });
    expect(utilities.find((utility) => utility.name === "formatRelativeTime")?.kind).toBe("function");
    expect(utilities.every((utility) => utility.summary !== "")).toBe(true);
  });

  it("accounts for every value the package exports: a component, a function or a constant", () => {
    const { constants, utilities, components } = result.manifest;
    expect(constants.map((constant) => constant.name)).toEqual(expect.arrayContaining(["pythonLanguage", "yamlLanguage"]));
    expect(constants.every((constant) => constant.summary !== "" && constant.type !== "")).toBe(true);
    const all = [...components.map((entry) => entry.name), ...result.manifest.helpers.map((entry) => entry.name), ...utilities.map((entry) => entry.name), ...constants.map((entry) => entry.name)];
    expect(new Set(all).size).toBe(all.length);
    expect(all.length).toBeGreaterThan(150);
  });

  it("lists a component written in another's folder as a helper of it, not as a component", () => {
    const { components, helpers } = result.manifest;
    expect(helpers.map((helper) => helper.name)).toEqual(["HoverCardProvider", "ImageViewerButton", "TooltipProvider"]);
    expect(helpers.map((helper) => helper.helperOf)).toEqual(["HoverCard", "ImageViewer", "Tooltip"]);
    for (const helper of helpers) {
      expect(components.some((component) => component.name === helper.name), helper.name).toBe(false);
      expect(components.some((component) => component.name === helper.helperOf), helper.helperOf).toBe(true);
    }
    // Every component is written in a folder of its own name.
    for (const component of components) expect(component.source.split("/").at(-2), component.name).toBe(component.name);
  });

  it("finds nothing undocumented: no prop without a description, no component, part or function without a summary or example", () => {
    expect(result.diagnostics).toEqual([]);
  });

  it("splits into an index and one file per component that are small enough to read, and match the whole manifest", () => {
    const files = splitManifest(result.manifest);
    const index = files["index.json"];
    expect(validateManifestFile("index", index)).toEqual([]);
    expect(Object.keys(files)).toHaveLength(result.manifest.components.length + result.manifest.helpers.length + 2);
    // What an agent reads first, and the most it reads for one component, in characters (about four to a token).
    expect(JSON.stringify(index).length).toBeLessThan(45_000);
    for (const component of result.manifest.components) {
      const file = files[`components/${component.name}.json`];
      expect(file).toBe(component);
      expect(validateManifestFile("component", file)).toEqual([]);
      expect(JSON.stringify(file).length).toBeLessThan(70_000);
    }
    for (const helper of result.manifest.helpers) {
      expect(files[`helpers/${helper.name}.json`]).toBe(helper);
      expect(validateManifestFile("helper", files[`helpers/${helper.name}.json`])).toEqual([]);
    }
    expect(validateManifestFile("utilitiesFile", files["utilities.json"])).toEqual([]);
    const rows = (index as { components: { name: string; summary: string }[] }).components;
    expect(rows.map((row) => row.name)).toEqual(result.manifest.components.map((component) => component.name));
    expect(rows.every((row) => row.summary !== "")).toBe(true);
  });

  it("lists every component once and every function in the AGENTS.md list", () => {
    const list = renderAgentsList(result.manifest);
    for (const component of result.manifest.components) expect(list.match(new RegExp(`(?:^|[ ,])${component.name}(?=,|$)`, "gm"))).toHaveLength(1);
    for (const utility of result.manifest.utilities) expect(list).toContain(utility.name);
    expect(list.length).toBeLessThan(6_000);
  });

  it("is deterministic: a second run gives the same text", () => {
    const again = generateManifest({ packageRoot });
    expect(JSON.stringify(again.manifest)).toBe(JSON.stringify(result.manifest));
  }, 180_000);
});
