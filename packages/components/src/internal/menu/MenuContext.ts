import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { createContext, useCallback, useState, type MutableRefObject } from "react";
import type { MenuLabels, MenuSize } from "../../organisms/Menu/Menu.types";

export const DEFAULT_MENU_LABELS: MenuLabels = { back: "Back" };

/**
 * The Radix parts a menu's items, labels, groups and submenus are drawn with. `Menu` draws them with Radix
 * DropdownMenu's and `ContextMenu` with Radix ContextMenu's, which are separate components over the same menu
 * primitive and cannot stand in for one another (each reads the scope its own root provides: a dropdown item under a
 * context menu's root throws "must be used within Menu"). The item parts read the kit from this context, so one
 * implementation serves both. The default is the dropdown's, so `Menu` provides nothing.
 */
export type MenuPrimitiveKit = Pick<
  typeof DropdownMenuPrimitive,
  | "Item"
  | "CheckboxItem"
  | "ItemIndicator"
  | "Group"
  | "RadioGroup"
  | "RadioItem"
  | "Label"
  | "Separator"
  | "Sub"
  | "SubTrigger"
  | "SubContent"
  | "Portal"
>;

export const MenuPrimitiveContext = createContext<MenuPrimitiveKit>(DropdownMenuPrimitive);

/** What the root shares with its parts: whether it is open (for the trigger's own `aria-expanded`) and its direction. */
export interface MenuRootContextValue {
  open: boolean;
  dir: "ltr" | "rtl";
  /** Opens the menu and asks it to put focus on its last item instead of its first (ArrowUp on the trigger). */
  openToLast: () => void;
  /** Opens the menu, or closes it when it is open: a trigger pressed by something that sends only a `click` (a screen reader). */
  toggle: () => void;
  /** Set by `openToLast` and read, once, by the content as it takes focus. */
  focusLastRef: MutableRefObject<boolean>;
  /** What the person last used on the trigger or the panel, so a close by pointer can return focus without a ring. */
  inputRef: MutableRefObject<"pointer" | "keyboard" | null>;
  /** The trigger element, which the panel returns focus to on close (a context menu: the element that had focus as it opened). */
  triggerRef: MutableRefObject<HTMLElement | null>;
  /** Closes the menu. Does nothing if the menu is not open. */
  close: () => void;
  /** Called by the panel when it has taken its focus back to the trigger on closing. */
  reportClosed: () => void;
  /** Called by the panel when its entrance has finished. */
  reportOpened: () => void;
  /** Whether the menu is drawn as a sheet across the bottom of the screen (`presentation`, resolved for this width). */
  sheet: boolean;
  /** The text the menu supplies itself. */
  labels: MenuLabels;
}

export const MenuRootContext = createContext<MenuRootContextValue>({
  open: false,
  dir: "ltr",
  openToLast: () => undefined,
  toggle: () => undefined,
  focusLastRef: { current: false },
  inputRef: { current: null },
  triggerRef: { current: null },
  close: () => undefined,
  reportClosed: () => undefined,
  reportOpened: () => undefined,
  sheet: false,
  labels: DEFAULT_MENU_LABELS,
});

/** What a submenu root shares with its trigger. `null` outside any `Menu.Sub`. */
export interface MenuSubContextValue {
  open: boolean;
  /** Closes the submenu: the "Back" row of a sheet. */
  close: () => void;
  /** The submenu's trigger, which a sheet's submenu finds the menu it covers from, and gives focus back to. */
  triggerRef: MutableRefObject<HTMLElement | null>;
  /** Told by a trigger that is disabled with a reason: it stays focusable for Radix, so the submenu refuses to open. */
  setBlocked: (blocked: boolean) => void;
}

export const MenuSubContext = createContext<MenuSubContextValue | null>(null);

/** The size set by the nearest `Menu.Content` or `Menu.SubContent`, read by items, labels and the icons inside them. */
export const MenuSizeContext = createContext<MenuSize>("md");

/**
 * What a `Menu.Group` or `Menu.RadioGroup` shares with a `Menu.Label` inside it: the label reports its id, and the
 * group points `aria-labelledby` at it. `null` outside a group, where a label is only a heading.
 */
export interface MenuGroupContextValue {
  setLabelId: (id: string | undefined) => void;
}

export const MenuGroupContext = createContext<MenuGroupContextValue | null>(null);

/** The chosen value of the nearest `Menu.RadioGroup`, so an item can state its own `aria-checked`. */
export const MenuRadioValueContext = createContext<string | undefined>(undefined);

/**
 * Set by a radio item as it is chosen, when it can't be (disabled with a reason, or busy): Radix hands the value to the
 * group whether or not the select was prevented, so the group has to be told to ignore that one.
 */
export const MenuRadioIgnoreContext = createContext<MutableRefObject<boolean>>({ current: false });

/**
 * A value that is either the caller's (controlled) or the component's own (uncontrolled), reporting every change.
 * The state is the component's own so that parts which draw from it (a trigger's `aria-expanded`, an item's
 * indicator) don't depend on a primitive's internal context.
 */
export function useControllableState<T>(
  controlled: T | undefined,
  defaultValue: T,
  onChange: ((value: T) => void) | undefined,
): readonly [T, (next: T) => void] {
  const [own, setOwn] = useState<T>(defaultValue);
  const isControlled = controlled !== undefined;
  const set = useCallback(
    (next: T) => {
      if (!isControlled) setOwn(next);
      onChange?.(next);
    },
    [isControlled, onChange],
  );
  return [isControlled ? controlled : own, set] as const;
}
