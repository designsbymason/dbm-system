import { cx, mergeRefs, useResolvedResponsiveValue } from "@dbm-system/utils";
import { Slottable } from "@radix-ui/react-slot";
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import { createContext, forwardRef, isValidElement, useContext, useRef, useState } from "react";
import type { FocusEvent, KeyboardEvent, MouseEvent, ReactNode } from "react";
import { Icon } from "../../atoms/Icon";
import type { IconSize } from "../../atoms/Icon";
import styles from "./ToggleGroup.module.css";
import { useFitOrientation } from "./useFitOrientation";
import { useDirection } from "../../atoms/DirectionProvider";
import type {
  ToggleGroupItemProps,
  ToggleGroupOrientation,
  ToggleGroupOrientationSetting,
  ToggleGroupProps,
  ToggleGroupSize,
  ToggleGroupVariant,
} from "./ToggleGroup.types";

const sizeClass: Record<ToggleGroupSize, string | undefined> = {
  xs: styles.sizeXs,
  sm: styles.sizeSm,
  md: styles.sizeMd,
  lg: styles.sizeLg,
  xl: styles.sizeXl,
};

const variantClass: Record<ToggleGroupVariant, string | undefined> = {
  subtle: styles.variantSubtle,
  outlined: styles.variantOutlined,
  solid: styles.variantSolid,
};

// The same icon step `Tabs.Trigger` and `Button` use for each size.
const iconSizeForSize: Record<ToggleGroupSize, IconSize> = {
  xs: "xs",
  sm: "xs",
  md: "sm",
  lg: "sm",
  xl: "md",
};

interface ToggleGroupContextValue {
  variant: ToggleGroupVariant;
  /** Called by an item that just took focus; a single group chooses it when a navigation key moved focus there. */
  onItemFocus?: (value: string) => void;
  size: ToggleGroupSize;
}

const ToggleGroupContext = createContext<ToggleGroupContextValue>({ variant: "outlined", size: "md" });

// The keys Radix's roving focus moves focus with. In a single group each one also chooses the item it lands on, as the
// arrow keys do in a native radio group and the ARIA radio-group pattern.
const navigationKeys = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"]);

/**
 * A set of toggle buttons where the chosen ones are marked: a segmented control (`type="single"`, the default: at most
 * one item is chosen, and once there is one it stays, unless `deselectable`) or a set of independent toggles
 * (`type="multiple"`). Built on Radix ToggleGroup, so the group is a single tab stop and the arrow keys move between
 * its items (`Home` and `End` jump to the ends; `loop` wraps them). In a single group an arrow key also chooses the item it lands on, as in a native radio group; in a multiple group it only moves focus, and `Space` or `Enter` chooses (in either). A single group is
 * a named `role="radiogroup"` of `role="radio"` items (`aria-checked`); a multiple one is a named `role="toolbar"` of
 * buttons (`aria-pressed`) — Radix's own choices, each the pattern that matches its behaviour.
 *
 * Compound: `ToggleGroup.Item` is one choice. `variant`, `size`, `rounded`, `attached`, `orientation`, `fullWidth` and
 * `disabled` belong to the group and reach every item. Not a set of ordinary buttons — for that, use `ButtonGroup`.
 *
 * @example
 * ```tsx
 * <ToggleGroup aria-label="Text alignment" defaultValue="left">
 *   <ToggleGroup.Item value="left">Left</ToggleGroup.Item>
 *   <ToggleGroup.Item value="center">Centre</ToggleGroup.Item>
 *   <ToggleGroup.Item value="right">Right</ToggleGroup.Item>
 * </ToggleGroup>
 * <ToggleGroup aria-label="Text style" type="multiple" variant="solid" size="sm">
 *   <ToggleGroup.Item value="bold" icon={TextBIcon} aria-label="Bold" />
 *   <ToggleGroup.Item value="italic" icon={TextItalicIcon} aria-label="Italic" />
 * </ToggleGroup>
 * <ToggleGroup aria-label="Range" value={range} onValueChange={setRange} attached={false}>…</ToggleGroup>
 * ```
 */
const ToggleGroupRoot = forwardRef<HTMLDivElement, ToggleGroupProps>((props, ref) => {
  const {
    type = "single",
    value,
    defaultValue,
    onValueChange,
    deselectable = false,
    variant = "outlined",
    size = "md",
    rounded = false,
    attached = true,
    orientation = "horizontal",
    fullWidth = false,
    disabled = false,
    loop = true,
    rovingFocus = true,
    dir: dirProp,
    className,
    children,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    onKeyDownCapture,
    onBlur,
    ...rest
  } = props;
  const dir = useDirection(dirProp);

  const chosenOrientation = useResolvedResponsiveValue<ToggleGroupOrientationSetting>(orientation, "horizontal");
  const rootElement = useRef<HTMLDivElement | null>(null);
  const fittedOrientation = useFitOrientation(rootElement, chosenOrientation === "auto");
  const resolvedOrientation: ToggleGroupOrientation = chosenOrientation === "auto" ? fittedOrientation : chosenOrientation;

  const hasWarnedNoAccessibleNameRef = useRef(false);
  if (process.env.NODE_ENV !== "production") {
    if (!ariaLabel && !ariaLabelledBy && !hasWarnedNoAccessibleNameRef.current) {
      hasWarnedNoAccessibleNameRef.current = true;
      console.warn(
        "ToggleGroup: no accessible name — pass `aria-label`, or `aria-labelledby` pointing at a visible label, so assistive tech can say what the group of toggles is for.",
      );
    }
  }

  // A single group that keeps one item chosen (`deselectable` off) has to refuse the empty value Radix reports when the
  // chosen item is clicked again. Radix keeps its own state when uncontrolled, and ignoring its change would not stop
  // it clearing, so a single group is always controlled from here.
  const [uncontrolledSingle, setUncontrolledSingle] = useState(() => (typeof defaultValue === "string" ? defaultValue : ""));
  const isSingleControlled = typeof value === "string";
  const currentSingle = isSingleControlled ? value : uncontrolledSingle;
  const handleSingleChange = (next: string) => {
    if (next === "" && !deselectable) return;
    if (!isSingleControlled) setUncontrolledSingle(next);
    (onValueChange as ((next: string) => void) | undefined)?.(next);
  };

  // In a single group a navigation key both moves focus (Radix's roving focus) and chooses where it lands, so the
  // group behaves as the `radiogroup` it announces itself as. Only a key does this: tabbing in, or a click, does not
  // choose anything a click wouldn't. The flag is set as the key goes down (Radix moves focus in a later task, so it can't
  // be cleared on key-up) and cleared by the item that takes focus, or when focus leaves the group (a key that moved
  // nowhere, at the end of a group that doesn't loop).
  const navigatedByKeyRef = useRef(false);
  const chooseOnKeyFocus = (next: string) => {
    if (type === "multiple" || !navigatedByKeyRef.current) return;
    navigatedByKeyRef.current = false;
    if (next !== currentSingle) handleSingleChange(next);
  };
  const context = { variant, size, onItemFocus: chooseOnKeyFocus };

  const shared = {
    ...rest,
    ref: mergeRefs(ref, rootElement),
    dir,
    loop,
    rovingFocus,
    disabled,
    orientation: resolvedOrientation,
    // Applied after `...rest` so a same-named consumer prop can never replace them (05-component-api-conventions.md
    // §3): the role is what tells assistive tech which pattern this is, and the orientation drives the layout.
    role: type === "multiple" ? (rovingFocus ? "toolbar" : "group") : "radiogroup",
    "data-orientation": resolvedOrientation,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    onKeyDownCapture: (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDownCapture?.(event);
      if (navigationKeys.has(event.key) && !event.altKey && !event.ctrlKey && !event.metaKey) navigatedByKeyRef.current = true;
    },
    onBlur: (event: FocusEvent<HTMLDivElement>) => {
      onBlur?.(event);
      if (!event.currentTarget.contains(event.relatedTarget)) navigatedByKeyRef.current = false;
    },
    className: cx(
      styles.root,
      attached ? styles.attached : styles.spaced,
      rounded && styles.rounded,
      fullWidth && styles.fullWidth,
      className,
    ),
  };

  return (
    <ToggleGroupContext.Provider value={context}>
      {type === "multiple" ? (
        <ToggleGroupPrimitive.Root
          {...shared}
          type="multiple"
          value={value as string[] | undefined}
          defaultValue={defaultValue as string[] | undefined}
          onValueChange={onValueChange as ((next: string[]) => void) | undefined}
        >
          {children}
        </ToggleGroupPrimitive.Root>
      ) : (
        <ToggleGroupPrimitive.Root {...shared} type="single" value={currentSingle} onValueChange={handleSingleChange}>
          {children}
        </ToggleGroupPrimitive.Root>
      )}
    </ToggleGroupContext.Provider>
  );
});
ToggleGroupRoot.displayName = "ToggleGroup";

/**
 * One choice in a `ToggleGroup`. A real `<button>`: chosen by a click, or `Space` / `Enter` when it has focus, and marked
 * with `aria-checked` (a single group) or `aria-pressed` while chosen. An icon-only item (no children) needs an `aria-label`.
 */
export const ToggleGroupItem = forwardRef<HTMLButtonElement, ToggleGroupItemProps>((itemProps, ref) => {
  // `role` and the chosen state are the item's own: Radix sets them from the group's `type`, and a consumer prop of the
  // same name would replace them (05-component-api-conventions.md §3), so they are dropped here, not just untyped.
  const { value, icon, asChild = false, className, children, role: _role, "aria-checked": _checked, "aria-pressed": _pressed, ...props } =
    itemProps as ToggleGroupItemProps & { role?: string; "aria-checked"?: unknown; "aria-pressed"?: unknown };
  const { variant, size, onItemFocus } = useContext(ToggleGroupContext);

  const hasWarnedNameRef = useRef(false);
  // With `asChild` the label is the slotted element's own content, and the icon is drawn inside that element, before it (ADR-0218).
  const ownContent = asChild ? (isValidElement<{ children?: ReactNode }>(children) ? children.props.children : undefined) : children;
  const hasLabel = isLabel(ownContent);
  if (process.env.NODE_ENV !== "production") {
    if (!asChild && !hasLabel && !props["aria-label"] && !props["aria-labelledby"] && !hasWarnedNameRef.current) {
      hasWarnedNameRef.current = true;
      console.warn(
        "ToggleGroup.Item: no accessible name — an icon-only item has no visible label to name it. Pass `aria-label` (or `aria-labelledby`), or give it children.",
      );
    }
  }

  const decorate = (label: ReactNode) => (
    <>
      {icon && <Icon icon={icon} size={iconSizeForSize[size]} className={styles.itemIcon} />}
      {isLabel(label) && <span className={styles.itemLabel}>{label}</span>}
    </>
  );

  return (
    <ToggleGroupPrimitive.Item
      {...props}
      ref={ref}
      value={value}
      asChild={asChild}
      onFocus={(event: FocusEvent<HTMLButtonElement>) => {
        props.onFocus?.(event);
        onItemFocus?.(value);
      }}
      // A disabled link still navigates on a click, whatever its `disabled` attribute says.
      onClickCapture={(event: MouseEvent<HTMLButtonElement>) => {
        props.onClickCapture?.(event);
        if (event.currentTarget.hasAttribute("data-disabled")) event.preventDefault();
      }}
      className={cx(
        styles.item,
        sizeClass[size],
        variantClass[variant],
        !hasLabel && styles.iconOnly,
        className,
      )}
    >
      {asChild ? (
        // `Slottable`'s render form clones the slotted element with what it returns as its content: the icon and the label wrapper are
        // drawn around the element's own content, inside it, and the element is still the one rendered. The primitive's own slot finds
        // it as its direct child.
        <Slottable child={children}>{decorate}</Slottable>
      ) : (
        decorate(children)
      )}
    </ToggleGroupPrimitive.Item>
  );
});
ToggleGroupItem.displayName = "ToggleGroup.Item";

/** Whether an item's content is a label to draw (an empty string, `false` and `null` are not). */
function isLabel(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== "";
}

type ToggleGroupComponent = typeof ToggleGroupRoot & {
  Item: typeof ToggleGroupItem;
};

export const ToggleGroup: ToggleGroupComponent = Object.assign(ToggleGroupRoot, {
  Item: ToggleGroupItem,
});
