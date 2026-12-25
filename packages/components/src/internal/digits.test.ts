import { describe, expect, it } from "vitest";
import { digitValue, toPlainDigits } from "./digits";

describe("digits in any script", () => {
  it("reads a digit's value whatever its script, and nothing else", () => {
    expect(digitValue("7")).toBe(7);
    expect(digitValue("٣")).toBe(3); // Arabic-Indic
    expect(digitValue("۰")).toBe(0); // Extended Arabic-Indic
    expect(digitValue("४")).toBe(4); // Devanagari
    expect(digitValue("０")).toBe(0); // fullwidth
    expect(digitValue("𝟘")).toBe(0); // styled: these runs follow each other with no gap
    expect(digitValue("𝟿")).toBe(9);
    expect(digitValue("a")).toBeUndefined();
    expect(digitValue("²")).toBeUndefined();
    expect(digitValue("½")).toBeUndefined();
    expect(digitValue("")).toBeUndefined();
    expect(digitValue("12")).toBeUndefined();
  });

  it("writes every digit in a text as 0 to 9 and leaves the rest", () => {
    expect(toPlainDigits("٤٨٢١")).toBe("4821");
    expect(toPlainDigits("۴۸۲۱")).toBe("4821");
    expect(toPlainDigits("４８-２１")).toBe("48-21");
    expect(toPlainDigits("0123456789")).toBe("0123456789");
    expect(toPlainDigits("AB-é ½")).toBe("AB-é ½");
  });
});
