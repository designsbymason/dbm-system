import { createElement, lazy } from "react";
import type { ComponentType, ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { elementName, elementType, isElementOf } from "./partType";

const Part = () => null;
Part.displayName = "Thing.Part";
const Other = () => null;

/** An element as React gives it to a client component when it was written in a server file: its type is a reference to the component. */
const fromServer = (component: ComponentType, read: () => unknown = () => component): ReactElement =>
  createElement({ $$typeof: Symbol.for("react.lazy"), _payload: { status: "fulfilled", value: component }, _init: read } as unknown as ComponentType);

describe("partType", () => {
  it("recognises an element written in a client file and one written in a server file", () => {
    for (const element of [<Part key="a" />, fromServer(Part)]) {
      expect(elementType(element)).toBe(Part);
      expect(isElementOf(element, Part)).toBe(true);
      expect(isElementOf(element, Other)).toBe(false);
      expect(elementName(element)).toBe("Thing.Part");
    }
  });

  it("is false for text, nothing and a native element", () => {
    for (const child of ["text", 3, null, undefined, false, <div key="d" />]) expect(isElementOf(child, Part)).toBe(false);
    expect(elementName(<div />)).toBeUndefined();
  });

  it("suspends while the reference's code is loading, as drawing it would", () => {
    const pending = Promise.resolve();
    const element = fromServer(Part, () => {
      throw pending;
    });
    let thrown: unknown;
    try {
      elementType(element);
    } catch (error) {
      thrown = error;
    }
    expect(thrown).toBe(pending);
  });

  it("leaves an app's own React.lazy component alone, without loading it", () => {
    const load = vi.fn(() => Promise.resolve({ default: Part }));
    const Lazy = lazy(load);
    expect(isElementOf(<Lazy />, Part)).toBe(false);
    expect(load).not.toHaveBeenCalled();
  });
});
