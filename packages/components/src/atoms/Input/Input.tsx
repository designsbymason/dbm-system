import { XIcon } from "@dbm-system/icons";
import { cx, mergeDefined, mergeRefs } from "@dbm-system/utils";
import { cloneElement, forwardRef, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { ChangeEvent, MouseEvent as ReactMouseEvent } from "react";
import { Icon } from "../Icon";
import { useFormReset } from "../../internal/useFormReset";
import { warnOnce } from "../../internal/warnOnce";
import { useFormatNumber, useProvidedLabels } from "../../internal/useProvidedLabels";
import styles from "./Input.module.css";
import type { InputLabels, InputProps, InputSize } from "./Input.types";
import { isElementOf } from "../../internal/partType";

const defaultLabels: InputLabels = { clear: "Clear" };

// An `<Icon>` passed straight into `prefix`/`suffix` with no `size` of its own takes the step used for the clear icon (the same step as the input
// (the clear icon's)), so it scales with `size`. An icon that sets a `size`, anything wrapped, and plain text are drawn as written.
function sizeAffixIcon(affix: ReactNode, size: InputSize): ReactNode {
  if (isElementOf<{ size?: string }>(affix, Icon) && affix.props.size === undefined) {
    return cloneElement(affix, { size: clearIconSizeForInputSize[size] });
  }
  return affix;
}

// A slot's plain text gets its own element, so that a long one can be cut short with an ellipsis instead of pushing the input away.
function affixContent(affix: ReactNode, size: InputSize): ReactNode {
  return typeof affix === "string" || typeof affix === "number" ? <span className={styles.affixText}>{affix}</span> : sizeAffixIcon(affix, size);
}

const sizeClass: Record<InputSize, string | undefined> = {
  xs: styles.sizeXs,
  sm: styles.sizeSm,
  md: styles.sizeMd,
  lg: styles.sizeLg,
  xl: styles.sizeXl,
};

// The clear button is a dedicated, locally-implemented control rather than
// the shared `IconButton` atom (2026-08-29, review finding) — same
// reasoning as Tag's own remove button (2026-08-25 review): `IconButton`'s
// size steps are self-contained boxes calibrated to match Button's/Input's
// own *full* outer height, so even its smallest step (xs, 30px) is taller
// than this row's own text content at every Input size — it would always
// dominate the flex row's height and force the wrapper taller than
// intended, and its box/icon never scaled with Input's own `size` prop
// regardless. The icon itself renders one size step down from Input's own
// `size`, same principle as `Tag`'s own `iconSizeForTagSize` — the button
// then gets real padding around that icon for a comfortable hit area
// (`clearButtonSizeClass` below, keyed by Input's own size), with a
// compensating negative margin in Input.module.css so the padded box
// still doesn't inflate `.wrapper` past the Button-matched height.
const clearIconSizeForInputSize: Record<InputSize, "xs" | "sm" | "md" | "lg" | "xl"> = {
  xs: "xs",
  sm: "sm",
  md: "md",
  lg: "lg",
  xl: "xl",
};

// Keyed by Input's own `size`: the hit-area padding and its compensating
// margin (Input.module.css) depend on each Input size's own font-size/
// line-height envelope as well as its icon size.
const clearButtonSizeClass: Record<InputSize, string | undefined> = {
  xs: styles.clearXs,
  sm: styles.clearSm,
  md: styles.clearMd,
  lg: styles.clearLg,
  xl: styles.clearXl,
};

/**
 * A text input with optional leading/trailing slots (icons, currency
 * symbols, unit labels), an optional clear button, an error state, and an
 * optional live character count when `maxLength` is set, which also describes
 * the field. `ref` forwards
 * to the native `<input>` element, not the wrapper, so `.focus()`/`.value`
 * work as expected; `className`/`style` both apply to the wrapper (the
 * visual input box) — clicking anywhere in that box, including the
 * `prefix`/`suffix` slots, focuses the input, matching a native input's
 * own click-anywhere-in-box behavior.
 *
 * @example
 * ```tsx
 * <Input placeholder="Search" prefix={<Icon icon={MagnifyingGlassIcon} />} />
 * <Input hasError suffix="@example.com" />
 * <Input value={query} onChange={(e) => setQuery(e.target.value)} onClear={() => setQuery("")} />
 * <Input maxLength={280} showCount />
 * ```
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      prefix,
      suffix,
      hasError = false,
      size = "md",
      className,
      style,
      disabled,
      readOnly,
      onClear,
      onChange,
      value: valueProp,
      defaultValue,
      maxLength,
      showCount = false,
      formatNumber: ownFormatNumber,
      labels: ownLabels,
      "aria-describedby": describedBy,
      ...props
    },
    ref,
  ) => {
    const labelOverrides = useProvidedLabels("Input", ownLabels);
    const formatNumber = useFormatNumber(ownFormatNumber);
    const inputRef = useRef<HTMLInputElement>(null);
    const labels = mergeDefined(defaultLabels, labelOverrides);
    const countId = useId();
    // `null` is not in the type, but data on its way is often `null`: it is drawn as an empty controlled field.
    const isNull = (valueProp as unknown) === null;
    if (isNull) warnOnce("Input: `value` is null, so the field is drawn empty. Pass an empty string.");
    const value = isNull ? "" : valueProp;
    const isControlled = value !== undefined;
    const [typedLength, setTypedLength] = useState(() => String(defaultValue ?? "").length);
    // A controlled field counts what it shows, so an edit the owner refuses is not counted.
    const length = isControlled ? String(value).length : typedLength;
    const showClear = Boolean(onClear) && !readOnly && length > 0;
    const showCountText = showCount && maxLength != null;

    // An uncontrolled value can change without an event: a form's reset, or `onClear` writing it through the ref.
    const readValue = () => setTypedLength(inputRef.current?.value.length ?? 0);
    useFormReset(() => inputRef.current, inputRef, readValue);

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      setTypedLength(event.target.value.length);
      onChange?.(event);
    };

    const handleWrapperMouseDown = (
      event: ReactMouseEvent<HTMLSpanElement>,
    ) => {
      const target = event.target as HTMLElement;
      // A press inside a portaled part of a slot (a popover's panel) reaches this handler through React, but is not in the box.
      if (!event.currentTarget.contains(target)) return;
      // Don't steal focus from the input itself, or from an interactive
      // element nested in `prefix`/`suffix` (e.g. the clear button below).
      if (
        target === inputRef.current ||
        target.closest("button, a, input, select, textarea")
      ) {
        return;
      }
      event.preventDefault();
      inputRef.current?.focus();
    };

    return (
      // eslint-disable-next-line jsx-a11y/no-static-element-interactions -- this span isn't its own interactive widget; it's a hit-area extension that forwards mousedown to the already fully keyboard-navigable <input> inside it, same as clicking a <label>. No role/keyboard handling is needed since the wrapper itself does nothing independently interactive.
      <span
        onMouseDown={handleWrapperMouseDown}
        className={cx(
          styles.wrapper,
          sizeClass[size],
          hasError && styles.error,
          disabled && styles.disabled,
          className,
        )}
        style={style}
      >
        {prefix && <span className={styles.affix}>{affixContent(prefix, size)}</span>}
        {/* `{...props}` is spread before the computed `aria-invalid` so a
            same-named prop a consumer passes can never silently override
            it — the JSX-attribute-ordering bug already found and fixed on
            Skeleton/ProgressBar/ProgressCircle/Spinner/Button/IconButton/
            Checkbox/FieldError (05-component-api-conventions.md §3).
            `disabled`/`className`/`style`/`value`/`defaultValue`/`onChange`/
            `maxLength` are already destructured out above, so they can't
            collide via the spread regardless of order — only
            `aria-invalid` was ever at risk here. */}
        <input
          ref={mergeRefs(ref, inputRef)}
          disabled={disabled}
          readOnly={readOnly}
          className={styles.input}
          value={value}
          defaultValue={defaultValue}
          maxLength={maxLength}
          onChange={handleChange}
          {...props}
          aria-describedby={cx(describedBy, showCountText && countId) || undefined}
          aria-invalid={hasError || undefined}
        />
        {suffix && <span className={styles.affix}>{affixContent(suffix, size)}</span>}
        {showCountText && (
          <span id={countId} className={styles.count} data-widest={`${formatNumber(maxLength)}/${formatNumber(maxLength)}`}>
            {formatNumber(length)}/{formatNumber(maxLength)}
          </span>
        )}
        {/* Not drawn while read-only, as the date and time fields' own buttons are not; disabled with a disabled field. */}
        {showClear && (
          <button
            type="button"
            aria-label={labels.clear}
            disabled={disabled}
            className={cx(styles.clear, clearButtonSizeClass[size])}
            onClick={() => {
              onClear?.();
              readValue();
              inputRef.current?.focus();
            }}
          >
            <Icon icon={XIcon} size={clearIconSizeForInputSize[size]} tone="default" />
          </button>
        )}
      </span>
    );
  },
);

Input.displayName = "Input";
