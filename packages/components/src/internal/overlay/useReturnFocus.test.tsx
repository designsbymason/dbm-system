import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Dialog } from "../../organisms/Dialog";
import { Drawer } from "../../organisms/Drawer";
import { Tour } from "../../organisms/Tour";

// Safari counts Tab from the panel that has gone unless something else takes focus, and jsdom has no such state, so what is asserted is that
// the page itself is focused. Checked in WebKit by hand (component-reviews/Tour.md).
const steps = [{ id: "a", title: "Welcome", description: "Hello" }];
const panels = {
  Tour: <Tour defaultOpen steps={steps} />,
  Dialog: (
    <Dialog defaultOpen>
      <Dialog.Content>
        <Dialog.Title>Welcome</Dialog.Title>
      </Dialog.Content>
    </Dialog>
  ),
  Drawer: (
    <Drawer defaultOpen>
      <Drawer.Content>
        <Drawer.Title>Welcome</Drawer.Title>
      </Drawer.Content>
    </Drawer>
  ),
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("an overlay that opened with the page", () => {
  it.each(Object.entries(panels))("%s: gives focus to the page when it closes", async (_name, panel) => {
    render(<main>{panel}</main>);
    await screen.findByRole("dialog");
    const focused = vi.spyOn(document.body, "focus");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(focused).toHaveBeenCalled());
    // It is only for a moment: the page is not left focusable.
    expect(document.body).not.toHaveAttribute("tabindex");
  });

  it("leaves focus alone when it went somewhere", async () => {
    render(
      <Dialog>
        <Dialog.Trigger>Open</Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Title>Welcome</Dialog.Title>
        </Dialog.Content>
      </Dialog>,
    );
    await userEvent.click(screen.getByText("Open"));
    await screen.findByRole("dialog");
    const focused = vi.spyOn(document.body, "focus");
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByText("Open")).toHaveFocus());
    await act(async () => undefined);
    expect(focused).not.toHaveBeenCalled();
  });
});
