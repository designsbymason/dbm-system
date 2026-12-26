import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from "react";
import type { InputSize } from "../../atoms/Input";

/** What characters a `PinInput` accepts. */
export type PinInputType = "numeric" | "alphanumeric" | "text";

/** The text a `PinInput` writes itself. */
export interface PinInputLabels {
  /** The accessible name of the show/hide button. @default "Show code" */
  reveal: string;
  /** Announced to screen readers when `isLoading` starts. @default "Verifying code" */
  loading: string;
  /** The message a form shows for a code that is started but short. @default "Enter the whole code" */
  incomplete: string;
}

/** A case a `PinInput` writes everything in. */
export type PinInputTransform = "uppercase" | "lowercase";

export interface PinInputProps
  extends Omit<
    ComponentPropsWithoutRef<"input">,
    | "type"
    | "size"
    | "value"
    | "defaultValue"
    | "onChange"
    | "maxLength"
    | "minLength"
    | "pattern"
    | "inputMode"
    | "placeholder"
    | "prefix"
  > {
  /**
   * The number of characters in the code, drawn as one cell each.
   * @default 6
   */
  length?: number;
  /**
   * Which characters are accepted. `numeric` takes digits only and asks a phone for its number pad;
   * `alphanumeric` takes letters of any script and digits; `text` takes letters only, of any script. Digits typed in another
   * script (Arabic, Persian, full-width) are accepted and written as 0 to 9, in the field and in the value you are given. Anything else a
   * person types or pastes is dropped, so a pasted `123-456` becomes `123456`.
   * @default "numeric"
   */
  type?: PinInputType;
  /**
   * Writes everything typed, pasted or passed in in one case, for a code that is displayed in capitals but
   * entered either way. The value you are given back is the converted one.
   */
  transform?: PinInputTransform;
  /**
   * The controlled value, a plain string. Pair with `onValueChange`, or the code will appear frozen.
   */
  value?: string;
  /**
   * The initial value when uncontrolled.
   * @default ""
   */
  defaultValue?: string;
  /**
   * Called with the whole code each time it changes, as the person types, pastes or deletes.
   */
  onValueChange?: (value: string) => void;
  /**
   * Called with the whole code when a change fills every cell, and not for a value you pass in. Use it to submit
   * automatically.
   */
  onComplete?: (value: string) => void;
  /**
   * The box of each cell, on the shared size scale. A cell is as tall as an `Input` or `Button` of the same step.
   * @default "md"
   */
  size?: InputSize;
  /**
   * Splits the cells into groups of these sizes, for a code read in chunks (`[3, 3]` for `123 456`). The sizes
   * should add up to `length`; any cells left over make a last group.
   */
  groups?: number[];
  /**
   * What is drawn between groups.
   * @default A dash
   */
  separator?: ReactNode;
  /**
   * A hint drawn in each empty cell, one character per cell; a single character is repeated in every cell
   * (`"○"`, or an emoji). Decorative: it is not read out.
   */
  placeholder?: string;
  /**
   * Hides each character behind a dot, for a PIN rather than a code that arrives by text message. Set
   * `revealable` to let the person look.
   * @default false
   */
  mask?: boolean;
  /**
   * Adds a button that shows and hides a masked code. Ignored without `mask`.
   * @default false
   */
  revealable?: boolean;
  /**
   * Whether a masked code is showing. Pair with `onRevealedChange`.
   */
  revealed?: boolean;
  /**
   * Whether a masked code starts showing, when uncontrolled.
   * @default false
   */
  defaultRevealed?: boolean;
  /**
   * Called when the show/hide button is pressed, with whether the code is now showing.
   */
  onRevealedChange?: (revealed: boolean) => void;
  /**
   * Shows that the code is being checked (set it from `onComplete` until you have an answer): a spinner after the
   * cells, the field set aside from editing (it keeps focus and its value) and the state announced to screen
   * readers.
   * @default false
   */
  isLoading?: boolean;
  /**
   * Marks the code as invalid, visually and with `aria-invalid`. When it becomes true after the field is
   * on the page, the cells shake once (not for people who have asked for reduced motion).
   * @default false
   */
  hasError?: boolean;
  /**
   * Disables the field and the show/hide button.
   * @default false
   */
  disabled?: boolean;
  /**
   * Stops editing without disabling the field: the cells can still be focused and read.
   * @default false
   */
  readOnly?: boolean;
  /**
   * Makes the code required for form validation. A code that is started but short also fails validation.
   * @default false
   */
  required?: boolean;
  /**
   * Focuses the field on mount, with the first empty cell active. Use sparingly: it can disorient people using
   * assistive technology and open a phone's keyboard before they have asked for it.
   * @default false
   */
  autoFocus?: boolean;
  /**
   * The browser's autofill hint. The default lets a phone offer a code that has just arrived by text message.
   * @default "one-time-code"
   */
  autoComplete?: string;
  /**
   * The name the code is submitted under in a surrounding `<form>`, as one string.
   */
  name?: string;
  /**
   * Text this component writes itself, for translation. Missing keys keep their English defaults.
   * @default { reveal: "Show code", loading: "Verifying code", incomplete: "Enter the whole code" }
   */
  labels?: Partial<PinInputLabels>;
  /**
   * The accessible name of the field when there is no visible label.
   */
  "aria-label"?: string;
  /**
   * The id of the element that names the field.
   */
  "aria-labelledby"?: string;
  /**
   * The id of the helper or error text that describes the field.
   */
  "aria-describedby"?: string;
  /**
   * The id of the native `<input>`, so a `FieldLabel`'s `htmlFor` can point at it.
   */
  id?: string;
  /**
   * Extra classes, on the outermost box.
   */
  className?: string;
  /**
   * Inline styles, on the outermost box.
   */
  style?: CSSProperties;
  /**
   * A test identifier, on the native `<input>`.
   */
  "data-testid"?: string;
}
