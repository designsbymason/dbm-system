import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { AlertDialog } from "../../organisms/AlertDialog";
import { CommandPalette } from "../../organisms/CommandPalette";
import { Dialog } from "../../organisms/Dialog";
import { Drawer } from "../../organisms/Drawer";

// What a screen reader is told as an overlay opens: the panel, then the control. VoiceOver says nothing if the control comes alone.
let visited: string[] = [];
const record = (event: FocusEvent) => {
  const target = event.target as HTMLElement;
  visited.push(target.getAttribute("role") ?? target.getAttribute("aria-label") ?? target.tagName);
};
beforeEach(() => {
  visited = [];
  document.addEventListener("focusin", record);
});
afterEach(() => {
  document.removeEventListener("focusin", record);
  cleanup();
});

const second = createRef<HTMLInputElement>();
const fields = (
  <>
    <input aria-label="First" />
    <input aria-label="Second" ref={second} />
  </>
);
type Extra = { initialFocus?: typeof second; onOpenAutoFocus?: (event: Event) => void };
const overlays = {
  Dialog: (extra: Extra) => (
    <Dialog defaultOpen>
      <Dialog.Content aria-label="Panel" showCloseButton={false} {...extra}>
        {fields}
      </Dialog.Content>
    </Dialog>
  ),
  Drawer: (extra: Extra) => (
    <Drawer defaultOpen>
      <Drawer.Content aria-label="Panel" showCloseButton={false} {...extra}>
        {fields}
      </Drawer.Content>
    </Drawer>
  ),
  AlertDialog: (extra: Extra) => (
    <AlertDialog defaultOpen>
      <AlertDialog.Content {...extra}>
        <AlertDialog.Title>Panel</AlertDialog.Title>
        {fields}
      </AlertDialog.Content>
    </AlertDialog>
  ),
};

describe.each(Object.entries(overlays))("%s as it opens", (name, overlay) => {
  const role = name === "AlertDialog" ? "alertdialog" : "dialog";

  it("takes focus itself, then gives it to the first control", async () => {
    render(overlay({}));
    // AlertDialog's own primitive looks for a Cancel; with none here focus stays on the panel.
    await waitFor(() => expect(visited).toEqual(name === "AlertDialog" ? [role] : [role, "First"]));
  });

  it("takes focus itself, then gives it to initialFocus", async () => {
    render(overlay({ initialFocus: second }));
    await waitFor(() => expect(screen.getByLabelText("Second")).toHaveFocus());
    expect(visited).toEqual([role, "Second"]);
  });

  it("leaves focus to an app that takes it over", async () => {
    render(
      overlay({
        onOpenAutoFocus: (event) => {
          event.preventDefault();
          second.current?.focus();
        },
      }),
    );
    await waitFor(() => expect(screen.getByLabelText("Second")).toHaveFocus());
    expect(visited).toEqual(["Second"]);
  });
});

it("CommandPalette takes focus itself, then gives it to its search field", async () => {
  render(<CommandPalette defaultOpen commands={[{ value: "home", label: "Home" }]} />);
  await waitFor(() => expect(visited).toEqual(["dialog", "combobox"]));
});
