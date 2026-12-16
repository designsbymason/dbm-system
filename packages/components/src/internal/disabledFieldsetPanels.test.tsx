import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { Select } from "../molecules/Select";
import { TimePicker } from "../molecules/TimePicker";
import { TimeRangePicker } from "../molecules/TimeRangePicker";
import { Combobox } from "../organisms/Combobox";
import { MultiSelect } from "../organisms/MultiSelect";

const options = [{ value: "a", label: "Alpha" }];
const form = (field: ReactNode, disabled: boolean) => <fieldset disabled={disabled}>{field}</fieldset>;

describe("a fieldset turned disabled under an open panel", () => {
  it.each([
    ["Combobox", <Combobox key="c" aria-label="Field" options={options} defaultOpen />, "listbox"],
    ["MultiSelect", <MultiSelect key="m" aria-label="Field" options={options} defaultOpen />, "listbox"],
    [
      "Select",
      <Select key="s" aria-label="Field" defaultOpen>
        <Select.Option value="a">Alpha</Select.Option>
      </Select>,
      "listbox",
    ],
    ["TimePicker", <TimePicker key="t" aria-label="Field" defaultOpen />, "dialog"],
  ])("closes %s's panel, which stays closed when it is enabled again", async (_name, field, role) => {
    const { rerender } = render(form(field, false));
    expect(await screen.findByRole(role)).toBeDefined();
    rerender(form(field, true));
    await waitFor(() => expect(screen.queryByRole(role)).toBeNull());
    rerender(form(field, false));
    expect(screen.queryByRole(role)).toBeNull();
  });

  it("closes TimeRangePicker's shared picker", async () => {
    const user = userEvent.setup();
    const field = <TimeRangePicker aria-label="Field" sharedPicker />;
    const { rerender } = render(form(field, false));
    await user.click(document.querySelector<HTMLElement>('[aria-haspopup="dialog"]')!);
    expect(screen.getByRole("dialog")).toBeDefined();
    rerender(form(field, true));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("gives TimePicker its disabled look", async () => {
    const field = <TimePicker aria-label="Field" />;
    const { rerender } = render(form(field, false));
    const group = screen.getByRole("group", { name: "Field" });
    expect(group.getAttribute("aria-disabled")).toBeNull();
    rerender(form(field, true));
    await waitFor(() => expect(group.getAttribute("aria-disabled")).toBe("true"));
    rerender(form(field, false));
    await waitFor(() => expect(group.getAttribute("aria-disabled")).toBeNull());
  });
});

describe("Combobox form reset", () => {
  it.each([false, true])("puts an uncontrolled field back (allowCustomValue %s)", async (allowCustomValue) => {
    const user = userEvent.setup();
    render(
      <form>
        <Combobox aria-label="Field" name="f" options={[...options, { value: "b", label: "Beta" }]} defaultValue="a" allowCustomValue={allowCustomValue} />
        <button type="reset">Reset</button>
      </form>,
    );
    const input = screen.getByRole<HTMLInputElement>("combobox", { name: "Field" });
    await user.click(input);
    await user.click(screen.getByRole("option", { name: "Beta" }));
    expect(input.value).toBe("Beta");
    await user.click(screen.getByRole("button", { name: "Reset" }));
    await waitFor(() => expect(input.value).toBe("Alpha"));
    expect(new FormData(input.form!).get("f")).toBe(allowCustomValue ? "Alpha" : "a");
  });
});
