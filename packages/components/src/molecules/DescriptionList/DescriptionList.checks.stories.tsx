import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Heading } from "../../atoms/Heading";
import { Stack } from "../../atoms/Stack";
import { Text } from "../../atoms/Text";
import { DescriptionList } from "./DescriptionList";

// Hidden, real-browser checks (`!dev`): long words in a box as narrow as a phone's (WCAG 1.4.10), for the list, and for
// `Heading` and `Text` in a row, where a flex item's own floor is its longest word.
const meta: Meta = {
  title: "Components/DescriptionList/Checks",
  id: "molecules-data-display-descriptionlist-checks",
  tags: ["!dev"],
  parameters: { layout: "padded" },
};

export default meta;

type Story = StoryObj;

const long = "Donaudampfschifffahrtsgesellschaftskapitänsmütze";

export const LongTermsFitANarrowBox: Story = {
  name: "A long unbroken term wraps inside a narrow box, horizontal, vertical and aligned",
  render: () => (
    <div data-testid="box" style={{ inlineSize: "15rem", display: "grid", gridTemplateColumns: "minmax(0, 1fr)" }}>
      {([{}, { orientation: "vertical" }, { alignedDetails: true, size: "xl" }] as const).map((props, index) => (
        <DescriptionList key={index} {...props}>
          <DescriptionList.Item>
            <DescriptionList.Term>{long}</DescriptionList.Term>
            <DescriptionList.Details>Value</DescriptionList.Details>
          </DescriptionList.Item>
        </DescriptionList>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('[data-testid="box"]') as HTMLElement;
    expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
  },
};

export const LongWordsInARowFit: Story = {
  name: "A long word in a row's Heading or Text wraps, and a short label beside long text stays whole",
  render: () => (
    <div data-testid="box" style={{ inlineSize: "15rem" }}>
      <Stack direction="row">
        <Heading level={2} size="2xl">
          {long}
        </Heading>
      </Stack>
      <Stack direction="row">
        <Text size="lg">{long}</Text>
      </Stack>
      <Stack direction="row" gap={2}>
        <Text data-testid="label">Status</Text>
        <Text>A long paragraph beside a short label, which must not squeeze the label into pieces, however long it runs.</Text>
      </Stack>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = canvasElement.querySelector('[data-testid="box"]') as HTMLElement;
    expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
    const label = canvasElement.querySelector('[data-testid="label"]') as HTMLElement;
    const range = document.createRange();
    range.selectNodeContents(label);
    expect(range.getClientRects()).toHaveLength(1);
  },
};
