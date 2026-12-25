import { XIcon } from "@dbm-system/icons";
import { cx, mergeDefined, mergeRefs, useAnnouncement, useRecentCommands, useResolvedResponsiveValue } from "@dbm-system/utils";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import type { ChangeEvent, CSSProperties, FocusEvent, KeyboardEvent, ReactNode } from "react";
import { ButtonGroupReset } from "../../atoms/Button/buttonGroupContext";
import { Icon } from "../../atoms/Icon";
import { VisuallyHidden } from "../../atoms/VisuallyHidden";
import { formatColor, hsvaToRgb, normalizeColor, parseColor, readColor } from "../../internal/color/colorValue";
import { useViewportRoom } from "../../internal/useViewportRoom";
import styles from "./ColorPicker.module.css";
import type { ColorPickerLabels, ColorPickerProps, ColorPickerSize } from "./ColorPicker.types";
import { ColorPickerPanel } from "./ColorPickerPanel";
import type { SwatchChoice } from "./ColorPickerPanel";
import { useColorPickerValue } from "./useColorPickerValue";
import { useDisabledByFieldset } from "../../internal/useDisabledByFieldset";
import { useFormReset } from "../../internal/useFormReset";
import { useProvidedDirection } from "../../internal/useProvidedDirection";
import { focusFirstControl } from "../../internal/focusFirstControl";
import { useFormatNumber, useProvidedLabels } from "../../internal/useProvidedLabels";

const defaultLabels: ColorPickerLabels = {
  value: "Color value",
  openPicker: "Choose color",
  pickerName: "Choose a color",
  clear: "Clear color",
  saturation: "Saturation",
  brightness: "Brightness",
  hue: "Hue",
  alpha: "Opacity",
  swatches: "Swatches",
  eyeDropper: "Pick a color from the screen",
  none: "No color",
  invalid: "Enter a color, such as #5548a4",
  hueText: (degrees) => `${degrees} degrees`,
  percentText: (percent) => `${percent}%`,
  chosen: (color) => `Color chosen: ${color}`,
  cleared: "Color cleared",
  channelName: (channel) => ({ r: "Red", g: "Green", b: "Blue", h: "Hue", s: "Saturation", l: "Lightness", c: "Chroma", a: "Opacity", hex: "Hex code" })[channel],
  channelLetter: (channel) => (channel === "hex" ? "Hex" : channel.toUpperCase()),
  recent: "Recent",
  copy: "Copy color",
  copied: "Color copied",
  copyFailed: "Could not copy the color",
  formatSwitch: "Color format",
  formatName: (format) => (format === "hex" ? "Hex" : format.toUpperCase()),
};

const sizeClass: Record<ColorPickerSize, string | undefined> = {
  xs: styles.sizeXs,
  sm: styles.sizeSm,
  md: styles.sizeMd,
  lg: styles.sizeLg,
  xl: styles.sizeXl,
};

const buttonClass: Record<ColorPickerSize, string | undefined> = {
  xs: styles.buttonXs,
  sm: styles.buttonSm,
  md: styles.buttonMd,
  lg: styles.buttonLg,
  xl: styles.buttonXl,
};

const iconSizeFor: Record<ColorPickerSize, "xs" | "sm" | "md" | "lg" | "xl"> = { xs: "xs", sm: "sm", md: "md", lg: "lg", xl: "xl" };

/** Gap between the field and the floating panel, and from the panel to the screen's edge. */
const SIDE_OFFSET = 4;
const EDGE_GAP = 8;
/** The least room (px) a full-width panel needs on its preferred side before it moves to the other. */
const MIN_ROOM = 360;

// `ref.focus()` goes to the first control inside (a form library focuses a field through its ref).
const focusesControl = focusFirstControl();

/**
 * A field for choosing a color: a swatch button that opens a panel, and a text entry that shows the color as text and takes
 * a typed or pasted one. The panel holds an area for saturation and brightness, a hue slider, an opacity slider (`alpha`),
 * a list of `swatches` and an eyedropper where the browser has one. The value is a string in `format`
 * (`"#5548a4"`), `""` for no color. Dragging reports every step through `onValueChange` and the settled color through
 * `onValueCommit`; typed text is read in any CSS spelling and committed with Enter or by leaving the field.
 *
 * `onFocus`/`onBlur` fire for the field as a whole, `name` and `required` give a surrounding form real checks, `inline`
 * draws the panel in place, and `presentation` makes it span the screen on a phone.
 *
 * @example
 * ```tsx
 * <ColorPicker aria-label="Brand color" defaultValue="#5548a4" swatches={["#5548a4", "#2e8a7d"]} onValueCommit={save} />
 * ```
 */
export const ColorPicker = forwardRef<HTMLDivElement, ColorPickerProps>(
  (
    {
      size = "md",
      hasError = false,
      value,
      defaultValue,
      onValueChange,
      onValueCommit,
      format: formatProp,
      defaultFormat = "hex",
      onFormatChange,
      showFormatSwitch = false,
      showChannelInputs = false,
      noneSwatch = false,
      showRecent = false,
      recentColors,
      onRecentColorsChange,
      maxRecent = 5,
      persistKey,
      storage = "local",
      copyButton = false,
      controllerRef,
      alpha = false,
      swatches: swatchProp,
      eyeDropper = false,
      commitOn = "change",
      clearable = false,
      onClear,
      name,
      form,
      required = false,
      disabled = false,
      readOnly = false,
      inline = false,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      side = "bottom",
      align = "start",
      presentation = "anchored",
      container,
      autoFocus = false,
      dir: dirProp,
      labels: ownLabels,
      formatNumber: ownFormatNumber,
      onFocus,
      onBlur,
      id,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      className,
      style,
      "data-testid": dataTestId,
      ...props
    },
    ref,
  ) => {
    const labelOverrides = useProvidedLabels("ColorPicker", ownLabels);
    const formatNumber = useFormatNumber(ownFormatNumber);
    const providedDir = useProvidedDirection();
    const dir = dirProp ?? providedDir;
    const labels = mergeDefined(defaultLabels, labelOverrides);
    const direction = dir === "rtl" ? "rtl" : "ltr";
    const [heldFormat, setHeldFormat] = useState(defaultFormat);
    const format = formatProp ?? heldFormat;
    // The recent colors: the app's list (`recentColors`), the browser's (`persistKey`, through `useRecentCommands`), or the picker's own.
    // Each is held as hex (`#rrggbb`, `#rrggbbaa` when not opaque), whatever `format` is.
    const limit = Math.max(0, Math.floor(maxRecent));
    const persisted = useRecentCommands(`color-picker:${persistKey ?? ""}`, { storage, max: limit });
    const [ownRecent, setOwnRecent] = useState<string[]>([]);
    const recentList = (recentColors !== undefined ? [...recentColors] : persistKey !== undefined ? persisted.recent : ownRecent).slice(0, limit);
    const recentRef = useRef(recentList);
    recentRef.current = recentList;
    const setRecent = (next: string[]) => {
      if (recentColors === undefined) {
        if (persistKey !== undefined) {
          // The stored list does its own ordering: a color is put first (moving up a repeat), and emptying forgets them all.
          if (next[0] === undefined) persisted.clear();
          else persisted.add(next[0]);
        } else setOwnRecent(next);
      }
      onRecentColorsChange?.(next);
    };
    const remember = (written: string) => {
      if (!showRecent || written === "") return;
      const color = parseColor(written);
      if (!color) return;
      const canonical = formatColor(color, "hex", true);
      setRecent([canonical, ...recentRef.current.filter((item) => item !== canonical)].slice(0, limit));
    };

    const { text, hsva, setHsva, setText, clear, reset } = useColorPickerValue({
      value,
      defaultValue,
      format,
      alpha,
      commitOn,
      onValueChange,
      onValueCommit: (written) => {
        remember(written);
        onValueCommit?.(written);
      },
    });
    const hasValue = text !== "";

    const entryRef = useRef<HTMLInputElement | null>(null);
    // Off by its own prop or by a `fieldset` around it, which the panel, the area and the sliders would not otherwise hear of.
    const off = useDisabledByFieldset(entryRef, disabled) || disabled;

    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
    const requestedOpen = (openProp ?? uncontrolledOpen) && !inline;
    const open = requestedOpen && !off && !readOnly;
    const setOpen = (next: boolean) => {
      if (openProp === undefined) setUncontrolledOpen(next);
      onOpenChange?.(next);
    };
    // A panel that stops being usable is closed, not only hidden: it must not come back when the field is enabled again.
    useEffect(() => {
      if ((off || readOnly) && requestedOpen) setOpen(false);
      // `setOpen` is a new function on every render and is not a reason to run this again.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [off, readOnly, requestedOpen]);
    const fullWidth = useResolvedResponsiveValue(presentation, "anchored") === "full-width";

    const swatches: SwatchChoice[] = [];
    const rejected: string[] = [];
    for (const entry of swatchProp ?? []) {
      const source = typeof entry === "string" ? entry : entry.value;
      const color = readColor(source, alpha);
      if (!color) {
        rejected.push(source);
        continue;
      }
      const written = formatColor(color, format, alpha);
      swatches.push({
        label: typeof entry === "string" ? written : (entry.label ?? written),
        color,
        css: formatColor(color, "rgb", true),
      });
    }

    const recent: SwatchChoice[] = [];
    if (showRecent) {
      for (const item of recentList) {
        const color = parseColor(item);
        if (color) recent.push({ label: formatColor(color, format, alpha), color, css: formatColor(color, "rgb", true) });
      }
    }

    // Development warnings: each is said once, when what it is about changes, and not on every render.
    const rejectedKey = rejected.join("\u0000");
    useEffect(() => {
      if (process.env.NODE_ENV === "production") return;
      if (value !== undefined && value !== "" && normalizeColor(value, format, alpha) === undefined) {
        console.warn(`ColorPicker: \`value\` ${JSON.stringify(value)} is not a color (use "#rrggbb", rgb(), hsl() or oklch()); treating it as empty.`);
      }
    }, [value, format, alpha]);
    useEffect(() => {
      if (process.env.NODE_ENV === "production" || rejectedKey === "") return;
      console.warn(`ColorPicker: \`swatches\` has entries that are not colors, left out: ${rejectedKey.split("\u0000").map((item) => JSON.stringify(item)).join(", ")}.`);
    }, [rejectedKey]);
    const recentPropsGiven = recentColors !== undefined || persistKey !== undefined || onRecentColorsChange !== undefined;
    useEffect(() => {
      if (process.env.NODE_ENV === "production") return;
      if (!showRecent && recentPropsGiven) {
        console.warn("ColorPicker: `recentColors`, `onRecentColorsChange` and `persistKey` have no effect without `showRecent`.");
      }
    }, [showRecent, recentPropsGiven]);
    useEffect(() => {
      if (process.env.NODE_ENV === "production") return;
      if (!ariaLabel && !ariaLabelledBy) {
        console.warn("ColorPicker: no accessible name — pass `aria-label`, or `aria-labelledby` pointing at a visible label (or put it in a `FormField`), so assistive tech has something to announce for the group.");
      }
    }, [ariaLabel, ariaLabelledBy]);
    useEffect(() => {
      if (process.env.NODE_ENV === "production") return;
      if (!["hex", "rgb", "hsl", "oklch"].includes(format)) {
        console.warn(`ColorPicker: \`format\` must be "hex", "rgb", "hsl" or "oklch"; got ${JSON.stringify(format)}.`);
      }
    }, [format]);

    // The text entry holds what is being typed until it is committed (Enter, or leaving it); `null` means "show the color".
    const [entry, setEntry] = useState<string | null>(null);
    const [invalidEntry, setInvalidEntry] = useState(false);
    const { message: announcement, announce } = useAnnouncement();
    const proxy = useRef<HTMLInputElement | null>(null);
    const areaRef = useRef<HTMLInputElement | null>(null);
    const group = useRef<HTMLDivElement | null>(null);
    const panel = useRef<HTMLDivElement | null>(null);
    const trigger = useRef<HTMLButtonElement | null>(null);
    const interactedOutside = useRef(false);
    // Where the panel was opened from, so closing puts focus back there: the text entry for `Alt`+`ArrowDown`, else the button.
    const openedFrom = useRef<"entry" | "button">("button");
    const inside = useRef(false);
    const inert = off || readOnly;
    const invalid = hasError || invalidEntry;

    useEffect(() => {
      if (autoFocus) entryRef.current?.focus();
    }, [autoFocus]);

    // The hidden input a form checks is told when the typed text is not a color, so its submit is refused with a message.
    // A message an app put there itself is left alone, and comes back once the text is readable.
    const writtenMessage = useRef("");
    const appMessage = useRef("");
    useEffect(() => {
      const input = proxy.current;
      if (!input) return;
      if (invalidEntry) {
        if (writtenMessage.current === "" || input.validationMessage !== writtenMessage.current) {
          appMessage.current = input.validity.customError ? input.validationMessage : "";
        }
        input.setCustomValidity(labels.invalid);
        writtenMessage.current = labels.invalid;
      } else if (writtenMessage.current !== "") {
        if (input.validationMessage === writtenMessage.current) input.setCustomValidity(appMessage.current);
        writtenMessage.current = "";
      }
    }, [invalidEntry, labels.invalid]);

    // `Escape` on typed text puts the color's text back and goes no further. The listener is on `window`, in the capture
    // phase, because a surrounding dialog listens for `Escape` on the document and would close before a handler here ran.
    const typing = entry !== null;
    useEffect(() => {
      if (!typing) return undefined;
      const onKeyDown = (event: globalThis.KeyboardEvent) => {
        if (event.key !== "Escape" || event.isComposing || event.composedPath()[0] !== entryRef.current) return;
        event.preventDefault();
        event.stopPropagation();
        setEntry(null);
        setInvalidEntry(false);
      };
      window.addEventListener("keydown", onKeyDown, true);
      return () => window.removeEventListener("keydown", onKeyDown, true);
    }, [typing]);

    // From outside, through `controllerRef`: one object for the picker's life, whose methods read the latest state.
    const latest = useRef({ open, inline, disabled: off, readOnly, setOpen, setRecent });
    latest.current = { open, inline, disabled: off, readOnly, setOpen, setRecent };
    useImperativeHandle(
      controllerRef,
      () => ({
        open: () => {
          const now = latest.current;
          if (now.open || now.inline || now.disabled || now.readOnly) return false;
          openedFrom.current = "button";
          now.setOpen(true);
          return true;
        },
        close: () => {
          if (!latest.current.open) return false;
          latest.current.setOpen(false);
          return true;
        },
        clearRecent: () => {
          if (recentRef.current.length === 0) return false;
          latest.current.setRecent([]);
          return true;
        },
        focus: () => {
          if (latest.current.disabled || !entryRef.current) return false;
          entryRef.current.focus();
          return true;
        },
        isOpen: () => latest.current.open,
      }),
      [],
    );

    const [copied, setCopied] = useState(false);
    const copiedTimer = useRef<number | undefined>(undefined);
    useEffect(() => () => window.clearTimeout(copiedTimer.current), []);
    const copy = async () => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // A browser that refuses (an insecure page, no permission) is told to the person, who can still copy the text by hand.
        announce(labels.copyFailed);
        return;
      }
      setCopied(true);
      announce(labels.copied);
      window.clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(() => setCopied(false), 1500);
    };

    const settle = () => {
      setEntry(null);
      setInvalidEntry(false);
    };

    const commitEntry = (): boolean => {
      if (entry === null) return true;
      const typed = entry.trim();
      if (typed === "") {
        settle();
        if (hasValue) {
          clear();
          announce(labels.cleared);
        }
        return true;
      }
      if (setText(typed)) {
        settle();
        announce(labels.chosen(normalizeColor(typed, format, alpha) ?? typed));
        return true;
      }
      setInvalidEntry(true);
      return false;
    };

    const onEntryKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Enter") {
        // An unreadable color keeps the form from submitting; a readable one is committed first.
        if (!commitEntry()) event.preventDefault();
      } else if (event.key === "ArrowDown" && event.altKey && !inline && !inert) {
        // The shortcut a combobox and a date field have: Alt+ArrowDown opens what the field chooses from.
        event.preventDefault();
        openedFrom.current = "entry";
        setOpen(true);
      }
    };

    // The format switch: the text is re-spelled (an uncontrolled value is held as written and re-spelled by the hook) and
    // the color is reported in the new format, the one moment the value's spelling changes without its color doing so.
    const changeFormat = (next: typeof format) => {
      if (next === format) return;
      if (formatProp === undefined) setHeldFormat(next);
      onFormatChange?.(next);
      if (hasValue) {
        const written = formatColor(hsvaToRgb(hsva), next, alpha);
        onValueChange?.(written);
        onValueCommit?.(written);
      }
    };

    const change = (next: typeof hsva, kind: "change" | "commit") => {
      settle();
      setHsva(next, kind);
    };

    const clearColor = () => {
      settle();
      clear();
      onClear?.();
      announce(labels.cleared);
      entryRef.current?.focus();
    };

    const pick = (swatch: SwatchChoice) => {
      settle();
      setText(swatch.css);
      announce(labels.chosen(swatch.label));
    };

    const pickNone = () => {
      settle();
      clear();
      announce(labels.cleared);
    };

    const pickFromScreen = (hex: string) => {
      settle();
      if (setText(hex)) announce(labels.chosen(normalizeColor(hex, format, alpha) ?? hex));
    };

    // The field as a whole, for `onFocus`/`onBlur`: the group and the portaled panel are one thing.
    const within = (node: EventTarget | null) =>
      node instanceof Node && (group.current?.contains(node) === true || panel.current?.contains(node) === true);
    const onGroupFocus = (event: FocusEvent<HTMLDivElement>) => {
      if (inside.current) return;
      inside.current = true;
      onFocus?.(event);
    };
    const onGroupBlur = (event: FocusEvent<HTMLDivElement>) => {
      if (within(event.relatedTarget)) return;
      inside.current = false;
      onBlur?.(event);
    };

    // The entry is as wide as its text; while the panel is open it keeps the longest text it has shown, so a drag doesn't move its edge.
    // The form owner is read off the hidden input, which also shows what is submitted.
    useFormReset(
      () => proxy.current,
      proxy,
      () => {
        setEntry(null);
        setInvalidEntry(false);
        reset();
      },
    );

    const shown = entry ?? text;
    const [widest, setWidest] = useState("");
    if (open ? shown.length > widest.length : widest !== "") setWidest(open ? shown : "");
    const sizerText = (open && widest.length > shown.length ? widest : shown) || labels.none;

    const panelId = useId();
    const room = useViewportRoom(group, fullWidth && open);
    const preferredTop = side === "top";
    const roomOnPreferred = room ? (preferredTop ? room.above : room.below) : 0;
    const roomOnOther = room ? (preferredTop ? room.below : room.above) : 0;
    const panelSide: "top" | "bottom" =
      fullWidth && room && roomOnPreferred < MIN_ROOM && roomOnOther > roomOnPreferred ? (preferredTop ? "bottom" : "top") : preferredTop ? "top" : "bottom";
    const panelStyle: CSSProperties | undefined =
      fullWidth && room ? ({ "--color-picker-width": `${room.width - 2 * EDGE_GAP}px` } as CSSProperties) : undefined;

    const current = hsvaToRgb(hsva);
    const chipStyle = hasValue ? ({ "--color-picker-chip": formatColor(current, "rgb", true) } as CSSProperties) : undefined;
    const chip = <span className={cx(styles.chip, !hasValue && styles.chipEmpty)} style={chipStyle} aria-hidden="true" />;

    const body: ReactNode = (
      <>
        {inline ? (
          <span className={styles.chipBox}>{chip}</span>
        ) : (
          <button
            ref={trigger}
            type="button"
            className={cx(styles.chipButton, buttonClass[size])}
            aria-label={labels.openPicker}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? panelId : undefined}
            disabled={inert}
            onClick={() => {
              openedFrom.current = "button";
              setOpen(!open);
            }}
          >
            {chip}
          </button>
        )}
        <span className={styles.entryBox} data-text={sizerText}>
          <input
            ref={entryRef}
            id={id}
            type="text"
            className={styles.entry}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            aria-label={labels.value}
            aria-invalid={invalid || undefined}
            aria-required={required || undefined}
            aria-describedby={ariaDescribedBy}
            placeholder={labels.none}
            disabled={disabled}
            readOnly={readOnly}
            value={shown}
            onChange={(event: ChangeEvent<HTMLInputElement>) => {
              setEntry(event.target.value);
              setInvalidEntry(false);
            }}
            onKeyDown={onEntryKeyDown}
            onBlur={() => {
              commitEntry();
            }}
          />
        </span>
        {clearable && hasValue && !inert && (
          <button type="button" className={cx(styles.iconButton, buttonClass[size])} aria-label={labels.clear} onClick={clearColor}>
            <Icon icon={XIcon} size={iconSizeFor[size]} tone="default" />
          </button>
        )}
        {/* A color chosen from a swatch, the screen or typed text is said here: focus stays on a control whose name doesn't change. */}
        <VisuallyHidden role="status">{announcement}</VisuallyHidden>
        {/* The value a form submits and validates, hidden from sight and from assistive tech (which has the entry). Arriving on it,
            which a browser does to show its message, sends focus to the entry. */}
        <input
          ref={proxy}
          type="text"
          tabIndex={-1}
          aria-hidden="true"
          className={styles.proxy}
          name={name}
          form={form}
          value={text}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          onChange={() => {}}
          onFocus={() => entryRef.current?.focus()}
        />
      </>
    );

    // The panel is drawn in a portal, and a context crosses a portal: without the reset its buttons would take the settings of a
    // `ButtonGroup` the picker sits in (ADR-0102).
    const panelContent = (
      <ButtonGroupReset>
      <ColorPickerPanel
        ref={areaRef}
        hsva={hsva}
        hasValue={hasValue}
        alpha={alpha}
        swatches={swatches}
        eyeDropper={eyeDropper}
        recent={recent}
        noneSwatch={noneSwatch}
        copyButton={copyButton}
        copied={copied}
        channelSpace={showChannelInputs ? (format === "hex" ? "hex" : format === "hsl" ? "hsl" : format === "oklch" ? "oklch" : "rgb") : undefined}
        labels={labels}
        formatNumber={formatNumber}
        format={showFormatSwitch ? format : undefined}
        onFormatChange={changeFormat}
        dir={direction}
        disabled={off}
        readOnly={readOnly}
        onChange={change}
        onPickSwatch={pick}
        onPickNone={pickNone}
        onCopy={() => void copy()}
        onPickFromScreen={pickFromScreen}
      />
      </ButtonGroupReset>
    );

    const groupProps = {
      ...props,
      role: "group" as const,
      dir,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-disabled": off || undefined,
      "data-testid": dataTestId,
      onFocus: onGroupFocus,
      onBlur: onGroupBlur,
    };
    const fieldClass = cx(styles.root, sizeClass[size], invalid && styles.error, off && styles.disabled);

    if (inline) {
      return (
        <div {...groupProps} ref={mergeRefs(focusesControl, ref, group)} style={style} className={cx(styles.inline, className)}>
          <div className={fieldClass}>{body}</div>
          <div className={styles.inlinePanel}>{panelContent}</div>
        </div>
      );
    }

    const field = (
      <div {...groupProps} ref={mergeRefs(focusesControl, ref, group)} style={style} className={cx(fieldClass, className)}>
        {body}
      </div>
    );

    return (
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen} modal={false}>
        <PopoverPrimitive.Anchor asChild>{field}</PopoverPrimitive.Anchor>
        <PopoverPrimitive.Portal container={container}>
          <PopoverPrimitive.Content
            ref={panel}
            id={panelId}
            side={panelSide}
            align={fullWidth ? "start" : align}
            sideOffset={SIDE_OFFSET}
            collisionPadding={EDGE_GAP}
            dir={dir}
            aria-label={labels.pickerName}
            onFocus={onGroupFocus}
            onBlur={onGroupBlur}
            className={cx(styles.panel, fullWidth && styles.fullWidth)}
            style={panelStyle}
            onOpenAutoFocus={(event) => {
              event.preventDefault();
              interactedOutside.current = false;
              areaRef.current?.focus({ preventScroll: true });
            }}
            onCloseAutoFocus={(event) => {
              // Radix has no trigger of its own to hand focus back to, so it is done here, unless the panel was closed by a
              // press somewhere else, which is where the person's focus now is.
              event.preventDefault();
              const from = openedFrom.current;
              openedFrom.current = "button";
              if (!interactedOutside.current) (from === "entry" ? entryRef : trigger).current?.focus();
            }}
            onInteractOutside={(event) => {
              // The button toggles the panel itself: a press on it is not an outside press.
              if (event.target instanceof Node && trigger.current?.contains(event.target)) {
                event.preventDefault();
                return;
              }
              interactedOutside.current = true;
            }}
          >
            {panelContent}
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    );
  },
);
ColorPicker.displayName = "ColorPicker";
