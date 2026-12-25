import type { McpServer } from "@modelcontextprotocol/server";
import * as z from "zod/v4";
import type { DbmData } from "../data";
import { noteShape, pageShape, pagedResult, pagingInput, READ_ONLY, sourceNote } from "./shared";

const KINDS = ["component", "helper", "hook", "function", "constant", "type", "token"] as const;

interface Candidate {
  kind: (typeof KINDS)[number];
  name: string;
  summary: string;
  /** Other words for it, from the manifest. */
  keywords?: string[];
  /** For a type, the components and functions whose entries define it. */
  used_by?: string[];
}

/** A word and what it is without a plural ending, so "breadcrumbs" finds Breadcrumb. */
function forms(word: string): string[] {
  const singular = /ies$/.test(word) ? word.replace(/ies$/, "y") : /(?:s|x|z|ch|sh)es$/.test(word) ? word.replace(/es$/, "") : /[^su]s$/.test(word) ? word.replace(/s$/, "") : word;
  return singular.length > 2 && singular !== word ? [word, singular] : [word];
}

/**
 * How well a candidate matches the query: the points its words earn, and how many of the words it lacks. A name match counts far
 * more than a summary match, an exact or leading name match more still, and a keyword that is the whole query almost as much as the name.
 * `named` says it matched by its name or a keyword.
 */
function score(candidate: Candidate, words: string[], phrase: string): { points: number; missing: number; named: boolean } {
  const phrases = forms(phrase);
  const keywords = (candidate.keywords ?? []).map((keyword) => keyword.toLowerCase());
  const keywordWords = new Set(keywords.flatMap((keyword) => keyword.split(/[\s-]+/)));
  const name = candidate.name.toLowerCase();
  const summary = candidate.summary.toLowerCase();
  let points = 0;
  let missing = 0;
  let named = false;
  for (const word of words) {
    const any = forms(word);
    if (any.some((form) => name.includes(form))) {
      points += 20;
      named = true;
    } else if (any.some((form) => keywordWords.has(form))) {
      points += 15;
      named = true;
    } else if (any.some((form) => summary.includes(form))) points += 3;
    else missing += 1;
  }
  if (points > 0 && phrases.includes(name)) points += 100;
  else if (keywords.some((keyword) => phrases.includes(keyword))) points += 80;
  else if (points > 0 && phrases.some((form) => name.startsWith(form))) points += 40;
  return { points, missing, named };
}

/** Registers the tool that searches across everything the server knows. */
export function registerSearchTool(server: McpServer, data: DbmData): void {
  server.registerTool(
    "dbm_search",
    {
      title: "Search DBM System",
      description: `Search components, helpers, hooks, functions, constants, the types their props use and design tokens by name, by what they do and by other common names ("snackbar" finds Toast). Results that contain every word of the query come first, best match first. When nothing contains them all, the results that contain some of the words are returned, and "note" says so.

Use it when you know what you need but not the name. Then call dbm_get_component, dbm_get_utility or dbm_get_tokens with the name it returns. A type says in "used_by" which component to ask for it, with dbm_get_component and "type".

Examples:
  - "date range" -> finds DateRangePicker
  - "toast" -> finds Toast, useToast, createToaster
  - "focus ring" -> finds the focus tokens
  - "DataTableColumn" -> finds the type, used by DataTable`,
      inputSchema: z.strictObject({
        query: z.string().min(2).max(200).describe("Words to look for, such as 'date range' or 'toast'."),
        kinds: z.array(z.enum(KINDS)).optional().describe("Only these kinds of result. Leave out to search them all."),
        ...pagingInput,
      }),
      outputSchema: z.object({
        ...pageShape,
        note: noteShape,
        results: z.array(z.object({ kind: z.enum(KINDS), name: z.string(), summary: z.string(), used_by: z.array(z.string()).optional() })),
      }),
      annotations: READ_ONLY,
    },
    async ({ query, kinds, limit, offset }) => {
      const index = data.index();
      const utilities = data.utilities();
      const candidates: Candidate[] = [
        ...index.components.map((row) => ({ kind: "component" as const, name: row.name, summary: row.summary, keywords: row.keywords })),
        ...index.helpers.map((row) => ({ kind: "helper" as const, name: row.name, summary: row.summary })),
        ...index.utilities.map((row) => ({ kind: row.kind === "hook" ? ("hook" as const) : ("function" as const), name: row.name, summary: row.summary })),
        ...utilities.constants.map((row) => ({ kind: "constant" as const, name: row.name, summary: typeof row.summary === "string" ? row.summary : "" })),
        ...data.types().map((row) => ({ kind: "type" as const, name: row.name, summary: row.description, used_by: row.usedBy })),
        ...data.tokens().tokens.map((token) => ({ kind: "token" as const, name: token.name, summary: token.purpose ?? `${token.layer} ${token.group} ${token.type} token` })),
      ];
      const phrase = query.trim().toLowerCase();
      const words = phrase.split(/\s+/).filter(Boolean);
      const scored = candidates
        .filter((candidate) => !kinds || kinds.includes(candidate.kind))
        .map((candidate) => ({ candidate, ...score(candidate, words, phrase) }))
        .filter(({ points }) => points > 0);
      // A component, hook or function that matches by name or keyword comes before the types and tokens, which are far more numerous.
      const isDetail = ({ candidate }: (typeof scored)[number]) => candidate.kind === "token" || candidate.kind === "type";
      const first = (entry: (typeof scored)[number]) => (entry.named && !isDetail(entry)) || entry.candidate.name.toLowerCase() === phrase;
      const rank = (a: (typeof scored)[number], b: (typeof scored)[number]) => Number(first(b)) - Number(first(a)) || b.points - a.points || a.candidate.name.localeCompare(b.candidate.name);
      const exact = scored.filter(({ missing }) => missing === 0).sort(rank);
      const partial = exact.length === 0 && words.length > 1;
      const results = (partial ? scored.sort((a, b) => a.missing - b.missing || rank(a, b)) : exact).map(({ candidate: { kind, name, summary, used_by } }) => ({ kind, name, summary, ...(used_by ? { used_by } : {}) }));
      const note =
        results.length === 0
          ? "Nothing matches. Try another word, or read dbm_list_components with limit 200 for every component's name and what it is for."
          : partial
            ? "No result contains every word of the query, so these contain some of the words."
            : undefined;
      return pagedResult(results, offset, limit, (items, page) => ({
        ...page,
        ...sourceNote(data, note),
        results: items,
      }));
    },
  );
}
