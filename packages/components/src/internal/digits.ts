// Digits a person types in any script (Arabic, Persian, Devanagari, full-width and the rest), read as 0 to 9. Shared by
// every field that takes digits one character at a time: `DatePicker`, `TimePicker` and `PinInput`.

const DECIMAL_DIGIT = /^\p{Nd}$/u;

/** The digit `character` stands for in any script, or `undefined` if it isn't a decimal digit. */
export function digitValue(character: string): number | undefined {
  if (!DECIMAL_DIGIT.test(character)) return undefined;
  // Full-width and styled digits (𝟜) have a plain form of their own.
  const plain = character.normalize("NFKC");
  // Decimal digits sit in unbroken runs of ten, starting at a zero: walk down to it.
  let code = plain.codePointAt(0)!;
  let offset = 0;
  while (code > 0 && DECIMAL_DIGIT.test(String.fromCodePoint(code - 1)) && offset < 9) {
    code -= 1;
    offset += 1;
  }
  return offset;
}

/** The text with every decimal digit, whatever its script, written as 0 to 9, and everything else left as it is. */
export function toPlainDigits(text: string): string {
  return text.replace(/\p{Nd}/gu, (character) => String(digitValue(character) ?? character));
}
