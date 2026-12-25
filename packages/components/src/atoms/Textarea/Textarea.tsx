import { XIcon } from "@dbm-system/icons";
import { cx, mergeDefined, mergeRefs } from "@dbm-system/utils";
import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { InputEvent } from "react";
import { Icon } from "../Icon";
import { useFormReset } from "../../internal/useFormReset";
import { warnOnce } from "../../internal/warnOnce";
import { useFormatNumber, useProvidedLabels } from "../../internal/useProvidedLabels";
import styles from "./Textarea.module.css";
import type { TextareaLabels, TextareaProps, TextareaSize } from "./Textarea.types";

const defaultLabels: TextareaLabels = { clear: "Clear" };

const sizeClass: Record<TextareaSize, string | undefined> = {
  xs: styles.sizeXs,
  sm: styles.sizeSm,
  md: styles.sizeMd,
  lg: styles.sizeLg,
  xl: styles.sizeXl,
};

// The clear button's icon is the same step as Textarea's own `size` — the
// same mapping as Input's own `clearIconSizeForInputSize` — since Textarea
// shares Input's exact size scale/tokens (see Textarea.module.css's own "shared with
// Input" comment on its size classes).
const clearIconSizeForTextareaSize: Record<TextareaSize, "xs" | "sm" | "md" | "lg" | "xl"> = {
  xs: "xs",
  sm: "sm",
  md: "md",
  lg: "lg",
  xl: "xl",
};

/**
 * A multi-line text input, sharing `Input`'s size scale, error state, and
 * token-driven visual treatment. Supports `autoResize` to grow with its
 * content instead of scrolling internally — optionally bounded by
 * `minRows`/`maxRows` — an optional clear button via `onClear`, and an
 * optional live character count when `maxLength` is set, which also describes
 * the field. `ref` forwards
 * to the native `<textarea>` element; `className`/`style` both apply to
 * the wrapper (the visual textarea box).
 *
 * @example
 * ```tsx
 * <Textarea placeholder="Add a comment" />
 * <Textarea autoResize defaultValue="Grows with content…" />
 * <Textarea autoResize minRows={3} maxRows={8} />
 * <Textarea value={value} onChange={(e) => setValue(e.target.value)} onClear={() => setValue("")} />
 * <Textarea maxLength={280} showCount />
 * <Textarea hasError />
 * ```
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      hasError = false,
      size = "md",
      autoResize = false,
      resize = "vertical",
      minRows,
      maxRows,
      showCount = false,
      formatNumber: ownFormatNumber,
      className,
      style,
      disabled,
      readOnly,
      rows = 3,
      maxLength,
      value: valueProp,
      defaultValue,
      onClear,
      onInput,
      labels: ownLabels,
      "aria-describedby": describedBy,
      ...props
    },
    ref,
  ) => {
    const labelOverrides = useProvidedLabels("Textarea", ownLabels);
    const formatNumber = useFormatNumber(ownFormatNumber);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const labels = mergeDefined(defaultLabels, labelOverrides);
    const countId = useId();
    // `null` is not in the type, but data on its way is often `null`: it is drawn as an empty controlled field.
    const isNull = (valueProp as unknown) === null;
    if (isNull) warnOnce("Textarea: `value` is null, so the field is drawn empty. Pass an empty string.");
    const value = isNull ? "" : valueProp;
    const isControlled = value !== undefined;
    const [typedLength, setTypedLength] = useState(() => String(defaultValue ?? "").length);
    // A controlled field counts what it shows, so an edit the owner refuses is not counted.
    const length = isControlled ? String(value).length : typedLength;
    const showClear = Boolean(onClear) && !readOnly && length > 0;

    // Row-count bounds are converted to pixels from the textarea's own
    // *actual rendered* line-height/padding (read fresh each resize, not
    // memoized) so they track the current `size` step and theme correctly
    // — a fixed pixel-per-row guess would drift the moment either changes.
    // `line-height: normal` (this component sets none of its own) still
    // resolves to a real computed pixel value via `getComputedStyle` in
    // every evergreen browser, so no fallback is needed in practice; the
    // `|| fontSize * 1.2` guard exists only for a hypothetical
    // environment where that resolution doesn't happen.
    const getRowBoundsPx = useCallback(
      (el: HTMLTextAreaElement) => {
        const computed = getComputedStyle(el);
        const lineHeight =
          parseFloat(computed.lineHeight) ||
          parseFloat(computed.fontSize) * 1.2;
        const paddingBlock =
          parseFloat(computed.paddingTop) +
          parseFloat(computed.paddingBottom);
        return {
          minHeightPx:
            minRows != null ? lineHeight * minRows + paddingBlock : undefined,
          maxHeightPx:
            maxRows != null ? lineHeight * maxRows + paddingBlock : undefined,
        };
      },
      [minRows, maxRows],
    );

    // Memoized (rather than a plain function redefined every render) so
    // the `useLayoutEffect` below can depend on it directly instead of on
    // `minRows`/`maxRows` — `react-hooks/exhaustive-deps` can't otherwise
    // prove that listing the raw props covers a function that reads them
    // only transitively, through `getRowBoundsPx`, and flags a genuine
    // missing-dependency warning without this.
    const resizeToFitContent = useCallback(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.style.height = "auto";
      const natural = el.scrollHeight;
      // Nothing to measure while it isn't laid out (a hidden tab or panel): `rows` sets the height until it is.
      if (natural === 0) {
        el.style.height = "";
        return;
      }
      const { minHeightPx, maxHeightPx } = getRowBoundsPx(el);
      let next = natural;
      if (minHeightPx != null) next = Math.max(next, minHeightPx);
      if (maxHeightPx != null) next = Math.min(next, maxHeightPx);
      el.style.height = `${next}px`;
      // Only `maxRows` needs internal scrolling once content genuinely
      // exceeds it (compared against `natural`, the unclamped height, not
      // `next`) — otherwise the box always grows to fit, so nothing ever
      // overflows and this stays "hidden" to avoid any UA-default
      // scrollbar flicker right at the exact-fit boundary.
      el.style.overflowY =
        maxHeightPx != null && natural > maxHeightPx ? "auto" : "hidden";
    }, [getRowBoundsPx]);

    const hasWarnedUnusedRowBoundsRef = useRef(false);
    const hasWarnedInvertedRowBoundsRef = useRef(false);
    if (process.env.NODE_ENV !== "production") {
      if (
        (minRows != null || maxRows != null) &&
        !autoResize &&
        !hasWarnedUnusedRowBoundsRef.current
      ) {
        hasWarnedUnusedRowBoundsRef.current = true;
        console.warn(
          "Textarea: `minRows`/`maxRows` were provided without `autoResize` — they only bound the auto-grow height, so they have no effect here. Pass `autoResize`, or remove `minRows`/`maxRows`.",
        );
      }
      if (
        minRows != null &&
        maxRows != null &&
        minRows > maxRows &&
        !hasWarnedInvertedRowBoundsRef.current
      ) {
        hasWarnedInvertedRowBoundsRef.current = true;
        console.warn(
          `Textarea: \`minRows\` (${minRows}) is greater than \`maxRows\` (${maxRows}) — the textarea will settle at \`maxRows\`' height, below its own stated minimum. Swap the two values, or remove one.`,
        );
      }
    }

    // Refits when what decides the height changes without an input event: a value set by the owner, the bounds,
    // `rows` or the type size.
    useLayoutEffect(() => {
      if (autoResize) resizeToFitContent();
    }, [autoResize, value, size, rows, resizeToFitContent]);

    // The text wraps differently in another width, and a field that was hidden has its first width when shown. Only a
    // change of width refits (the refit changes the height), in the next frame, so the observer never loops.
    useEffect(() => {
      const el = textareaRef.current;
      if (!autoResize || !el || typeof ResizeObserver === "undefined") return;
      let width = el.offsetWidth;
      let frame = 0;
      const observer = new ResizeObserver(() => {
        if (el.offsetWidth === width) return;
        width = el.offsetWidth;
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(resizeToFitContent);
      });
      observer.observe(el);
      // A web font that arrives late wraps the text differently in the same width.
      void document.fonts?.ready.then(resizeToFitContent);
      return () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
      };
    }, [autoResize, resizeToFitContent]);

    // An uncontrolled value can change without an event: a form's reset, or `onClear` writing it through the ref.
    const readValue = () => {
      setTypedLength(textareaRef.current?.value.length ?? 0);
      if (autoResize) resizeToFitContent();
    };
    useFormReset(() => textareaRef.current, textareaRef, readValue);

    const handleInput = (event: InputEvent<HTMLTextAreaElement>) => {
      setTypedLength(event.currentTarget.value.length);
      if (autoResize) resizeToFitContent();
      onInput?.(event);
    };

    const showCountText = showCount && maxLength != null;

    return (
      <div
        className={cx(
          styles.wrapper,
          sizeClass[size],
          hasError && styles.error,
          disabled && styles.disabled,
          onClear && styles.hasClear,
          onClear && !autoResize && resize !== "none" && styles.resizable,
          className,
        )}
        // Applies to the wrapper — the visible bordered/backgrounded box —
        // matching `className`'s own target, not the borderless inner
        // `<textarea>`. Previously unhandled entirely: `style` wasn't
        // destructured, so it fell into `{...props}` below and landed on
        // the `<textarea>` instead, where it had no visible effect for
        // anything targeting the box's own border/background (the same
        // "silently no-op" bug class `Input`'s own review found and fixed
        // for its identical wrapper/inner-element split).
        //
        // `resize` also lives here now, not on the `<textarea>` — found in
        // a live bug report: with `resize` on the textarea (a borderless,
        // backgroundless element filling this wrapper's own padding box),
        // dragging the native resize handle *did* widen the textarea's own
        // box (confirmed via `getBoundingClientRect()`), but this wrapper
        // — the only element with a visible border/background, and fixed
        // at `width: 100%` — never grew to match, so the textarea silently
        // overflowed past the wrapper's own right edge instead of visibly
        // resizing. Vertical resize never had this problem, since the
        // wrapper's *height* was already unconstrained (`auto`), so it
        // naturally grew to wrap the textarea's own resized height — the
        // fix makes width behave the same way, by making the wrapper
        // itself the element the browser actually resizes: `.textarea`
        // now fills it at `width: 100%; height: 100%` (see its own CSS
        // rule) and carries `resize: none` permanently, so there's a
        // single resize handle, on the one element a resize can actually
        // make visible.
        style={{ resize: autoResize ? "none" : resize, ...style }}
      >
        {/* `{...props}` is spread before the computed `aria-invalid` so a
            same-named prop a consumer passes can never silently override
            it — the JSX-attribute-ordering bug already found and fixed on
            Skeleton/ProgressBar/ProgressCircle/Spinner/Button/IconButton/
            Checkbox/FieldError/Input (05-component-api-conventions.md §3).
            `disabled`/`className`/`style`/`rows`/`maxLength`/`value`/
            `defaultValue`/`onClear`/`onInput` are already destructured out
            above, so they can't collide via the spread regardless of
            order — only `aria-invalid` was ever at risk here. */}
        <textarea
          ref={mergeRefs(ref, textareaRef)}
          disabled={disabled}
          readOnly={readOnly}
          className={styles.textarea}
          rows={rows}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          onInput={handleInput}
          {...props}
          aria-describedby={cx(describedBy, showCountText && countId) || undefined}
          aria-invalid={hasError || undefined}
        />
        {showCountText && (
          <span id={countId} className={styles.count}>
            {formatNumber(length)}/{formatNumber(maxLength)}
          </span>
        )}
        {showClear ? (
          <button
            type="button"
            aria-label={labels.clear}
            disabled={disabled}
            className={styles.clear}
            onClick={() => {
              onClear?.();
              readValue();
              textareaRef.current?.focus();
            }}
          >
            <Icon icon={XIcon} size={clearIconSizeForTextareaSize[size]} tone="default" />
          </button>
        ) : (
          // Holds the button's column, so the text doesn't rewrap as the button comes and goes.
          onClear && (
            <span aria-hidden="true" className={cx(styles.clear, styles.clearSpace)}>
              <Icon icon={XIcon} size={clearIconSizeForTextareaSize[size]} tone="default" />
            </span>
          )
        )}
      </div>
    );
  },
);

Textarea.displayName = "Textarea";
