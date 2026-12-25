import { CaretDownIcon, CaretUpIcon } from "@dbm-system/icons";
import { cx, mergeDefined, mergeRefs } from "@dbm-system/utils";
import { forwardRef, useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { Icon } from "../../atoms/Icon";
import { Input } from "../../atoms/Input";
import type { InputSize } from "../../atoms/Input";
import { useProvidedLabels } from "../../internal/useProvidedLabels";
import styles from "./NumberInput.module.css";
import type { NumberInputLabels, NumberInputProps } from "./NumberInput.types";

const stepperIconSizeForInputSize: Record<InputSize, "xs" | "sm"> = {
  xs: "xs",
  sm: "xs",
  md: "xs",
  lg: "sm",
  xl: "sm",
};

const stepperSizeClass: Record<InputSize, string | undefined> = {
  xs: styles.stepperXs,
  sm: styles.stepperSm,
  md: styles.stepperMd,
  lg: styles.stepperLg,
  xl: styles.stepperXl,
};

const defaultLabels: NumberInputLabels = {
  increase: "Increase value",
  decrease: "Decrease value",
  clear: "Clear",
};

// The decimal places of a number, exponent notation included (`0.25` → 2, `1e-7` → 7, `3` → 0).
function decimalPlacesOf(value: number): number {
  const [, fraction = "", exponent = "0"] = /^-?\d+(?:\.(\d+))?(?:e([+-]\d+))?$/.exec(String(value)) ?? [];
  return Math.min(100, Math.max(0, fraction.length - Number(exponent)));
}

function parse(raw: string): number | undefined {
  const parsed = raw === "" ? undefined : Number(raw);
  return Number.isNaN(parsed) ? undefined : parsed;
}

function format(value: number | undefined): string {
  return value === undefined ? "" : String(value);
}

/**
 * A number input with increment/decrement stepper buttons, wrapping
 * `Input`. Works with real numbers throughout — `value`/`defaultValue`/
 * `onValueChange` are all typed `number`, not strings to parse yourself —
 * while the raw native `onChange` (string-based, firing only on direct
 * typing) is still available for anyone who needs it. `min`/`max` bound
 * the stepper buttons (each disables once the value reaches that edge) and
 * pass straight through as native HTML5 validation attributes; typing
 * itself isn't force-clamped, matching a native `<input type="number">`'s
 * own unopinionated behavior. `ref` forwards to the native `<input>`
 * element, same as `Input`'s own.
 *
 * @example
 * ```tsx
 * <NumberInput defaultValue={1} min={0} max={10} />
 * <NumberInput value={quantity} onValueChange={setQuantity} step={0.5} />
 * <NumberInput hasError min={0} />
 * ```
 */
export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      size = "md",
      value,
      defaultValue,
      onValueChange,
      onChange,
      min,
      max,
      step = 1,
      onClear,
      labels: ownLabels,
      disabled,
      readOnly,
      className,
      ...props
    },
    ref,
  ) => {
    const labelOverrides = useProvidedLabels("NumberInput", ownLabels);
    const inputRef = useRef<HTMLInputElement>(null);
    const isControlled = value !== undefined;
    const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
    const effectiveValue = isControlled ? value : uncontrolledValue;
    const labels = mergeDefined(defaultLabels, labelOverrides);

    // The text as typed. It is what the field shows for as long as it means the current value, so "1.0", "-0", "007"
    // and "1e3" are not rewritten to "1", "0", "7" and "1000" under the person's fingers.
    const [draft, setDraft] = useState<string | null>(null);
    const text = draft !== null && parse(draft) === effectiveValue ? draft : format(effectiveValue);

    const commit = (next: number | undefined) => {
      if (!isControlled) setUncontrolledValue(next);
      onValueChange?.(next);
    };

    // Rounds away floating-point drift (`0.1 + 0.2`) to the finer of the value's and the step's own precision, so
    // 1.25 + 0.5 stays 1.75, then keeps the result inside the bounds.
    const stepFrom = (base: number, direction: 1 | -1) => {
      const decimals = Math.max(decimalPlacesOf(base), decimalPlacesOf(step));
      let result = Number((base + direction * step).toFixed(decimals));
      if (min !== undefined) result = Math.max(min, result);
      if (max !== undefined) result = Math.min(max, result);
      return result;
    };

    const handleStep = (direction: 1 | -1) => {
      // The first press on an empty field lands on the bound it steps away from (+ on `min`, − on `max`); without
      // that bound it steps from zero.
      const bound = direction === 1 ? min : max;
      setDraft(null);
      commit(effectiveValue === undefined ? (bound ?? stepFrom(0, direction)) : stepFrom(effectiveValue, direction));
      inputRef.current?.focus();
    };

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      setDraft(event.target.value);
      commit(parse(event.target.value));
      onChange?.(event);
    };

    // A form's reset puts an uncontrolled field back to its `defaultValue`; a controlled one keeps showing `value`.
    // Read through a ref so the listener is added once and sees the latest render.
    const initialValue = useRef(defaultValue);
    const handleReset = useRef<() => void>(() => {});
    handleReset.current = () => {
      const next = isControlled ? value : initialValue.current;
      setDraft(null);
      if (inputRef.current) inputRef.current.value = format(next);
      if (!isControlled && next !== uncontrolledValue) commit(next);
    };

    useEffect(() => {
      const root = inputRef.current?.getRootNode();
      if (!root) return;
      let timer: number | undefined;
      // Waits a task, so a handler that cancels the reset has had its say.
      const onReset = (event: Event) => {
        if (event.target !== inputRef.current?.form) return;
        timer = window.setTimeout(() => {
          if (!event.defaultPrevented) handleReset.current();
        });
      };
      root.addEventListener("reset", onReset);
      return () => {
        root.removeEventListener("reset", onReset);
        window.clearTimeout(timer);
      };
    }, []);

    // Unlike `Input`'s own `onClear` — a bare notification with no value of
    // its own to clear — `NumberInput` tracks its own value (controlled or
    // not), so the clear button needs to actually reset it via `commit`,
    // the same path the stepper buttons and typing both already go
    // through. Passing `onClear` straight through to `Input` (the original
    // implementation) only ever fired the caller's own callback: it never
    // touched `uncontrolledValue`, so an uncontrolled field's displayed
    // value silently stayed put after a "successful" clear — found during
    // this component's own final review pass, since neither the unit test
    // nor the interaction story for this button asserted the value
    // actually changed, only that the callback fired.
    const handleClear = () => {
      setDraft(null);
      commit(undefined);
      onClear?.();
    };

    const stepperDisabled = disabled || readOnly;
    const incrementDisabled =
      stepperDisabled ||
      (max !== undefined && effectiveValue !== undefined && effectiveValue >= max);
    const decrementDisabled =
      stepperDisabled ||
      (min !== undefined && effectiveValue !== undefined && effectiveValue <= min);

    return (
      <Input
        ref={mergeRefs(ref, inputRef)}
        {...props}
        type="number"
        size={size}
        disabled={disabled}
        readOnly={readOnly}
        value={text}
        onChange={handleChange}
        onClear={onClear ? handleClear : undefined}
        labels={{ clear: labels.clear }}
        min={min}
        max={max}
        step={step}
        className={cx(styles.wrapper, className)}
        suffix={
          <div className={cx(styles.stepper, stepperSizeClass[size])}>
            <button
              type="button"
              aria-label={labels.increase}
              disabled={incrementDisabled}
              className={styles.stepperButton}
              onClick={() => handleStep(1)}
            >
              <Icon icon={CaretUpIcon} size={stepperIconSizeForInputSize[size]} />
            </button>
            <button
              type="button"
              aria-label={labels.decrease}
              disabled={decrementDisabled}
              className={styles.stepperButton}
              onClick={() => handleStep(-1)}
            >
              <Icon icon={CaretDownIcon} size={stepperIconSizeForInputSize[size]} />
            </button>
          </div>
        }
      />
    );
  },
);

NumberInput.displayName = "NumberInput";
