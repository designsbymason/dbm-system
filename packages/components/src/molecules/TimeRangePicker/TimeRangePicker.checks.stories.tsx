import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, userEvent, waitFor, within } from "storybook/test";
import { Dialog } from "../../organisms/Dialog";
import { TimeRangePicker } from "./TimeRangePicker";

// Hidden, real-browser checks (`!dev`, ADR-0013): what jsdom can't measure — the shared popover's layout.
const meta: Meta = {
  title: "Components/TimeRangePicker/Checks",
  id: "molecules-inputs-timerangepicker-checks",
  tags: ["!dev"],
  parameters: { layout: "padded" },
};

export default meta;

type Story = StoryObj;

export const SharedPickerSitsSideBySide: Story = {
  name: "The shared popover puts the start's wheels beside the end's, inside the viewport",
  render: () => <TimeRangePicker aria-label="Opening hours" sharedPicker defaultValue={["09:00", "17:30"]} />,
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Choose time" }));
    const dialog = await screen.findByRole("dialog", { name: "Choose a time" });
    const start = within(dialog).getByRole("group", { name: "Start time" }).getBoundingClientRect();
    const end = within(dialog).getByRole("group", { name: "End time" }).getBoundingClientRect();
    await expect(Math.abs(start.top - end.top)).toBeLessThan(1);
    await expect(end.left).toBeGreaterThan(start.right - 1);
    const box = dialog.getBoundingClientRect();
    await expect(box.left).toBeGreaterThanOrEqual(0);
    await expect(box.right).toBeLessThanOrEqual(window.innerWidth);
  },
};

export const SharedPickerPicksFromBothEnds: Story = {
  name: "Wheels in the shared popover change their own end, live, and focus starts at the start's hours",
  render: () => <TimeRangePicker aria-label="Opening hours" sharedPicker hourCycle="24" defaultValue={["09:00", "17:30"]} />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Choose time" }));
    const dialog = await screen.findByRole("dialog", { name: "Choose a time" });
    const startHours = within(within(dialog).getByRole("group", { name: "Start time" })).getByRole("listbox", { name: "Hour" });
    await waitFor(() => expect(startHours).toHaveFocus());
    await userEvent.keyboard("{ArrowDown}");
    await waitFor(() => expect(within(canvas.getAllByRole("group", { name: "Start time" })[0]!).getByRole("spinbutton", { name: "Hour" })).toHaveValue("10"));
    const endHours = within(within(dialog).getByRole("group", { name: "End time" })).getByRole("listbox", { name: "Hour" });
    endHours.focus();
    await userEvent.keyboard("{ArrowUp}");
    await waitFor(() => expect(within(canvas.getAllByRole("group", { name: "End time" })[0]!).getByRole("spinbutton", { name: "Hour" })).toHaveValue("16"));
  },
};

export const EscapeHoldsEachEndInADialog: Story = {
  name: "In a Dialog, Escape on a cleared start or end hour leaves the Dialog open; with nothing unsaved it closes",
  render: () => (
    <Dialog defaultOpen>
      <Dialog.Content aria-label="With a range">
        <Dialog.Body>
          <TimeRangePicker aria-label="Opening hours" defaultValue={["09:00", "17:00"]} />
        </Dialog.Body>
      </Dialog.Content>
    </Dialog>
  ),
  play: async () => {
    const body = within(document.body);
    const dialog = await body.findByRole("dialog", { name: "With a range" });
    for (const end of ["Start time", "End time"]) {
      const hour = within(within(dialog).getByRole("group", { name: end })).getByRole("spinbutton", { name: "Hour" });
      await userEvent.click(hour);
      await userEvent.keyboard("{Backspace}");
      await waitFor(() => expect(hour).toHaveValue(""));
      await userEvent.keyboard("{Escape}");
      await new Promise((resolve) => setTimeout(resolve, 250));
      await expect(body.getByRole("dialog", { name: "With a range" })).toBeInTheDocument();
    }
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(body.queryByRole("dialog", { name: "With a range" })).toBeNull());
  },
};
