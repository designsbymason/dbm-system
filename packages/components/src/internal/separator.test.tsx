import { fireEvent, render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { describe, expect, it, vi } from "vitest";
import { SeparatorHandle, startSeparatorDrag } from "./separator";

describe("SeparatorHandle", () => {
  it("is a focusable separator with its orientation and the value attributes it is given", async () => {
    const { container } = render(
      <div>
        <SeparatorHandle orientation="vertical" aria-label="Resize" aria-valuenow={50} aria-valuemin={10} aria-valuemax={90} data-testid="handle" />
      </div>,
    );
    const handle = screen.getByRole("separator", { name: "Resize" });
    expect(handle).toHaveAttribute("tabindex", "0");
    expect(handle).toHaveAttribute("aria-orientation", "vertical");
    expect(handle).toHaveAttribute("aria-valuenow", "50");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("keeps the role and the orientation it computes over a same-named prop", () => {
    render(<SeparatorHandle orientation="horizontal" aria-label="x" {...({ role: "button", tabIndex: -1 } as object)} />);
    const handle = screen.getByRole("separator", { name: "x" });
    expect(handle).toHaveAttribute("aria-orientation", "horizontal");
    expect(handle).toHaveAttribute("tabindex", "0");
  });
});

describe("startSeparatorDrag", () => {
  function Handle({ onMove, onEnd, onStop }: { onMove: Parameters<typeof startSeparatorDrag>[1]["onMove"]; onEnd: () => void; onStop?: (stop: () => void) => void }) {
    return (
      <SeparatorHandle
        orientation="vertical"
        aria-label="h"
        onPointerDown={(event) => {
          const stop = startSeparatorDrag(event, { onMove, onEnd });
          onStop?.(stop);
        }}
      />
    );
  }

  it("follows the pointer on the window, and ends once on release, whatever the capture says", () => {
    const onMove = vi.fn();
    const onEnd = vi.fn();
    render(<Handle onMove={onMove} onEnd={onEnd} />);
    const handle = screen.getByRole("separator");
    // jsdom cannot capture a pointer: the drag must carry on without it.
    handle.setPointerCapture = () => {
      throw new Error("not active");
    };
    fireEvent.pointerDown(handle, { pointerId: 1 });
    fireEvent.pointerMove(window, { pointerId: 1, clientX: 40 });
    expect(onMove).toHaveBeenCalledTimes(1);
    fireEvent.pointerUp(window, { pointerId: 1 });
    expect(onEnd).toHaveBeenCalledTimes(1);
    fireEvent.pointerMove(window, { pointerId: 1, clientX: 80 });
    expect(onMove).toHaveBeenCalledTimes(1);
  });

  it("ends on a cancel too, and stopping it yourself removes the listeners without calling onEnd", () => {
    const onMove = vi.fn();
    const onEnd = vi.fn();
    let stop: (() => void) | undefined;
    render(<Handle onMove={onMove} onEnd={onEnd} onStop={(fn) => (stop = fn)} />);
    const handle = screen.getByRole("separator");
    fireEvent.pointerDown(handle, { pointerId: 1 });
    fireEvent.pointerCancel(window, { pointerId: 1 });
    expect(onEnd).toHaveBeenCalledTimes(1);
    fireEvent.pointerDown(handle, { pointerId: 2 });
    stop?.();
    stop?.();
    fireEvent.pointerMove(window, { pointerId: 2, clientX: 10 });
    fireEvent.pointerUp(window, { pointerId: 2 });
    expect(onMove).not.toHaveBeenCalled();
    expect(onEnd).toHaveBeenCalledTimes(1);
  });
});

describe("startSeparatorDrag picked up by a click or tap", () => {
  function Picker(handlers: { onMove: Parameters<typeof startSeparatorDrag>[1]["onMove"]; onEnd: () => void; onPick: () => void; onPlace: () => void; onCancel: () => void; onElsewhere: () => void }) {
    return (
      <>
        <SeparatorHandle orientation="vertical" aria-label="h" onPointerDown={(event) => void startSeparatorDrag(event, handlers)} />
        <button type="button" onPointerDown={handlers.onElsewhere} onClick={handlers.onElsewhere}>
          elsewhere
        </button>
      </>
    );
  }
  const setup = () => {
    const spies = { onMove: vi.fn(), onEnd: vi.fn(), onPick: vi.fn(), onPlace: vi.fn(), onCancel: vi.fn(), onElsewhere: vi.fn() };
    render(<Picker {...spies} />);
    const handle = screen.getByRole("separator");
    const press = (target: Element, x: number) => {
      fireEvent.pointerDown(target, { pointerId: 1, button: 0, clientX: x });
      fireEvent.pointerUp(target, { pointerId: 1, button: 0, clientX: x });
    };
    press(handle, 10);
    return { ...spies, handle, press, elsewhere: screen.getByRole("button", { name: "elsewhere" }) };
  };

  it("is picked up by a press that does not move, and placed by the next one, which nothing under it hears", () => {
    const { onPick, onEnd, onMove, onPlace, onElsewhere, press, elsewhere } = setup();
    expect(onPick).toHaveBeenCalledTimes(1);
    expect(onEnd).not.toHaveBeenCalled();
    fireEvent.pointerMove(window, { pointerId: 1, clientX: 200 });
    expect(onMove).not.toHaveBeenCalled();
    press(elsewhere, 80);
    fireEvent.click(elsewhere);
    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove.mock.calls[0]?.[0]).toMatchObject({ clientX: 80 });
    expect(onPlace).toHaveBeenCalledTimes(1);
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onElsewhere).not.toHaveBeenCalled();
    // The next press is an ordinary one again.
    fireEvent.click(elsewhere);
    expect(onElsewhere).toHaveBeenCalledTimes(1);
  });

  it("tells a placing press how far the handle has scrolled since it was picked up", () => {
    const onMove = vi.fn();
    render(<SeparatorHandle orientation="horizontal" onPointerDown={(event) => startSeparatorDrag(event, { onMove, onEnd: vi.fn(), onPick: vi.fn() })} />);
    const handle = screen.getByRole("separator");
    let top = 300;
    vi.spyOn(handle, "getBoundingClientRect").mockImplementation(() => ({ left: 0, top }) as DOMRect);
    fireEvent.pointerDown(handle, { button: 0, clientY: 300 });
    fireEvent.pointerUp(window, { clientY: 300 });
    top = 200;
    fireEvent.pointerDown(document.body, { button: 0, clientY: 230 });
    fireEvent.pointerUp(document.body, { clientY: 230 });
    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove.mock.calls[0]?.[1]).toEqual({ x: 0, y: -100 });
  });

  it("stays in hand through a press that travels, a scroll for one", () => {
    const { onMove, onEnd, elsewhere } = setup();
    fireEvent.pointerDown(elsewhere, { pointerId: 2, button: 0, clientX: 40 });
    fireEvent.pointerUp(elsewhere, { pointerId: 2, button: 0, clientX: 90 });
    expect(onMove).not.toHaveBeenCalled();
    expect(onEnd).not.toHaveBeenCalled();
    fireEvent.keyDown(window, { key: "Escape" });
  });

  it("is put back by Escape, or by a press on the handle itself", () => {
    const first = setup();
    fireEvent.keyDown(window, { key: "Shift" });
    expect(first.onEnd).not.toHaveBeenCalled();
    expect(fireEvent.keyDown(window, { key: "Escape" })).toBe(false);
    expect(first.onCancel).toHaveBeenCalledTimes(1);
    expect(first.onEnd).toHaveBeenCalledTimes(1);
    first.press(first.handle, 10);
    first.press(first.handle, 10);
    expect(first.onCancel).toHaveBeenCalledTimes(2);
    expect(first.onMove).not.toHaveBeenCalled();
  });

  it("is put down by any other key, which is left to do what it does", () => {
    const { onEnd, onCancel } = setup();
    expect(fireEvent.keyDown(window, { key: "ArrowRight" })).toBe(true);
    expect(onEnd).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });
});
