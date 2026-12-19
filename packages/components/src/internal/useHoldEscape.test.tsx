import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { EditableText } from "../molecules/EditableText";
import { SearchInput } from "../molecules/SearchInput";
import { TagsInput } from "../molecules/TagsInput";
import { TimePicker } from "../molecules/TimePicker";
import { TimeRangePicker } from "../molecules/TimeRangePicker";
import { DatePicker } from "../organisms/DatePicker";
import { Dialog } from "../organisms/Dialog";
import { MultiSelect } from "../organisms/MultiSelect";
import { Tree } from "../organisms/Tree";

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

  it("Tree's rename field cancels the rename and keeps the dialog", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    inDialog(<Tree aria-label="Files" renamable nodes={[{ id: "a", label: "Alpha" }]} />, onOpenChange);
    screen.getByRole("treeitem", { name: /Alpha/ }).focus();
    await user.keyboard("{F2}zz{Escape}");
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.getByText("Alpha")).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalled();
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

  // A part-typed time is one not yet reported: a held edit, or an empty field still missing a segment.
  it.each([
    ["TimePicker, held edit", <TimePicker key="t" aria-label="Time" commitOn="blur" defaultValue="09:30" />, "09"],
    ["TimePicker, empty field", <TimePicker key="e" aria-label="Time" />, ""],
    ["TimeRangePicker, held edit", <TimeRangePicker key="r" aria-label="Time" commitOn="blur" defaultValue={["09:30", "17:00"]} />, "09"],
  ])("%s: puts the time back and keeps the dialog", async (_name, field, before) => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    inDialog(field, onOpenChange);
    const hour = screen.getByRole("group", { name: "Time" }).querySelector("input")!;
    await user.click(hour);
    await user.keyboard("1");
    expect(hour.value).toBe("01");
    await user.keyboard("{Escape}");
    expect(hour.value).toBe(before);
    expect(onOpenChange).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalled();
  });

  it("TimePicker lets Escape close the dialog when the time is already saved", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    inDialog(<TimePicker aria-label="Time" defaultValue="09:30" />, onOpenChange);
    await user.click(screen.getByRole("group", { name: "Time" }).querySelector("input")!);
    await user.keyboard("1{Escape}");
    expect(onOpenChange).toHaveBeenCalled();
  });

  it("a read-only SearchInput keeps its text and lets Escape close the dialog", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const onClear = vi.fn();
    inDialog(<SearchInput aria-label="Field" readOnly defaultValue="kept" onClear={onClear} />, onOpenChange);
    const input = screen.getByRole<HTMLInputElement>("searchbox", { name: "Field" });
    await user.click(input);
    await user.keyboard("{Escape}");
    expect(input.value).toBe("kept");
    expect(onClear).not.toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalled();
  });
});
