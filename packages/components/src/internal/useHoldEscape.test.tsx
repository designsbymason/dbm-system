import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { EditableText } from "../molecules/EditableText";
import { SearchInput } from "../molecules/SearchInput";
import { TagsInput } from "../molecules/TagsInput";
import { DatePicker } from "../organisms/DatePicker";
import { Dialog } from "../organisms/Dialog";
import { MultiSelect } from "../organisms/MultiSelect";

const inDialog = (field: ReactNode, onOpenChange: (open: boolean) => void) =>
  render(
    <Dialog defaultOpen onOpenChange={onOpenChange}>
      <Dialog.Content aria-describedby={undefined}>
        <Dialog.Title>Edit</Dialog.Title>
        {field}
      </Dialog.Content>
    </Dialog>,
  );

describe("Escape on typed text in a Dialog", () => {
  it.each([
    ["TagsInput", <TagsInput key="t" aria-label="Field" />],
    ["SearchInput", <SearchInput key="s" aria-label="Field" onClear={() => {}} />],
    ["MultiSelect", <MultiSelect key="m" aria-label="Field" options={[{ value: "a", label: "Alpha" }]} />],
  ])("%s clears its text first and lets the next press close the dialog", async (name, field) => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    inDialog(field, onOpenChange);
    const input = screen.getByRole<HTMLInputElement>(name === "MultiSelect" ? "combobox" : name === "SearchInput" ? "searchbox" : "textbox", { name: "Field" });
    await user.click(input);
    await user.type(input, "zz");
    if (name === "MultiSelect") await user.keyboard("{Escape}");
    await user.keyboard("{Escape}");
    expect(input.value).toBe("");
    expect(onOpenChange).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalled();
  });

  it("EditableText ends the edit and keeps the dialog", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    inDialog(<EditableText aria-label="Name" defaultValue="Ada" defaultEditing />, onOpenChange);
    const input = screen.getByRole("textbox", { name: "Name" });
    await user.click(input);
    await user.keyboard("zz{Escape}");
    expect(screen.queryByRole("textbox", { name: "Name" })).toBeNull();
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it("DatePicker puts a part-typed date back and keeps the dialog", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    inDialog(<DatePicker aria-label="Date" />, onOpenChange);
    const month = screen.getByRole("group", { name: "Date" }).querySelector("input");
    await user.click(month!);
    await user.keyboard("1");
    expect(month!.value).not.toBe("");
    await user.keyboard("{Escape}");
    expect(month!.value).toBe("");
    expect(onOpenChange).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalled();
  });
});
