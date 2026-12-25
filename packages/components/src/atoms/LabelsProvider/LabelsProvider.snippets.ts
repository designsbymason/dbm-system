// The code shown under each story's "Show code" button on LabelsProvider's Docs page, built from the story's controls. Each snippet is the
// smallest real usage of what its story shows: only exports of the package, no demo scaffolding. `storySnippets.test.ts` checks that stays true,
// for every choice of every control. See `07-storybook-and-documentation-standards.md` §4.2.
import type { ComponentLabels } from "./LabelsProvider.types";

/** What the stories' `labels` control offers. */
export const labelsChoices: Record<string, ComponentLabels> = {
  "Newer and Older": { Pagination: { previousText: "Newer", previous: "Newer posts", nextText: "Older", next: "Older posts" } },
  "Back and Forward": { Pagination: { previousText: "Back", previous: "Back one page", nextText: "Forward", next: "Forward one page" } },
  // An empty object and not `undefined`, which a control cannot hold as a choice.
  "None (English)": {},
};

/** What the stories' `formatNumber` control offers, with the code of each. Plain digits are the default, so they have none. */
export const formatNumberChoices: Record<string, { format: (value: number) => string; code: string }> = {
  "Plain digits": { format: String, code: "" },
  "Two digits": { format: (value) => String(value).padStart(2, "0"), code: '(value) => String(value).padStart(2, "0")' },
};

const stories = {
  Playground: { comment: "", body: ["<Pagination pageCount={5} defaultValue={2} showLabel />"] },
  WholeApp: {
    comment: "One provider near the root: every component inside uses these words, so none needs a labels prop.",
    body: [
      '<Pagination aria-label="Posts" pageCount={5} defaultValue={2} showLabel />',
      '<Pagination aria-label="Photos" pageCount={8} defaultValue={4} showLabel />',
    ],
  },
  NestedParts: {
    comment: "The words of Pagination reach the pagination inside a DataTable. columns and data: your own.",
    body: ['<DataTable aria-label="Posts" columns={columns} data={data} defaultPageSize={2}>', "  <DataTable.Pagination showLabel />", "</DataTable>"],
  },
  OwnLabelsWin: {
    comment: "A component's own labels win, label by label: the second one says Earlier, and its other words are the provider's.",
    body: [
      '<Pagination aria-label="Posts" pageCount={5} defaultValue={2} showLabel />',
      '<Pagination aria-label="Photos" pageCount={5} defaultValue={2} showLabel labels={{ previousText: "Earlier", previous: "Earlier photos" }} />',
    ],
  },
  InsideAnother: {
    comment: "The nearest provider replaces the ones around it: one with no labels keeps its part in English.",
    body: [
      '<Pagination aria-label="Posts" pageCount={5} defaultValue={2} showLabel />',
      "<LabelsProvider>",
      '  <Pagination aria-label="English part" pageCount={5} defaultValue={2} showLabel />',
      "</LabelsProvider>",
    ],
  },
  Numbers: {
    comment: "Every number a component writes goes through formatNumber, unless the component has its own.",
    body: ["<Pagination pageCount={5} defaultValue={2} />", '<ProgressBar aria-label="Upload" value={8} showValueLabel />'],
  },
};

export type LabelsProviderStory = keyof typeof stories;
export const labelsProviderStories = Object.keys(stories) as LabelsProviderStory[];

/** A labels object as a reader would write it: names without quotes, a line for each component. */
const labelsCode = (labels: ComponentLabels): string => {
  const entries = Object.entries(labels).map(([name, words]) => {
    const pairs = Object.entries(words as Record<string, string>).map(([key, word]) => `${key}: ${JSON.stringify(word)}`);
    return `    ${name}: { ${pairs.join(", ")} },`;
  });
  return `{{\n${entries.join("\n")}\n  }}`;
};

/** A story's snippet, from its current controls. A control with a mapping hands over the name of the choice, not what it stands for. */
export function labelsProviderSnippet(story: LabelsProviderStory, args: { labels?: unknown; formatNumber?: unknown } = {}): string {
  const { comment, body } = stories[story];
  const labels = typeof args.labels === "string" ? labelsChoices[args.labels] : (args.labels as ComponentLabels | undefined);
  const number = Object.entries(formatNumberChoices).find(([name, choice]) => args.formatNumber === name || args.formatNumber === choice.format)?.[1].code;
  const props = [labels && Object.keys(labels).length > 0 ? `  labels=${labelsCode(labels)}` : "", number ? `  formatNumber={${number}}` : ""].filter(Boolean);
  const open = props.length > 0 ? `<LabelsProvider\n${props.join("\n")}\n>` : "<LabelsProvider>";
  return `${comment ? `{/* ${comment} */}\n` : ""}${open}\n${body.map((line) => `  ${line}`).join("\n")}\n</LabelsProvider>`;
}
