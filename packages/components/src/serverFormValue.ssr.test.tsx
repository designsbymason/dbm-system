import { act, render } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RangeSlider } from "./molecules/RangeSlider";
import { Select } from "./molecules/Select";
import { Slider } from "./molecules/Slider";

// Audit finding 057: Radix fills the hidden native field of a Select and a Slider only after hydration, so a form sent without
// JavaScript had no value for them. What the server's HTML sends must be what the running page sends, once each.
const plan = (
  <>
    <Select.Option value="solo">Solo</Select.Option>
    <Select.Option value="team">Team</Select.Option>
  </>
);
const CASES: [string, ReactElement, [string, string][]][] = [
  ["Select", <Select key="a" aria-label="Plan" name="plan" defaultValue="team">{plan}</Select>, [["plan", "team"]]],
  ["a controlled Select", <Select key="b" aria-label="Plan" name="plan" value="solo">{plan}</Select>, [["plan", "solo"]]],
  ["a required Select", <Select key="c" aria-label="Plan" name="plan" required defaultValue="team">{plan}</Select>, [["plan", "team"]]],
  ["a clearable Select", <Select key="d" aria-label="Plan" name="plan" defaultValue="team" onClear={() => {}}>{plan}</Select>, [["plan", "team"]]],
  ["Slider", <Slider key="e" aria-label="Volume" name="volume" defaultValue={30} />, [["volume", "30"]]],
  ["a Slider at its minimum", <Slider key="f" aria-label="Volume" name="volume" />, [["volume", "0"]]],
  ["RangeSlider", <RangeSlider key="g" aria-label="Price" name="price" defaultValue={[20, 70]} />, [["price[]", "20"], ["price[]", "70"]]],
];

const sent = (container: HTMLElement) => [...new FormData(container.querySelector("form")!)];

/** The form as the server sends it, with no script run. */
function serverForm(field: ReactElement) {
  const container = document.createElement("div");
  container.innerHTML = renderToString(<form>{field}</form>);
  document.body.append(container);
  return container;
}

describe("a form sent before the page is running", () => {
  afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
  });

  it.each(CASES)("%s sends its value, and the same one after hydration", async (_name, field, expected) => {
    const errors = vi.spyOn(console, "error");
    const container = serverForm(field);
    expect(sent(container)).toEqual(expected);
    expect(container.querySelector("form")!.checkValidity()).toBe(true);

    const root = await act(() => hydrateRoot(container, <form>{field}</form>));
    expect(sent(container)).toEqual(expected);
    expect(container.querySelectorAll('input[type="hidden"]')).toHaveLength(0);
    expect(errors).not.toHaveBeenCalled();
    act(() => root.unmount());
  });

  it("sends nothing for a disabled field, or for one inside a disabled fieldset", () => {
    expect(sent(serverForm(<Select aria-label="Plan" name="plan" defaultValue="team" disabled>{plan}</Select>))).toEqual([]);
    expect(sent(serverForm(<Slider aria-label="Volume" name="volume" defaultValue={30} disabled />))).toEqual([]);
    expect(sent(serverForm(<fieldset disabled><Slider aria-label="Volume" name="volume" defaultValue={30} /></fieldset>))).toEqual([]);
  });

  // Radix gives its own field no `disabled`, so a disabled slider was sent once the page was running, which no native field is.
  it.each([
    ["Slider", (disabled: boolean) => <Slider aria-label="Volume" name="volume" defaultValue={30} disabled={disabled} />, [["volume", "30"]]],
    ["RangeSlider", (disabled: boolean) => <RangeSlider aria-label="Price" name="price" defaultValue={[20, 70]} disabled={disabled} />, [["price[]", "20"], ["price[]", "70"]]],
    ["Select", (disabled: boolean) => <Select aria-label="Plan" name="plan" defaultValue="team" disabled={disabled}>{plan}</Select>, [["plan", "team"]]],
  ] as const)("a disabled %s sends nothing on the running page, and its value again once enabled", (_name, field, expected) => {
    const { container, rerender } = render(<form>{field(true)}</form>);
    expect(sent(container)).toEqual([]);
    rerender(<form>{field(false)}</form>);
    expect(sent(container)).toEqual(expected);
    rerender(<form>{field(true)}</form>);
    expect(sent(container)).toEqual([]);
  });

  it("adds no field without a name", () => {
    expect(serverForm(<Slider aria-label="Volume" defaultValue={30} />).querySelector('input[type="hidden"]')).toBeNull();
  });

  it("sends the value to a form named by `form`", () => {
    const container = document.createElement("div");
    container.innerHTML = renderToString(<><form id="far" /><Slider aria-label="Volume" name="volume" defaultValue={30} form="far" /></>);
    document.body.append(container);
    expect(sent(container)).toEqual([["volume", "30"]]);
  });

  it("a required Select stays required: announced so, and an empty one stops the form", () => {
    const filled = serverForm(<Select aria-label="Plan" name="plan" required defaultValue="team">{plan}</Select>);
    expect(filled.querySelector('[role="combobox"]')).toHaveAttribute("aria-required", "true");
    const empty = serverForm(<Select aria-label="Plan" name="plan" required>{plan}</Select>);
    expect(empty.querySelector("form")!.checkValidity()).toBe(false);
  });
});
