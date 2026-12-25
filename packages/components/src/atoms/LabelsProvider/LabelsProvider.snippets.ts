// The code shown under each story's "Show code" button on LabelsProvider's Docs page. Each snippet is the smallest real usage of what its
// story shows: only exports of the package, no demo scaffolding. `storySnippets.test.ts` checks that stays true. See
// `07-storybook-and-documentation-standards.md` §4.2.

export const labelsProviderSnippets = {
  wholeApp: `{/* One provider near the root: every component inside uses these words, so none needs a labels prop. */}
<LabelsProvider
  labels={{
    Pagination: { previousText: "Newer", previous: "Newer posts", nextText: "Older", next: "Older posts" },
    Input: { clear: "Remove the text" },
  }}
>
  <SearchInput aria-label="Search posts" defaultValue="tokens" onClear={() => {}} />
  <Pagination pageCount={5} defaultValue={2} showLabel />
</LabelsProvider>`,

  nested: `{/* The calendar's words reach the calendar inside a DatePicker. */}
<LabelsProvider
  labels={{
    DatePicker: { openPicker: "Open the calendar" },
    Calendar: { weekdaysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] },
  }}
>
  <DatePicker aria-label="Due date" defaultValue="2026-10-14" />
</LabelsProvider>`,

  ownWins: `{/* A component's own labels win, label by label: the second one still says Older. */}
<LabelsProvider labels={{ Pagination: { previousText: "Newer", previous: "Newer posts", nextText: "Older", next: "Older posts" } }}>
  <Pagination aria-label="Posts" pageCount={5} defaultValue={2} showLabel />
  <Pagination aria-label="Photos" pageCount={5} defaultValue={2} showLabel labels={{ previousText: "Back", previous: "Back to newer photos" }} />
</LabelsProvider>`,

  numbers: `{/* Every number a component writes goes through formatNumber, unless the component has its own. */}
<LabelsProvider formatNumber={(value) => String(value).padStart(2, "0")}>
  <Pagination pageCount={5} defaultValue={2} showLabel />
  <ProgressBar aria-label="Upload" value={8} showValueLabel />
</LabelsProvider>`,
} as const;

/** The Playground's snippet, built from its current controls. */
export function labelsProviderPlaygroundSnippet(args: { labels?: object }): string {
  const labels = args.labels ? ` labels={${JSON.stringify(args.labels, null, 2)}}` : "";
  return `<LabelsProvider${labels}>\n  <Pagination pageCount={5} defaultValue={2} showLabel />\n</LabelsProvider>`;
}
