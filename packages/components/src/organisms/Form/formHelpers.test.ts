import { describe, expect, it } from "vitest";
import { makeDefaultLabels, messageFor, type ConstraintControl } from "./formHelpers";
import type { FormLabels } from "./Form.types";

/** Every word the form writes, as a marker, so a sentence that is still English is a word no label reaches. */
const labels = {
  summaryTitle: (count) => `x-summaryTitle ${count}`,
  errorCount: (count) => `x-errorCount ${count}`,
  invalidValue: "x-invalidValue",
  requiredLegend: "x-requiredLegend",
  valueMissing: "x-valueMissing",
  typeMismatch: (type) => `x-typeMismatch ${type}`,
  patternMismatch: "x-patternMismatch",
  tooShort: (minimum) => `x-tooShort ${minimum}`,
  tooLong: (maximum) => `x-tooLong ${maximum}`,
  rangeUnderflow: (minimum) => `x-rangeUnderflow ${minimum}`,
  rangeOverflow: (maximum) => `x-rangeOverflow ${maximum}`,
  stepMismatch: "x-stepMismatch",
  badInput: "x-badInput",
  submitFailed: "x-submitFailed",
  validationFailed: "x-validationFailed",
} satisfies FormLabels;

const control = (flag: keyof ValidityState | null, extra: Record<string, unknown> = {}) =>
  ({
    name: "field",
    type: "text",
    validationMessage: "",
    willValidate: true,
    validity: flag === null ? {} : { [flag]: true },
    ...extra,
  }) as unknown as ConstraintControl;

describe("messageFor", () => {
  it("writes the sentence for each way a control can be wrong from the labels it is given", () => {
    expect(messageFor(control("valueMissing"), labels)).toBe("x-valueMissing");
    expect(messageFor(control("typeMismatch", { type: "email" }), labels)).toBe("x-typeMismatch email");
    expect(messageFor(control("patternMismatch"), labels)).toBe("x-patternMismatch");
    expect(messageFor(control("tooShort", { minLength: 3 }), labels)).toBe("x-tooShort 3");
    expect(messageFor(control("tooLong", { maxLength: 9 }), labels)).toBe("x-tooLong 9");
    expect(messageFor(control("rangeUnderflow", { min: "2" }), labels)).toBe("x-rangeUnderflow 2");
    expect(messageFor(control("rangeOverflow", { max: "8" }), labels)).toBe("x-rangeOverflow 8");
    expect(messageFor(control("stepMismatch"), labels)).toBe("x-stepMismatch");
    expect(messageFor(control("badInput"), labels)).toBe("x-badInput");
    expect(messageFor(control(null), labels)).toBe("x-invalidValue");
  });

  it("keeps a message the control wrote itself, and falls back to the browser's when no flag is set", () => {
    expect(messageFor(control("customError", { validationMessage: "Mine" }), labels)).toBe("Mine");
    expect(messageFor(control(null, { validationMessage: "Browser" }), labels)).toBe("Browser");
  });

  it("writes the defaults in English, through the number formatter it is given", () => {
    const defaults = makeDefaultLabels((value) => `#${value}`);
    expect(messageFor(control("tooShort", { minLength: 3 }), defaults)).toBe("Use at least #3 characters.");
    expect(messageFor(control("tooLong", { maxLength: 9 }), defaults)).toBe("Use #9 characters or fewer.");
  });
});
