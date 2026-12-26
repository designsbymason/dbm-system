import { act, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TimePicker } from "../molecules/TimePicker";
import { TimeRangePicker } from "../molecules/TimeRangePicker";
import { DatePicker } from "../organisms/DatePicker";
import { DateRangePicker } from "../organisms/DateRangePicker";

// What an input method sends (Japanese, Chinese, Korean, some phone keyboards): the whole text again at each step. jsdom has
// none, so its events are written out; the real-browser checks use Chromium's own simulated one.
const segments = () => screen.getAllByRole<HTMLInputElement>("spinbutton");
const texts = (count = 3) => segments().slice(0, count).map((input) => input.value);

function input(element: HTMLInputElement, value: string, data: string | null, inputType = "insertCompositionText") {
  fireEvent.input(element, { target: { value }, data, inputType });
}
const start = (element: HTMLInputElement) => {
  act(() => element.focus());
  fireEvent.compositionStart(element, { data: "" });
};

const FULL_WIDTH_12 = "\uFF11\uFF12";

describe.each([
  ["TimePicker", (props: object) => <TimePicker aria-label="t" {...props} />, ["12", "", "AM"]],
  ["TimeRangePicker", (props: object) => <TimeRangePicker aria-label="t" {...props} />, ["12", "", "AM"]],
  ["DatePicker", (props: object) => <DatePicker aria-label="t" {...props} />, ["12", "", ""]],
  ["DateRangePicker", (props: object) => <DateRangePicker aria-label="t" {...props} />, ["12", "", ""]],
] as const)("%s and an input method", (_name, field, expected) => {
  it("reads the composed digits once, keeps the raw text meanwhile, and moves on at the end", () => {
    vi.useFakeTimers();
    try {
      render(field({}));
      const first = segments()[0]!;
      start(first);
      input(first, "\uFF11", "\uFF11");
      expect(first).toHaveValue("\uFF11");
      input(first, FULL_WIDTH_12, FULL_WIDTH_12);
      expect(first).toHaveValue(FULL_WIDTH_12);
      expect(first).toHaveFocus();
      fireEvent.compositionEnd(first, { data: FULL_WIDTH_12 });
      expect(texts()).toEqual(expected);
      // Firefox sends the finished text once more after the end.
      input(first, FULL_WIDTH_12, FULL_WIDTH_12);
      act(() => vi.runAllTimers());
      expect(texts()).toEqual(expected);
      expect(segments()[1]).toHaveFocus();
    } finally {
      vi.useRealTimers();
    }
  });

  it("leaves focus alone when leaving the segment is what ended the composition", () => {
    vi.useFakeTimers();
    try {
      render(<>{field({})}<button type="button">Elsewhere</button></>);
      const first = segments()[0]!;
      start(first);
      input(first, "12", "12");
      fireEvent.compositionEnd(first, { data: "12" });
      act(() => screen.getByText("Elsewhere").focus());
      act(() => vi.runAllTimers());
      expect(screen.getByText("Elsewhere")).toHaveFocus();
      expect(texts()).toEqual(expected);
    } finally {
      vi.useRealTimers();
    }
  });

  it("puts the field back when the composition is cancelled or has no digits", () => {
    render(field({}));
    const before = texts();
    const first = segments()[0]!;
    start(first);
    input(first, "1", "1");
    input(first, "", "");
    fireEvent.compositionEnd(first, { data: "" });
    expect(texts()).toEqual(before);
    start(first);
    input(first, "\u3042", "\u3042");
    fireEvent.compositionEnd(first, { data: "\u3042" });
    expect(texts()).toEqual(before);
  });

  it("leaves the keys to the input method while it composes", () => {
    render(field({}));
    const first = segments()[0]!;
    start(first);
    input(first, "1", "1");
    for (const init of [{ key: "ArrowRight", isComposing: true }, { key: "ArrowUp", isComposing: true }, { key: "Backspace", keyCode: 229 }, { key: "Process" }]) {
      const event = createEvent.keyDown(first, init);
      fireEvent(first, event);
      expect(event.defaultPrevented).toBe(false);
    }
    expect(first).toHaveValue("1");
    expect(first).toHaveFocus();
  });
});

describe("what is reported while an input method composes", () => {
  it("is the time or date so far, and the finished one once", () => {
    const onTime = vi.fn();
    const { unmount } = render(<TimePicker aria-label="t" defaultValue="09:30" onValueChange={onTime} />);
    start(segments()[0]!);
    input(segments()[0]!, "1", "1");
    input(segments()[0]!, "12", "12");
    fireEvent.compositionEnd(segments()[0]!, { data: "12" });
    expect(onTime.mock.calls).toEqual([["01:30"], ["00:30"]]);
    unmount();

    const onDate = vi.fn();
    render(<DatePicker aria-label="t" defaultValue="2026-10-15" onValueChange={onDate} />);
    start(segments()[0]!);
    input(segments()[0]!, "1", "1");
    input(segments()[0]!, "12", "12");
    fireEvent.compositionEnd(segments()[0]!, { data: "12" });
    expect(onDate.mock.calls).toEqual([["2026-01-15"], ["2026-12-15"]]);
  });

  it('waits for the end with commitOn="complete"', () => {
    const onTime = vi.fn();
    render(<TimePicker aria-label="t" defaultValue="09:30" commitOn="complete" onValueChange={onTime} />);
    start(segments()[0]!);
    input(segments()[0]!, "1", "1");
    input(segments()[0]!, "12", "12");
    expect(onTime).not.toHaveBeenCalled();
    fireEvent.compositionEnd(segments()[0]!, { data: "12" });
    expect(onTime.mock.calls).toEqual([["00:30"]]);
  });
});
