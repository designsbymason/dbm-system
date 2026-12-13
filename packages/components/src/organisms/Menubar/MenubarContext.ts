import { createContext, type MutableRefObject } from "react";
import type {
  MenubarActionProps,
  MenubarContentProps,
  MenubarController,
  MenubarSize,
  MenubarTriggerProps,
} from "./Menubar.types";

/** What a menu or an action tells the bar about itself, so the bar can open it from code and refuse to open what can't open. */
export interface MenubarEntry {
  kind: "menu" | "action";
  trigger: () => HTMLElement | null;
  /** Whether nothing can open: the trigger is disabled, or the item is an action or has moved into "More". */
  blocked: () => boolean;
  /** Set by the bar before it opens the menu from code, and read once by the panel as it takes focus. */
  focusFirstRef?: MutableRefObject<boolean>;
}

/**
 * What a menu or an action tells the bar about itself while `overflow="menu"` is on, so the bar can draw it in its "More"
 * menu without reading its own children: a menu is a submenu there, an action an item. It is the parts' own props, so
 * what "More" draws keeps their names, reasons, trailing content and handlers.
 */
export type MenubarItemInfo = {
  /** The marker the item leaves in the bar, which says where it is among the others even while it is not drawn. */
  slot: () => HTMLElement | null;
} & (
  | {
      kind: "menu";
      /** A menu's `value`. */
      value: string;
      trigger?: MenubarTriggerProps;
      content?: MenubarContentProps;
    }
  | { kind: "action"; props: MenubarActionProps }
);

/** What the bar shares with its menus: the open menu, how to change it, and the size and direction they follow. */
export interface MenubarContextValue {
  value: string;
  setValue: (value: string) => void;
  size: MenubarSize;
  dir: "ltr" | "rtl";
  /** Reports that a menu has finished opening or closing. */
  reportComplete: (value: string, open: boolean) => void;
  /** Tells the bar a menu or an action is there; returns what undoes it. */
  register: (value: string, entry: MenubarEntry) => () => void;
  /**
   * Whether the closing menu should leave focus where the bar put it (on an action it just handed focus to) instead of
   * returning it to its trigger, as Radix does. Reads and clears the note.
   */
  takeFocusHandoff: () => boolean;
  /** Whether menus and actions move into a "More" menu when they do not fit. */
  overflowMenu: boolean;
  /** The items (by id) that are in the "More" menu now, and so are not drawn in the bar. */
  hiddenIds: ReadonlySet<string>;
  /** Tells the bar what an item is, for the "More" menu; call again when it changes. */
  registerItem: (id: string, info: MenubarItemInfo) => void;
  unregisterItem: (id: string) => void;
}

export const MenubarContext = createContext<MenubarContextValue | null>(null);

/** What a `Menubar.Menu` shares with its trigger and panel. */
export interface MenubarMenuContextValue {
  value: string;
  /** Called by the trigger while it is disabled (and with `false` when it is not or is gone). */
  setBlocked: (blocked: boolean) => void;
  /** Whether the bar asked for focus on the first item, and forgets the ask. Read once by the panel as it opens. */
  takeFocusFirst: () => boolean;
  /** Whether the menu has moved into "More": its parts stay mounted to report themselves, and draw nothing. */
  hidden: boolean;
  /** Called by the trigger and the panel with their props, for the "More" menu. */
  reportPart: (part: {
    trigger?: MenubarTriggerProps;
    content?: MenubarContentProps;
  }) => void;
}

export const MenubarMenuContext = createContext<MenubarMenuContextValue | null>(
  null,
);

/** The controller of the nearest `Menubar`. `null` outside one. */
export const MenubarControllerContext = createContext<MenubarController | null>(
  null,
);

/** What a controller outside a bar does: nothing. */
export const INERT_CONTROLLER: MenubarController = {
  open: () => false,
  close: () => undefined,
  value: "",
};

/** The name of the menu that holds what does not fit the bar (`overflow="menu"`). */
export const MORE_MENU = "__menubar-more";
