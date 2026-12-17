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

export const CloseButtonStaysInView: Story = {
  name: "The close button stays in view while tall content scrolls, and the content starts where it did",
  render: () => (
    <Popover>
      <Popover.Trigger asChild>
        <Button>Open</Button>
      </Popover.Trigger>
      <Popover.Content aria-label="Rows" showCloseButton>
        {Array.from({ length: 40 }, (_, index) => (
          <p key={index}>Row {index}</p>
        ))}
      </Popover.Content>
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Open" }));
    const panel = await within(document.body).findByRole("dialog", { name: "Rows" });
    await waitFor(() => expect(panel).toHaveAttribute("data-scrolls"));
    const close = within(panel).getByRole("button", { name: "Close" });
    const inView = () => {
      const box = close.getBoundingClientRect();
      const room = panel.getBoundingClientRect();
      return box.top >= room.top && box.bottom <= room.bottom && box.right <= room.right + 1 && box.left >= room.left;
    };
    expect(inView()).toBe(true);
    // It sits 8px (space-2) in from the top and end edges, as it did before it was sticky.
    expect(Math.round(close.getBoundingClientRect().top - panel.getBoundingClientRect().top)).toBeLessThanOrEqual(10);
    // The first row starts at the panel's padding plus its own margin (about 33px), not below the 30px button (over 60).
    const first = within(panel).getByText("Row 0");
    expect(Math.round(first.getBoundingClientRect().top - panel.getBoundingClientRect().top)).toBeLessThanOrEqual(40);
    panel.scrollTop = panel.scrollHeight;
    await waitFor(() => expect(panel.scrollTop).toBeGreaterThan(100));
    expect(inView()).toBe(true);
    expect(Math.round(close.getBoundingClientRect().top - panel.getBoundingClientRect().top)).toBeLessThanOrEqual(10);
  },
};

export const DefaultTriggerIsBigEnough: Story = {
  name: "The built-in trigger is at least 24 by 24 pixels",
  render: () => (
    <Popover>
      <Popover.Trigger>Open</Popover.Trigger>
      <Popover.Content aria-label="Short">Saved.</Popover.Content>
    </Popover>
  ),
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole("button", { name: "Open" }).getBoundingClientRect();
    expect(box.width).toBeGreaterThanOrEqual(24);
    expect(box.height).toBeGreaterThanOrEqual(24);
  },
};

export const EscapeReturnsFocusToTheTrigger: Story = {
  name: "Focus moves into the panel on open, and Escape returns it to the trigger (modal or not)",
  render: () => (
    <div style={{ display: "flex", gap: "var(--dbm-space-4)" }}>
      {[false, true].map((modal) => (
        <Popover key={String(modal)} modal={modal}>
          <Popover.Trigger asChild>
            <Button>{modal ? "Open modal" : "Open"}</Button>
          </Popover.Trigger>
          <Popover.Content aria-label={modal ? "Modal" : "Plain"}>
            <Button>Inside</Button>
          </Popover.Content>
        </Popover>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const user = userEvent.setup();
    for (const [name, label] of [
      ["Open", "Plain"],
      ["Open modal", "Modal"],
    ] as const) {
      const trigger = within(canvasElement).getByRole("button", { name });
      trigger.focus();
      await user.keyboard("{Enter}");
      const panel = await within(document.body).findByRole("dialog", { name: label });
      await waitFor(() => expect(panel.contains(document.activeElement)).toBe(true));
      await user.keyboard("{Escape}");
      await waitFor(() => expect(within(document.body).queryByRole("dialog", { name: label })).not.toBeInTheDocument());
      await waitFor(() => expect(trigger).toHaveFocus());
    }
  },
};
