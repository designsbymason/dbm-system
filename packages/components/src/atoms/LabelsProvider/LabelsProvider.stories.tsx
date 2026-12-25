import type { Meta, StoryContext, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Pagination } from "../../molecules/Pagination";
import { SearchInput } from "../../molecules/SearchInput";
import { DatePicker } from "../../organisms/DatePicker";
import { ProgressBar } from "../ProgressBar";
import { Stack } from "../Stack";
import { LabelsProvider } from "./LabelsProvider";
import { labelsProviderPlaygroundSnippet, labelsProviderSnippets } from "./LabelsProvider.snippets";
import type { ComponentLabels } from "./LabelsProvider.types";

const newerOlder: ComponentLabels = {
  Pagination: { previousText: "Newer", previous: "Newer posts", nextText: "Older", next: "Older posts" },
  Input: { clear: "Remove the text" },
};

const calendarWords: ComponentLabels = {
  DatePicker: { openPicker: "Open the calendar" },
  Calendar: { weekdaysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] },
};

const twoDigits = (value: number) => String(value).padStart(2, "0");

const meta: Meta<typeof LabelsProvider> = {
  title: "Components/LabelsProvider",
  id: "atoms-utility-labelsprovider",
  component: LabelsProvider,
  parameters: { layout: "padded" },
  argTypes: {
    labels: {
      control: false,
      description:
        "The words components write themselves, by component. A component inside uses its entry for every label its own `labels` prop leaves out.",
    },
    formatNumber: { control: false, description: "How every component inside writes the numbers it shows, unless it has its own `formatNumber`." },
    children: { control: false, description: "What the words apply to. The provider draws no element of its own." },
  },
};

export default meta;

type Story = StoryObj<typeof LabelsProvider>;

/** Change the words and the pagination below follows: it was given no `labels` of its own. */
export const Playground: Story = {
  args: { labels: "Newer and Older" as unknown as ComponentLabels },
  // The choices are the demo's, not the prop's values, so they stay off the Properties table.
  argTypes: {
    labels: {
      control: "select",
      options: ["Newer and Older", "Back and Forward", "None (English)"],
      mapping: {
        "Newer and Older": { Pagination: { previousText: "Newer", previous: "Newer posts", nextText: "Older", next: "Older posts" } },
        "Back and Forward": { Pagination: { previousText: "Back", previous: "Back one page", nextText: "Forward", next: "Forward one page" } },
        "None (English)": undefined,
      },
    },
  },
  parameters: {
    docs: { source: { transform: (_code: string, context: StoryContext) => labelsProviderPlaygroundSnippet(context.args as { labels?: object }) } },
  },
  render: ({ labels }) => (
    <LabelsProvider labels={labels}>
      <Pagination pageCount={5} defaultValue={2} showLabel />
    </LabelsProvider>
  ),
};

/** One provider near the root sets the words for every component inside. */
export const WholeApp: Story = {
  parameters: { docs: { source: { code: labelsProviderSnippets.wholeApp } }, controls: { disable: true } },
  render: () => (
    <LabelsProvider labels={newerOlder}>
      <Stack gap={4}>
        <SearchInput aria-label="Search posts" defaultValue="tokens" onClear={() => undefined} />
        <Pagination pageCount={5} defaultValue={2} showLabel />
      </Stack>
    </LabelsProvider>
  ),
};

/** The parts a component is made of follow too: the calendar in a `DatePicker`. */
export const NestedParts: Story = {
  parameters: { docs: { source: { code: labelsProviderSnippets.nested } }, controls: { disable: true } },
  render: () => (
    <LabelsProvider labels={calendarWords}>
      <DatePicker aria-label="Due date" defaultValue="2026-10-14" today="2026-10-14" />
    </LabelsProvider>
  ),
};

/** A component's own `labels` win, label by label. */
export const OwnLabelsWin: Story = {
  name: "A component's own labels win",
  parameters: { docs: { source: { code: labelsProviderSnippets.ownWins } }, controls: { disable: true } },
  render: () => (
    <LabelsProvider labels={newerOlder}>
      <Stack gap={4}>
        <Pagination aria-label="Posts" pageCount={5} defaultValue={2} showLabel />
        <Pagination aria-label="Photos" pageCount={5} defaultValue={2} showLabel labels={{ previousText: "Back", previous: "Back to newer photos" }} />
      </Stack>
    </LabelsProvider>
  ),
};

/** Every number a component writes goes through `formatNumber`. */
export const Numbers: Story = {
  parameters: { docs: { source: { code: labelsProviderSnippets.numbers } }, controls: { disable: true } },
  render: () => (
    <LabelsProvider formatNumber={twoDigits}>
      <Stack gap={4}>
        <Pagination pageCount={5} defaultValue={2} showLabel />
        <ProgressBar aria-label="Upload" value={8} showValueLabel />
      </Stack>
    </LabelsProvider>
  ),
};

export const NestedPartsInteraction: Story = {
  ...NestedParts,
  name: "The calendar in a portal follows — interaction test",
  tags: ["!dev"],
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: /Open the calendar/ }));
    const calendar = await within(canvasElement.ownerDocument.body).findByRole("dialog");
    // The panel fades in, so its words are waited for.
    await waitFor(() => expect(within(calendar).getAllByText("Wed")[0]).toBeVisible());
    await expect(within(calendar).queryByText("We")).toBeNull();
    await userEvent.keyboard("{Escape}");
  },
};
