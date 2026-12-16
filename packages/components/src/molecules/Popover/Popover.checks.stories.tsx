import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../../atoms/Button";
import { Popover } from "./Popover";

// Hidden, real-browser checks (`!dev`, see `Tree.checks.stories.tsx`): what jsdom can't lay out.
const meta: Meta = {
  title: "Components/Popover/Checks",
  id: "molecules-overlay-popover-checks",
  tags: ["!dev"],
  parameters: { layout: "padded" },
};

export default meta;

type Story = StoryObj;

export const TallContentScrollsInsideTheScreen: Story = {
  name: "Content taller than the room beside the trigger scrolls inside the panel, and focus stays in view",
  render: () => (
    <Popover>
      <Popover.Trigger asChild>
        <Button>Open</Button>
      </Popover.Trigger>
      <Popover.Content aria-label="Rows">
        {Array.from({ length: 40 }, (_, index) => (
          <p key={index}>
            <Button>Row {index}</Button>
          </p>
        ))}
      </Popover.Content>
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Open" }));
    const panel = await within(document.body).findByRole("dialog", { name: "Rows" });
    await waitFor(() => expect(panel).toHaveAttribute("data-scrolls"));
    await waitFor(() => expect(panel.getBoundingClientRect().top).toBeGreaterThanOrEqual(0));
    expect(panel.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight + 1);
    const last = within(panel).getByRole("button", { name: "Row 39" });
    last.focus();
    expect(last.getBoundingClientRect().bottom).toBeLessThanOrEqual(panel.getBoundingClientRect().bottom + 1);
  },
};

export const ShortContentKeepsItsArrow: Story = {
  name: "Content that fits does not scroll, and keeps its pointer arrow",
  render: () => (
    <Popover defaultOpen>
      <Popover.Trigger asChild>
        <Button>Open</Button>
      </Popover.Trigger>
      <Popover.Content aria-label="Short">Saved.</Popover.Content>
    </Popover>
  ),
  play: async () => {
    const panel = await within(document.body).findByRole("dialog", { name: "Short" });
    expect(panel).not.toHaveAttribute("data-scrolls");
    const arrow = panel.querySelector("[data-panel-arrow]") as Element;
    expect(arrow.getBoundingClientRect().height).toBeGreaterThan(0);
  },
};
