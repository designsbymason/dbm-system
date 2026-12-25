import { cleanup, render, screen } from "@testing-library/react";
import { createRef } from "react";
import type { ReactElement, RefObject } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { Checkbox } from "../atoms/Checkbox";
import { Calendar } from "../molecules/Calendar";
import { CheckboxGroup } from "../molecules/CheckboxGroup";
import { EditableText } from "../molecules/EditableText";
import { RangeSlider } from "../molecules/RangeSlider";
import { RatingInput } from "../molecules/RatingInput";
import { Slider } from "../molecules/Slider";
import { TimePicker } from "../molecules/TimePicker";
import { TimeRangePicker } from "../molecules/TimeRangePicker";
import { ColorPicker } from "../organisms/ColorPicker";
import { DatePicker } from "../organisms/DatePicker";
import { DateRangePicker } from "../organisms/DateRangePicker";
import { FileUpload } from "../organisms/FileUpload";

// A form library focuses a field that is wrong by calling `focus()` on what the field's `ref` holds. For a component whose `ref` is a wrapper
// that can't take focus, that did nothing.
type Render = (ref: RefObject<HTMLDivElement>, disabled?: boolean) => ReactElement;
const cases: Record<string, Render> = {
  Calendar: (ref) => <Calendar ref={ref} aria-label="f" defaultValue="2026-10-06" />,
  CheckboxGroup: (ref, disabled) => (
    <CheckboxGroup ref={ref} aria-label="f" disabled={disabled}>
      <Checkbox value="a">A</Checkbox>
      <Checkbox value="b">B</Checkbox>
    </CheckboxGroup>
  ),
  ColorPicker: (ref, disabled) => <ColorPicker ref={ref} aria-label="f" disabled={disabled} />,
  DatePicker: (ref, disabled) => <DatePicker ref={ref} aria-label="f" disabled={disabled} />,
  DateRangePicker: (ref, disabled) => <DateRangePicker ref={ref} aria-label="f" disabled={disabled} />,
  EditableText: (ref, disabled) => <EditableText ref={ref} aria-label="f" defaultValue="x" disabled={disabled} />,
  FileUpload: (ref, disabled) => <FileUpload ref={ref} aria-label="f" disabled={disabled} />,
  RangeSlider: (ref, disabled) => <RangeSlider ref={ref as RefObject<HTMLSpanElement>} aria-label="f" defaultValue={[2, 8]} disabled={disabled} />,
  RatingInput: (ref, disabled) => <RatingInput ref={ref} aria-label="f" disabled={disabled} />,
  Slider: (ref, disabled) => <Slider ref={ref as RefObject<HTMLSpanElement>} aria-label="f" defaultValue={5} disabled={disabled} />,
  TimePicker: (ref, disabled) => <TimePicker ref={ref} aria-label="f" disabled={disabled} />,
  TimeRangePicker: (ref, disabled) => <TimeRangePicker ref={ref} aria-label="f" disabled={disabled} />,
};

afterEach(cleanup);

describe("ref.focus() on a component whose ref is a wrapper", () => {
  it.each(Object.entries(cases))("%s: goes to a control inside", (_name, element) => {
    const ref = createRef<HTMLDivElement>() as RefObject<HTMLDivElement>;
    render(element(ref));
    ref.current.focus();
    expect(document.activeElement).not.toBe(document.body);
    expect(ref.current.contains(document.activeElement)).toBe(true);
    expect((document.activeElement as HTMLElement).tabIndex).toBe(0);
  });

  it("Calendar: goes to the chosen day, not to the month's buttons above it", () => {
    const ref = createRef<HTMLDivElement>() as RefObject<HTMLDivElement>;
    render(cases.Calendar!(ref));
    ref.current.focus();
    expect(document.activeElement?.closest('[role="grid"]')).not.toBeNull();
    expect(document.activeElement).toHaveTextContent("6");
  });

  it("changes focus() on its own element only, also where a tool put a setter for it on the prototype", () => {
    const original = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "focus")!;
    let current = original.value as HTMLElement["focus"];
    Object.defineProperty(HTMLElement.prototype, "focus", { configurable: true, get: () => current, set: (next: HTMLElement["focus"]) => (current = next) });
    try {
      const ref = createRef<HTMLDivElement>() as RefObject<HTMLDivElement>;
      render(cases.CheckboxGroup!(ref));
      expect(current).toBe(original.value);
      ref.current.focus();
      expect(ref.current.contains(document.activeElement)).toBe(true);
    } finally {
      Object.defineProperty(HTMLElement.prototype, "focus", original);
    }
  });

  it("leaves focus where it was when everything inside is disabled", () => {
    const ref = createRef<HTMLDivElement>() as RefObject<HTMLDivElement>;
    render(
      <>
        <button type="button">Before</button>
        {cases.CheckboxGroup!(ref, true)}
      </>,
    );
    screen.getByText("Before").focus();
    ref.current.focus();
    expect(screen.getByText("Before")).toHaveFocus();
  });
});
