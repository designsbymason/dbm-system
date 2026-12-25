import type { Meta, StoryContext, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Pagination } from "../../molecules/Pagination";
import { DataTable } from "../../organisms/DataTable";
import type { DataTableColumn } from "../../organisms/DataTable";
import { DatePicker } from "../../organisms/DatePicker";
import { ProgressBar } from "../ProgressBar";
import { Stack } from "../Stack";
import { LabelsProvider } from "./LabelsProvider";
import { formatNumberChoices, labelsChoices, labelsProviderSnippet } from "./LabelsProvider.snippets";
import type { LabelsProviderStory } from "./LabelsProvider.snippets";
import type { LabelsProviderProps } from "./LabelsProvider.types";

const meta: Meta<typeof LabelsProvider> = {
  title: "Components/LabelsProvider",
  id: "atoms-utility-labelsprovider",
  component: LabelsProvider,
  parameters: { layout: "padded" },
  argTypes: {
    labels: {
      control: false,
      description:
        "The words components write themselves, by component. A component inside uses its entry for every label its own `labels` prop leaves out, and stays English for what neither gives.",
    },
    formatNumber: {
      control: false,
      description:
        "How every component inside writes the numbers it shows, unless it has its own `formatNumber`. Left out, numbers are plain digits (`String`). Turn grouping off, or a year is written 2,026.",
    },
    children: { control: false, description: "What the words apply to. The provider draws no element of its own." },
  },
};

export default meta;

type Story = StoryObj<typeof LabelsProvider>;

// The choices are the demo's, not values the props take, so they are on the stories and stay off the Properties table.
const labelsControl = { control: "select", options: Object.keys(labelsChoices), mapping: labelsChoices } as const;
const formatNumberControl = {
  control: "select",
  options: Object.keys(formatNumberChoices),
  mapping: Object.fromEntries(Object.entries(formatNumberChoices).map(([name, { format }]) => [name, format])),
} as const;

/** A story's starting choices, by name: Storybook hands `render` what each one stands for. */
const choose = (choices: { labels?: string; formatNumber?: string }) => choices as unknown as Partial<LabelsProviderProps>;

const showCode = (story: LabelsProviderStory) => ({
  docs: { source: { type: "dynamic" as const, transform: (_code: string, context: StoryContext) => labelsProviderSnippet(story, context.args) } },
});

/** Change the words or the numbers and the pagination below follows: it was given no `labels` of its own. */
export const Playground: Story = {
  args: choose({ labels: "Newer and Older", formatNumber: "Plain digits" }),
  argTypes: { labels: labelsControl, formatNumber: formatNumberControl },
  parameters: showCode("Playground"),
  render: ({ labels, formatNumber }) => (
    <LabelsProvider labels={labels} formatNumber={formatNumber}>
      <Pagination pageCount={5} defaultValue={2} showLabel />
    </LabelsProvider>
  ),
};

/** One provider near the root sets the words for every component inside. */
export const WholeApp: Story = {
  name: "One provider for the whole app",
  args: choose({ labels: "Newer and Older", formatNumber: "Plain digits" }),
  argTypes: { labels: labelsControl, formatNumber: formatNumberControl },
  parameters: showCode("WholeApp"),
  render: ({ labels, formatNumber }) => (
    <LabelsProvider labels={labels} formatNumber={formatNumber}>
      <Stack gap={4}>
        <Pagination aria-label="Posts" pageCount={5} defaultValue={2} showLabel />
        <Pagination aria-label="Photos" pageCount={8} defaultValue={4} showLabel />
      </Stack>
    </LabelsProvider>
  ),
};

interface Post {
  id: string;
  title: string;
  author: string;
}

const posts: Post[] = [
  { id: "1", title: "Release notes", author: "Ada" },
  { id: "2", title: "Naming tokens", author: "Grace" },
  { id: "3", title: "Focus order", author: "Alan" },
  { id: "4", title: "Contrast", author: "Katherine" },
  { id: "5", title: "Motion", author: "Edsger" },
];

const postColumns: DataTableColumn<Post>[] = [
  { id: "title", header: "Title", accessor: (row) => row.title, rowHeader: true },
  { id: "author", header: "Author", accessor: (row) => row.author },
];

/** The parts a component is made of follow too: the pagination in a `DataTable`. */
export const NestedParts: Story = {
  name: "The parts inside a component",
  args: choose({ labels: "Newer and Older", formatNumber: "Plain digits" }),
  argTypes: { labels: labelsControl, formatNumber: formatNumberControl },
  parameters: showCode("NestedParts"),
  render: ({ labels, formatNumber }) => (
    <LabelsProvider labels={labels} formatNumber={formatNumber}>
      <DataTable aria-label="Posts" columns={postColumns} data={posts} getRowId={(row) => row.id} defaultPageSize={2}>
        <DataTable.Pagination showLabel />
      </DataTable>
    </LabelsProvider>
  ),
};

/** A component's own `labels` win, label by label. */
export const OwnLabelsWin: Story = {
  name: "A component's own labels win",
  args: choose({ labels: "Newer and Older", formatNumber: "Plain digits" }),
  argTypes: { labels: labelsControl, formatNumber: formatNumberControl },
  parameters: showCode("OwnLabelsWin"),
  render: ({ labels, formatNumber }) => (
    <LabelsProvider labels={labels} formatNumber={formatNumber}>
      <Stack gap={4}>
        <Pagination aria-label="Posts" pageCount={5} defaultValue={2} showLabel />
        <Pagination aria-label="Photos" pageCount={5} defaultValue={2} showLabel labels={{ previousText: "Earlier", previous: "Earlier photos" }} />
      </Stack>
    </LabelsProvider>
  ),
};

/** The nearest provider replaces the ones around it: with no `labels`, its part of the page is in English. */
export const InsideAnother: Story = {
  name: "A provider inside another",
  args: choose({ labels: "Newer and Older", formatNumber: "Plain digits" }),
  argTypes: { labels: labelsControl, formatNumber: formatNumberControl },
  parameters: showCode("InsideAnother"),
  render: ({ labels, formatNumber }) => (
    <LabelsProvider labels={labels} formatNumber={formatNumber}>
      <Stack gap={4}>
        <Pagination aria-label="Posts" pageCount={5} defaultValue={2} showLabel />
        <LabelsProvider>
          <Pagination aria-label="English part" pageCount={5} defaultValue={2} showLabel />
        </LabelsProvider>
      </Stack>
    </LabelsProvider>
  ),
};

/** Every number a component writes goes through `formatNumber`. */
export const Numbers: Story = {
  args: choose({ formatNumber: "Two digits" }),
  argTypes: { formatNumber: formatNumberControl },
  parameters: showCode("Numbers"),
  render: ({ formatNumber }) => (
    <LabelsProvider formatNumber={formatNumber}>
      <Stack gap={4}>
        <Pagination pageCount={5} defaultValue={2} />
        <ProgressBar aria-label="Upload" value={8} showValueLabel />
      </Stack>
    </LabelsProvider>
  ),
};

export const CalendarInteraction: Story = {
  name: "The calendar in a date field's panel follows — interaction test",
  tags: ["!dev"],
  render: () => (
    <LabelsProvider
      labels={{ DatePicker: { openPicker: "Open the calendar" }, Calendar: { weekdaysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] } }}
    >
      <DatePicker aria-label="Due date" defaultValue="2026-10-14" today="2026-10-14" />
    </LabelsProvider>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: /Open the calendar/ }));
    const calendar = await within(canvasElement.ownerDocument.body).findByRole("dialog");
    // The panel fades in, so its words are waited for.
    await waitFor(() => expect(within(calendar).getAllByText("Wed")[0]).toBeVisible());
    await expect(within(calendar).queryByText("We")).toBeNull();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(within(canvasElement.ownerDocument.body).queryByRole("dialog")).toBeNull());
  },
};
