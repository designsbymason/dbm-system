import { CaretLeftIcon, CaretRightIcon, CheckIcon, CircleIcon, MinusIcon } from "@dbm-system/icons";
import { cx, mergeRefs, useScrollEdges } from "@dbm-system/utils";
import {
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { Slottable } from "@radix-ui/react-slot";
import { Icon } from "../../atoms/Icon";
import { Spinner } from "../../atoms/Spinner";
import { Tooltip } from "../../atoms/Tooltip";
import { VisuallyHidden } from "../../atoms/VisuallyHidden";
import type { IconSize, IconTone } from "../../atoms/Icon/Icon.types";
import { ButtonGroupReset } from "../../atoms/Button/buttonGroupContext";
import { useIsApplePlatform } from "../hotkey/hotkey";
import { drawnShortcutText } from "../hotkey/shortcutKeys";
import styles from "./menu.module.css";
import type {
  MenuCheckboxItemProps,
  MenuGroupProps,
  MenuItemProps,
  MenuLabelProps,
  MenuRadioGroupProps,
  MenuRadioItemProps,
  MenuSeparatorProps,
  MenuSize,
  MenuSubContentProps,
  MenuSubProps,
  MenuSubTriggerProps,
} from "../../organisms/Menu/Menu.types";
import {
  MenuGroupContext,
  MenuPrimitiveContext,
  MenuRadioIgnoreContext,
  MenuRadioValueContext,
  MenuRootContext,
  MenuSizeContext,
  MenuSubContext,
  useControllableState,
  type MenuGroupContextValue,
} from "./MenuContext";

export const sizeClass: Record<MenuSize, string | undefined> = {
  xs: styles.sizeXs,
  sm: styles.sizeSm,
  md: styles.sizeMd,
  lg: styles.sizeLg,
  xl: styles.sizeXl,
};

// Each step's icon takes the same `icon-size` step `Select`'s in-field icons do at that size.
export const iconSizeFor: Record<MenuSize, IconSize> = { xs: "xs", sm: "xs", md: "sm", lg: "md", xl: "lg" };
// The radio's dot is the filled circle glyph, which fills most of its box, so it takes a step less.
const dotSizeFor: Record<MenuSize, IconSize> = { xs: "xs", sm: "xs", md: "xs", lg: "sm", xl: "sm" };

/**
 * What scrolls inside the panel, with a fade at each end that has more behind it. The panel keeps its border, surface and
 * rounded corners still while the items move; the fades say there is more (and which way), where a scrollbar that only
 * shows on scrolling does not. Rendered inside the panel, so it mounts and unmounts with it.
 */
export function MenuViewport({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { overflowStart, overflowEnd } = useScrollEdges(ref, "vertical");
  return (
    <>
      <div className={cx(styles.fade, styles.fadeStart)} data-visible={overflowStart || undefined} aria-hidden="true" />
      <div ref={ref} className={styles.viewport} data-scrollport="">
        {children}
      </div>
      <div className={cx(styles.fade, styles.fadeEnd)} data-visible={overflowEnd || undefined} aria-hidden="true" />
    </>
  );
}

interface ItemBodyProps {
  icon: MenuItemProps["icon"];
  shortcut: MenuItemProps["shortcut"];
  description?: MenuItemProps["description"];
  descriptionId?: string;
  trailing?: MenuItemProps["trailing"];
  busy?: boolean;
  size: MenuSize;
  iconTone: IconTone;
  children: ReactNode;
}

// The spinner's step for each menu size: the same `icon-size` step an item's icon is drawn at.
const spinnerSizeFor = { xs: "xs", sm: "xs", md: "sm", lg: "md", xl: "lg" } as const;

/**
 * What every item draws: an optional leading icon, the label with an optional second line, and at the end optional
 * trailing content and a shortcut hint. A spinner shows while the item's action is pending, without moving the rest.
 */
function ItemBody({
  icon,
  shortcut,
  description,
  descriptionId,
  trailing,
  busy = false,
  size,
  iconTone,
  children,
}: ItemBodyProps) {
  const hasDescription = description !== undefined && description !== null;
  const apple = useIsApplePlatform();
  const shortcutText =
    typeof shortcut === "string" && /(^|\+)mod\+/i.test(shortcut) ? drawnShortcutText(shortcut, apple) : shortcut;
  // A pending item shows its spinner without moving anything: in the place of its icon when it has one, and otherwise
  // over the end of the row, where the trailing content and shortcut stay (hidden, still taking their room) so the row
  // and the panel it widens keep their size.
  const spinnerAtEnd = busy && !icon;
  return (
    <>
      {icon && (
        // A box of the icon's size, so the spinner (a pixel or so off the icon's own size) takes its place exactly.
        <span className={styles.iconSlot}>
          {busy ? (
            <Spinner size={spinnerSizeFor[size]} />
          ) : (
            <Icon icon={icon} size={iconSizeFor[size]} tone={iconTone} />
          )}
        </span>
      )}
      <span className={styles.text}>
        <span className={styles.label}>{children}</span>
        {hasDescription && (
          // Hidden from the item's name and read as its description (`aria-describedby` on the item), so the label
          // stays what the item is called and typeahead and a screen reader's list stay short.
          <span id={descriptionId} className={styles.description} aria-hidden="true">
            {description}
          </span>
        )}
      </span>
      {trailing !== undefined && trailing !== null && (
        <span className={cx(styles.trailing, spinnerAtEnd && styles.underSpinner)}>{trailing}</span>
      )}
      {shortcut !== undefined && shortcut !== null && (
        <kbd className={cx(styles.shortcut, spinnerAtEnd && styles.underSpinner)}>{shortcutText}</kbd>
      )}
      {spinnerAtEnd && <Spinner size={spinnerSizeFor[size]} className={styles.spinnerAtEnd} />}
    </>
  );
}

function isThenable(value: unknown): value is PromiseLike<unknown> {
  return typeof (value as { then?: unknown } | null | undefined)?.then === "function";
}

/**
 * What choosing an item does, shared by every kind of item: the action may return a promise (the item is busy and the
 * menu waits), `closeOnSelect` decides whether the menu closes, and an item that can't be chosen (disabled with a reason, or busy) swallows the press.
 */
function useItemSelect({
  onSelect,
  closeOnSelect,
  onSelectError,
  inert,
}: {
  onSelect: ((event: Event) => void | Promise<unknown>) | undefined;
  closeOnSelect: boolean;
  onSelectError: ((error: unknown) => void) | undefined;
  inert: boolean;
}) {
  const { close } = useContext(MenuRootContext);
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const handleSelect = (event: Event) => {
    if (inert || pending.current) {
      event.preventDefault();
      return;
    }
    const result = onSelect?.(event);
    const staysOpen = event.defaultPrevented || !closeOnSelect;
    if (isThenable(result)) {
      // The menu waits for the action: it stays open, and closes when the promise resolves.
      event.preventDefault();
      pending.current = true;
      setBusy(true);
      void result.then(
        () => {
          pending.current = false;
          if (alive.current) setBusy(false);
          if (!staysOpen) close();
        },
        (error: unknown) => {
          pending.current = false;
          if (alive.current) setBusy(false);
          // The menu stays open. With a handler the caller has it; without one the rejection is left unhandled, so
          // it surfaces where the caller can see it instead of being lost.
          if (onSelectError) onSelectError(error);
          else throw error;
        },
      );
      return;
    }
    if (staysOpen) event.preventDefault();
  };

  return { busy, handleSelect };
}

/**
 * The parts of an item beyond its own element, shared by every kind: its pending state and select handler, the
 * description and the reason that assistive technology reads, and the tooltip a reason is shown in.
 */
function useItemChrome({
  disabled,
  disabledReason,
  description,
  ariaDescribedBy,
  onSelect,
  closeOnSelect,
  onSelectError,
}: {
  disabled: boolean;
  disabledReason: ReactNode;
  description: ReactNode;
  ariaDescribedBy: string | undefined;
  onSelect: ((event: Event) => void | Promise<unknown>) | undefined;
  closeOnSelect: boolean;
  onSelectError: ((error: unknown) => void) | undefined;
}) {
  const { dir } = useContext(MenuRootContext);
  const descriptionId = useId();
  const reasonId = useId();
  // A disabled item with a reason stays reachable (focusable, `aria-disabled`) so the reason can be heard and seen;
  // with no reason it is Radix's own skipped-and-dimmed.
  const hasReason = disabled && disabledReason !== undefined && disabledReason !== null;
  const reasonWithoutDisabled = !disabled && disabledReason !== undefined && disabledReason !== null;
  useEffect(() => {
    if (process.env.NODE_ENV === "production") return;
    if (reasonWithoutDisabled) {
      console.warn(
        "Menu: `disabledReason` has no effect on an item that is not `disabled` — it explains why an item can't be chosen. Add `disabled`, or remove `disabledReason`.",
      );
    }
  }, [reasonWithoutDisabled]);
  const { busy, handleSelect } = useItemSelect({ onSelect, closeOnSelect, onSelectError, inert: disabled });
  const hasDescription = description !== undefined && description !== null;
  const describedBy =
    [ariaDescribedBy, hasDescription ? descriptionId : undefined, hasReason ? reasonId : undefined]
      .filter(Boolean)
      .join(" ") || undefined;
  // The reason is announced through a hidden element the item draws itself (inside the slotted element, for an `asChild` item).
  const reason = hasReason ? (
    <VisuallyHidden id={reasonId} aria-hidden="true">
      {disabledReason}
    </VisuallyHidden>
  ) : null;
  const withReason = (item: ReactElement) =>
    hasReason ? (
      <Tooltip content={disabledReason} side={dir === "rtl" ? "left" : "right"}>
        {item}
      </Tooltip>
    ) : (
      item
    );
  return { busy, handleSelect, descriptionId, hasReason, describedBy, reason, withReason };
}

/**
 * An action. `onSelect` runs when it is chosen, by a click, Enter or Space, and the menu closes afterwards unless
 * the handler calls `event.preventDefault()` or `closeOnSelect` is `false`. Return a promise from `onSelect` for an
 * action that takes time. Pass `asChild` with a link to make a navigation item: its `icon`, `shortcut`, `description` and `trailing`
 * content are drawn inside the link, around its own text.
 */
export const MenuItem = forwardRef<HTMLDivElement, MenuItemProps>(
  (
    {
      asChild = false,
      icon,
      shortcut,
      description,
      trailing,
      tone = "neutral",
      disabled = false,
      disabledReason,
      closeOnSelect = true,
      onSelect,
      onSelectError,
      textValue,
      className,
      children,
      "aria-describedby": ariaDescribedBy,
      onClick,
      onClickCapture,
      onAuxClickCapture,
      ...props
    },
    ref,
  ) => {
    const Primitive = useContext(MenuPrimitiveContext);
    const size = useContext(MenuSizeContext);
    const { close } = useContext(MenuRootContext);
    // With `asChild` the item's own pieces are drawn inside the slotted element, around its own content, which stays the label
    // (ADR-0218). An item with none of them uses the element's content as it is, so an element drawn in full (a `Navbar.Link` in a
    // group's menu, a router link of your own) keeps its own layout.
    const hasPieces = Boolean(icon || shortcut || description || trailing);
    const chrome = useItemChrome({
      disabled,
      disabledReason,
      description,
      ariaDescribedBy,
      onSelect,
      closeOnSelect,
      onSelectError,
    });
    const iconTone: IconTone = disabled ? "disabled" : tone === "danger" ? "danger" : "default";
    // A link that can't be chosen must not be followed either. Cancelled as the press goes down to it, so a router's own
    // handler on the link sees a press that is already prevented. A middle press opens a tab, so it is cancelled too.
    const holdLink = (event: MouseEvent) => {
      if (asChild && (disabled || chrome.busy)) event.preventDefault();
    };
    const body = (label: ReactNode) => (
      <>
        <ItemBody
          icon={icon}
          shortcut={shortcut}
          description={description}
          descriptionId={chrome.descriptionId}
          trailing={trailing}
          busy={chrome.busy}
          size={size}
          iconTone={iconTone}
        >
          {label}
        </ItemBody>
        {chrome.reason}
      </>
    );
    return chrome.withReason(
      <Primitive.Item
        ref={ref}
        asChild={asChild}
        disabled={disabled && !chrome.hasReason}
        textValue={textValue ?? (typeof children === "string" ? children : undefined)}
        onSelect={chrome.handleSelect}
        className={cx(styles.item, tone === "danger" && styles.danger, className)}
        {...props}
        onClickCapture={(event) => {
          holdLink(event);
          onClickCapture?.(event);
        }}
        onAuxClickCapture={(event) => {
          holdLink(event);
          onAuxClickCapture?.(event);
        }}
        onClick={(event) => {
          // A router's link prevents the click's default to navigate by itself, and Radix then takes the item as not
          // chosen and leaves the menu open. The link's own handler has run by now and the item's has not, so this tells
          // the two apart: an item's `onClick` that prevents the default still keeps the menu open.
          const link = event.currentTarget;
          // Only a link that can be chosen: the item's element says `aria-disabled` while it is disabled or busy.
          const routed = asChild && event.defaultPrevented && link.hasAttribute("href") && !link.ariaDisabled;
          onClick?.(event);
          if (!routed) return;
          // Sent from the link, so `onSelect` reads a `target` and a `currentTarget` as it does from Radix's own.
          const select = new Event("menu.itemSelect", { cancelable: true });
          link.addEventListener(select.type, chrome.handleSelect, { once: true });
          link.dispatchEvent(select);
          if (!select.defaultPrevented) close();
        }}
        data-disabled={disabled ? "" : undefined}
        role="menuitem"
        aria-disabled={disabled || chrome.busy || undefined}
        aria-busy={chrome.busy || undefined}
        aria-describedby={chrome.describedBy}
      >
        {asChild ? (
          hasPieces || chrome.reason ? (
            // `Slottable`'s render form clones the slotted element with what it returns as its content, so the pieces land inside
            // it and it is still the one rendered. The primitive's own slot finds it as its direct child.
            <Slottable child={children}>{(own: ReactNode) => (hasPieces ? body(own) : <>{own}{chrome.reason}</>)}</Slottable>
          ) : (
            children
          )
        ) : (
          body(children)
        )}
      </Primitive.Item>,
    );
  },
);
MenuItem.displayName = "Menu.Item";

/**
 * An item that toggles something on or off and shows it with a check mark in its leading column. It is
 * uncontrolled with `defaultChecked`, or controlled with `checked`; `"indeterminate"` draws a dash for a mixed state.
 */
export const MenuCheckboxItem = forwardRef<HTMLDivElement, MenuCheckboxItemProps>(
  (
    {
      checked,
      defaultChecked = false,
      onCheckedChange,
      icon,
      shortcut,
      description,
      trailing,
      disabled = false,
      disabledReason,
      closeOnSelect = false,
      onSelect,
      onSelectError,
      textValue,
      className,
      children,
      "aria-describedby": ariaDescribedBy,
      ...props
    },
    ref,
  ) => {
    const Primitive = useContext(MenuPrimitiveContext);
    const size = useContext(MenuSizeContext);
    const [value, setValue] = useControllableState<boolean | "indeterminate">(checked, defaultChecked, (next) =>
      onCheckedChange?.(next === true),
    );
    const chrome = useItemChrome({
      disabled,
      disabledReason,
      description,
      ariaDescribedBy,
      onSelect,
      closeOnSelect,
      onSelectError,
    });
    return chrome.withReason(
      <Primitive.CheckboxItem
        ref={ref}
        checked={value}
        // An item that can't be chosen (disabled with a reason, or busy) must not flip either.
        onCheckedChange={(next) => {
          if (!disabled && !chrome.busy) setValue(next);
        }}
        disabled={disabled && !chrome.hasReason}
        textValue={textValue ?? (typeof children === "string" ? children : undefined)}
        onSelect={chrome.handleSelect}
        className={cx(styles.item, styles.indicated, className)}
        {...props}
        data-disabled={disabled ? "" : undefined}
        role="menuitemcheckbox"
        aria-checked={value === "indeterminate" ? "mixed" : value}
        aria-disabled={disabled || chrome.busy || undefined}
        aria-busy={chrome.busy || undefined}
        aria-describedby={chrome.describedBy}
      >
        <Primitive.ItemIndicator className={styles.indicator}>
          <Icon icon={value === "indeterminate" ? MinusIcon : CheckIcon} size={iconSizeFor[size]} tone="brand" />
        </Primitive.ItemIndicator>
        <ItemBody
          icon={icon}
          shortcut={shortcut}
          description={description}
          descriptionId={chrome.descriptionId}
          trailing={trailing}
          busy={chrome.busy}
          size={size}
          iconTone={disabled ? "disabled" : "default"}
        >
          {children}
        </ItemBody>
        {chrome.reason}
      </Primitive.CheckboxItem>,
    );
  },
);
MenuCheckboxItem.displayName = "Menu.CheckboxItem";

function useGroupLabelling(ariaLabelledBy: string | undefined) {
  const [labelId, setLabelId] = useState<string | undefined>(undefined);
  const context = useMemo<MenuGroupContextValue>(() => ({ setLabelId }), []);
  return { context, labelledBy: ariaLabelledBy ?? labelId };
}

/**
 * A set of items that go together, named by a `Menu.Label` inside it (wired automatically) or by `aria-label`.
 */
export const MenuGroup = forwardRef<HTMLDivElement, MenuGroupProps>(
  ({ className, "aria-labelledby": ariaLabelledBy, ...props }, ref) => {
    const Primitive = useContext(MenuPrimitiveContext);
    const { context, labelledBy } = useGroupLabelling(ariaLabelledBy);
    return (
      <MenuGroupContext.Provider value={context}>
        <Primitive.Group
          ref={ref}
          className={className}
          {...props}
          role="group"
          aria-labelledby={labelledBy}
        />
      </MenuGroupContext.Provider>
    );
  },
);
MenuGroup.displayName = "Menu.Group";

/**
 * A set of `Menu.RadioItem`s of which one is chosen, named by a `Menu.Label` inside it or by `aria-label`. It is
 * uncontrolled with `defaultValue`, or controlled with `value` and `onValueChange`.
 */
export const MenuRadioGroup = forwardRef<HTMLDivElement, MenuRadioGroupProps>(
  ({ value, defaultValue = "", onValueChange, className, "aria-labelledby": ariaLabelledBy, ...props }, ref) => {
    const Primitive = useContext(MenuPrimitiveContext);
    const { context, labelledBy } = useGroupLabelling(ariaLabelledBy);
    const [current, setCurrent] = useControllableState<string>(value, defaultValue, onValueChange);
    const ignoreRef = useRef(false);
    return (
      <MenuGroupContext.Provider value={context}>
        <MenuRadioValueContext.Provider value={current}>
        <MenuRadioIgnoreContext.Provider value={ignoreRef}>
          <Primitive.RadioGroup
            ref={ref}
            value={current}
            onValueChange={(next) => {
              if (!ignoreRef.current) setCurrent(next);
            }}
            className={className}
            {...props}
            role="group"
            aria-labelledby={labelledBy}
          />
        </MenuRadioIgnoreContext.Provider>
        </MenuRadioValueContext.Provider>
      </MenuGroupContext.Provider>
    );
  },
);
MenuRadioGroup.displayName = "Menu.RadioGroup";

/**
 * One choice in a `Menu.RadioGroup`, shown with a dot in its leading column while it is the chosen one.
 */
export const MenuRadioItem = forwardRef<HTMLDivElement, MenuRadioItemProps>(
  (
    {
      icon,
      shortcut,
      description,
      trailing,
      disabled = false,
      disabledReason,
      closeOnSelect = false,
      onSelect,
      onSelectError,
      textValue,
      className,
      children,
      value,
      "aria-describedby": ariaDescribedBy,
      ...props
    },
    ref,
  ) => {
    const Primitive = useContext(MenuPrimitiveContext);
    const size = useContext(MenuSizeContext);
    const chosen = useContext(MenuRadioValueContext);
    const ignoreRef = useContext(MenuRadioIgnoreContext);
    const chrome = useItemChrome({
      disabled,
      disabledReason,
      description,
      ariaDescribedBy,
      onSelect,
      closeOnSelect,
      onSelectError,
    });
    return chrome.withReason(
      <Primitive.RadioItem
        ref={ref}
        value={value}
        disabled={disabled && !chrome.hasReason}
        textValue={textValue ?? (typeof children === "string" ? children : undefined)}
        onSelect={(event) => {
          ignoreRef.current = disabled || chrome.busy;
          chrome.handleSelect(event);
        }}
        className={cx(styles.item, styles.indicated, className)}
        {...props}
        data-disabled={disabled ? "" : undefined}
        role="menuitemradio"
        aria-checked={chosen === value}
        aria-disabled={disabled || chrome.busy || undefined}
        aria-busy={chrome.busy || undefined}
        aria-describedby={chrome.describedBy}
      >
        <Primitive.ItemIndicator className={styles.indicator}>
          <Icon icon={CircleIcon} weight="fill" size={dotSizeFor[size]} tone="brand" />
        </Primitive.ItemIndicator>
        <ItemBody
          icon={icon}
          shortcut={shortcut}
          description={description}
          descriptionId={chrome.descriptionId}
          trailing={trailing}
          busy={chrome.busy}
          size={size}
          iconTone={disabled ? "disabled" : "default"}
        >
          {children}
        </ItemBody>
        {chrome.reason}
      </Primitive.RadioItem>,
    );
  },
);
MenuRadioItem.displayName = "Menu.RadioItem";

/**
 * A heading for a group of items. Inside a `Menu.Group` or `Menu.RadioGroup` it names that group for assistive
 * technology; it is not itself an item and can't be focused.
 */
export const MenuLabel = forwardRef<HTMLDivElement, MenuLabelProps>(({ className, id, ...props }, ref) => {
  const Primitive = useContext(MenuPrimitiveContext);
  const group = useContext(MenuGroupContext);
  const generatedId = useId();
  const labelId = id ?? generatedId;
  useEffect(() => {
    group?.setLabelId(labelId);
    return () => group?.setLabelId(undefined);
  }, [group, labelId]);
  return <Primitive.Label ref={ref} className={cx(styles.heading, className)} {...props} id={labelId} />;
});
MenuLabel.displayName = "Menu.Label";

/** A line between two sets of items. */
export const MenuSeparator = forwardRef<HTMLDivElement, MenuSeparatorProps>(({ className, ...props }, ref) => {
  const Primitive = useContext(MenuPrimitiveContext);
  // Radix sets the role and orientation first and spreads what it is given after, so a same-named consumer prop would
  // replace them: they are stated again here, after `{...props}` (05-component-api-conventions.md §3).
  return (
    <Primitive.Separator
      ref={ref}
      className={cx(styles.separator, className)}
      {...props}
      role="separator"
      aria-orientation="horizontal"
    />
  );
});
MenuSeparator.displayName = "Menu.Separator";

/**
 * The root of a submenu: a `Menu.SubTrigger` item that opens a `Menu.SubContent` beside it. A submenu may hold
 * submenus of its own.
 */
export function MenuSub({ children, open, onOpenChange }: MenuSubProps) {
  const Primitive = useContext(MenuPrimitiveContext);
  const [isOpen, setOpen] = useControllableState(open, false, onOpenChange);
  const triggerRef = useRef<HTMLElement | null>(null);
  const blockedRef = useRef(false);
  const setBlocked = useCallback((blocked: boolean) => {
    blockedRef.current = blocked;
  }, []);
  const value = useMemo(
    () => ({ open: isOpen, close: () => setOpen(false), triggerRef, setBlocked }),
    [isOpen, setOpen, setBlocked],
  );
  return (
    <MenuSubContext.Provider value={value}>
      <Primitive.Sub
        open={isOpen}
        onOpenChange={(next) => {
          if (!next || !blockedRef.current) setOpen(next);
        }}
      >
        {children}
      </Primitive.Sub>
    </MenuSubContext.Provider>
  );
}

/**
 * The item that opens a submenu, drawn with a caret at its end that points the way the submenu will open.
 * ArrowRight (ArrowLeft in right-to-left text) opens it; the opposite key closes it again.
 */
export const MenuSubTrigger = forwardRef<HTMLDivElement, MenuSubTriggerProps>(
  (
    {
      icon,
      description,
      trailing,
      disabled = false,
      disabledReason,
      className,
      children,
      textValue,
      "aria-describedby": ariaDescribedBy,
      ...props
    },
    ref,
  ) => {
    const Primitive = useContext(MenuPrimitiveContext);
    const size = useContext(MenuSizeContext);
    const { dir } = useContext(MenuRootContext);
    const sub = useContext(MenuSubContext);
    const mergedRef = useMemo(() => mergeRefs(ref, sub?.triggerRef), [ref, sub?.triggerRef]);
    const chrome = useItemChrome({
      disabled,
      disabledReason,
      description,
      ariaDescribedBy,
      onSelect: undefined,
      closeOnSelect: false,
      onSelectError: undefined,
    });
    const setBlocked = sub?.setBlocked;
    useEffect(() => setBlocked?.(chrome.hasReason), [setBlocked, chrome.hasReason]);
    return chrome.withReason(
      <Primitive.SubTrigger
        ref={mergedRef}
        disabled={disabled && !chrome.hasReason}
        textValue={textValue ?? (typeof children === "string" ? children : undefined)}
        className={cx(styles.item, className)}
        {...props}
        data-disabled={disabled ? "" : undefined}
        role="menuitem"
        aria-haspopup="menu"
        aria-expanded={sub?.open ?? false}
        aria-disabled={disabled || undefined}
        aria-describedby={chrome.describedBy}
      >
        <ItemBody
          icon={icon}
          shortcut={undefined}
          description={description}
          descriptionId={chrome.descriptionId}
          trailing={trailing}
          size={size}
          iconTone={disabled ? "disabled" : "default"}
        >
          {children}
        </ItemBody>
        <Icon
          icon={CaretRightIcon}
          size={iconSizeFor[size]}
          tone={disabled ? "disabled" : "default"}
          mirrored={dir === "rtl"}
          className={styles.caret}
        />
        {chrome.reason}
      </Primitive.SubTrigger>,
    );
  },
);
MenuSubTrigger.displayName = "Menu.SubTrigger";

/**
 * The submenu's panel, portaled and positioned beside its trigger on the side the reading direction opens to.
 */
export const MenuSubContent = forwardRef<HTMLDivElement, MenuSubContentProps>(
  (
    {
      size,
      alignOffset = -5,
      collisionPadding = 8,
      container,
      className,
      children,
      onPointerMove,
      onPointerDown,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const Primitive = useContext(MenuPrimitiveContext);
    const parentSize = useContext(MenuSizeContext);
    const { inputRef, sheet, labels, dir } = useContext(MenuRootContext);
    const sub = useContext(MenuSubContext);
    const resolved = size ?? parentSize;
    // Held as state: the panel mounts a render after the submenu opens (the portal waits for its first commit).
    const [panel, setPanel] = useState<HTMLDivElement | null>(null);
    const mergedRef = useMemo(() => mergeRefs(ref, setPanel), [ref]);
    // A sheet's submenu covers the menu it opened from, so that menu is taken out of reach of assistive technology and of
    // Tab while the submenu is open (`inert`), and given back when it closes, with focus on the trigger. Focus is moved into
    // the submenu first, since a press leaves it on the trigger, which is about to be inert.
    const subOpen = sub?.open ?? false;
    const subTriggerRef = sub?.triggerRef;
    useEffect(() => {
      const trigger = subTriggerRef?.current;
      const covered = trigger?.closest('[role="menu"]');
      if (!sheet || !subOpen || !panel || !trigger || !covered) return undefined;
      if (!panel.contains(document.activeElement)) panel.focus({ preventScroll: true });
      covered.setAttribute("inert", "");
      return () => {
        covered.removeAttribute("inert");
        const active = document.activeElement;
        if (!active || active === document.body || panel.contains(active)) trigger.focus({ preventScroll: true });
      };
    }, [sheet, subOpen, subTriggerRef, panel]);
    return (
      <Primitive.Portal container={container}>
        <Primitive.SubContent
          ref={mergedRef}
          alignOffset={alignOffset}
          collisionPadding={collisionPadding}
          className={cx(styles.content, sheet && styles.sheet, sizeClass[resolved], className)}
          {...props}
          // Radix names the panel after its trigger, which would outrank an `aria-label` given here.
          {...(props["aria-label"] && { "aria-labelledby": undefined })}
          data-presentation={sheet ? "sheet" : undefined}
          // Which kind of input was used last is recorded on the panel (`data-input`, read by the stylesheet to hold
          // the focus ring back while it is `"pointer"`) and on the root (read as the panel closes, below). Radix
          // focuses an item as the pointer passes over it, which a browser may count as keyboard-style focus.
          onPointerMove={(event) => {
            onPointerMove?.(event);
            event.currentTarget.dataset.input = "pointer";
            inputRef.current = "pointer";
          }}
          onPointerDown={(event) => {
            onPointerDown?.(event);
            event.currentTarget.dataset.input = "pointer";
            inputRef.current = "pointer";
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            event.currentTarget.dataset.input = "keyboard";
            inputRef.current = "keyboard";
          }}
          role="menu"
          aria-orientation="vertical"
        >
          <MenuSizeContext.Provider value={resolved}>
            <MenuViewport>
              {/* A sheet's submenu covers the menu it came from, so the way back is a row of its own. */}
              {sheet && (
                <>
                  <Primitive.Item
                    className={styles.item}
                    onSelect={(event) => {
                      // Choosing an item closes the whole menu; this one only steps back out of the submenu.
                      event.preventDefault();
                      sub?.close();
                    }}
                  >
                    <span className={styles.iconSlot}>
                      <Icon icon={CaretLeftIcon} size={iconSizeFor[resolved]} mirrored={dir === "rtl"} />
                    </span>
                    <span className={styles.text}>
                      <span className={styles.label}>{labels.back}</span>
                    </span>
                  </Primitive.Item>
                  <Primitive.Separator className={styles.separator} />
                </>
              )}
              <ButtonGroupReset>{children}</ButtonGroupReset>
            </MenuViewport>
          </MenuSizeContext.Provider>
        </Primitive.SubContent>
      </Primitive.Portal>
    );
  },
);
MenuSubContent.displayName = "Menu.SubContent";


/** The parts `Menu`, `ContextMenu` and `Menubar` share: the same items, labels, groups and submenu parts, drawn with the Radix parts the nearest `MenuPrimitiveContext` supplies. */
export const menuSharedParts = {
  Item: MenuItem,
  CheckboxItem: MenuCheckboxItem,
  RadioGroup: MenuRadioGroup,
  RadioItem: MenuRadioItem,
  Label: MenuLabel,
  Group: MenuGroup,
  Separator: MenuSeparator,
  Sub: MenuSub,
  SubTrigger: MenuSubTrigger,
  SubContent: MenuSubContent,
};
