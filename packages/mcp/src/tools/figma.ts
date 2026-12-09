import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import type { DbmData } from "../data";
import { errorResult, jsonResult, READ_ONLY, sourceNote } from "./shared";

/** Registers the tool that reads the map between the Figma library and the code. */
export function registerFigmaTool(server: McpServer, data: DbmData): void {
  server.registerTool(
    "dbm_get_figma_map",
    {
      title: "Get the DBM System Figma map",
      description: `Read how the DBM System Figma component library maps to the code, to build from a design made with the library or to design with it. With no name it lists every component drawn in Figma: its Figma set, page, variant count and status. With a name it returns that component's entry: for each Figma property, its default and which code prop and value each Figma value is, what is drawn at one value and so is not a property, what is not drawn and the recipe for it, the code props Figma does not model, and where Figma differs from the code.

A component that is not listed is not drawn in Figma: treat it as "not drawn", not "not mapped", and build it from the code's own props (dbm_get_component). The map holds names only, never a Figma file address.

Examples:
  - "Which components are drawn in Figma?" -> no arguments
  - "A design has a Button with variant=Outlined and tone=Danger: which props is that?" -> name="Button"`,
      inputSchema: z.strictObject({
        name: z.string().min(1).max(100).optional().describe("A component's name, such as 'Button'. Case does not matter. Leave it out to list every drawn component."),
      }),
      annotations: READ_ONLY,
    },
    async ({ name }) => {
      const { components } = data.info();
      const source = { package: components.name, version: components.version, origin: components.origin };
      let map;
      try {
        map = data.figmaMap();
      } catch (error) {
        return errorResult(`${(error as Error).message}`.replace(/has no figma-map\.json\./, "has no figma-map.json, so it is older than the release that ships the Figma map."));
      }
      if (!name) {
        const drawn = Object.entries(map.components).map(([component, entry]) => ({
          name: component,
          tier: entry.tier,
          category: entry.category,
          figma_set: entry.figma.set,
          figma_page: entry.figma.page,
          variants: entry.variants,
          status: entry.status.state,
        }));
        return jsonResult({ source, ...sourceNote(data), map_version: map.version, total: drawn.length, components: drawn });
      }
      const wanted = name.toLowerCase();
      const found = Object.entries(map.components).find(([component]) => component.toLowerCase() === wanted);
      if (!found) {
        const close = data.suggest(name, Object.keys(map.components));
        return errorResult(`No component named '${name}' is drawn in the Figma library.${close.length ? ` Did you mean ${close.map((n) => `'${n}'`).join(", ")}?` : ""} Call dbm_get_figma_map with no name to list the drawn components; one that is not listed is not drawn.`);
      }
      return jsonResult({ source, ...sourceNote(data), map_version: map.version, component: found[0], entry: found[1] });
    },
  );
}
