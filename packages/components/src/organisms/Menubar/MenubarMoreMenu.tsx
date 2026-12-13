import { DotsThreeIcon } from "@dbm-system/icons";
import {
  isValidElement,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import { menuSharedParts } from "../../internal/menu/menuParts";
import styles from "./Menubar.module.css";
import { MORE_MENU, type MenubarItemInfo } from "./MenubarContext";
import { MenubarContent } from "./MenubarContent";
import { MenubarMenu } from "./MenubarMenu";
import { MenubarTrigger } from "./MenubarTrigger";
import type { MenubarActionProps } from "./Menubar.types";

type Entry = { id: string; info: MenubarItemInfo };

// What a part was given, as an item's element takes it: a `<button>`'s attributes go to a `<div>`, and `onSelect` is
// passed by name.
type MovedProps = Omit<ComponentPropsWithoutRef<"div">, "onSelect">;

/** A menu of the bar as a submenu, or, disabled with a reason, as the disabled item that says why. */
function MovedMenu({
  info,
}: {
  info: Extract<MenubarItemInfo, { kind: "menu" }>;
}) {
  const {
    asChild,
    icon,
    trailing,
    disabled = false,
    disabledReason,
    children,
    ...rest
  } = info.trigger ?? {};
  const props = rest as MovedProps;
  // An `asChild` trigger is an element of the app's own: its content is the label, not the element.
  const own =
    asChild && isValidElement<{ children?: ReactNode }>(children)
      ? children.props.children
      : children;
  const label = own ?? info.trigger?.["aria-label"];
  if (disabled && disabledReason !== undefined && disabledReason !== null) {
    return (
      <menuSharedParts.Item
        {...props}
        icon={icon}
        trailing={trailing}
        disabled
        disabledReason={disabledReason}
      >
        {label}
      </menuSharedParts.Item>
    );
  }
  return (
    <menuSharedParts.Sub>
      <menuSharedParts.SubTrigger {...props} icon={icon} disabled={disabled}>
        {trailing === undefined || trailing === null ? (
          label
        ) : (
          <span className={styles.movedRow}>
            <span>{label}</span>
            <span className={styles.trailing}>{trailing}</span>
          </span>
        )}
      </menuSharedParts.SubTrigger>
      <menuSharedParts.SubContent
        size={info.content?.size}
        className={info.content?.className}
        style={info.content?.style}
      >
        {info.content?.children}
      </menuSharedParts.SubContent>
    </menuSharedParts.Sub>
  );
}

/** An action as an item, with everything it was given: with `asChild`, its own element is the item. */
function MovedAction({ action }: { action: MenubarActionProps }) {
  const {
    asChild = false,
    icon,
    trailing,
    disabled = false,
    disabledReason,
    onSelect,
    onClickCapture,
    children,
    ...rest
  } = action;
  const props = rest as MovedProps;
  return (
    <menuSharedParts.Item
      {...props}
      asChild={asChild}
      icon={icon}
      trailing={trailing}
      disabled={disabled}
      disabledReason={disabled ? disabledReason : undefined}
      onSelect={(event) => {
        onSelect?.(event);
      }}
      // A link has no `disabled`, so its click is stopped, as in the bar.
      onClickCapture={(event) => {
        if (asChild && disabled) {
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        onClickCapture?.(
          event as unknown as Parameters<NonNullable<typeof onClickCapture>>[0],
        );
      }}
    >
      {/* An icon-only action is named by its `aria-label`, which a row shows. */}
      {asChild ? children : (children ?? action["aria-label"])}
    </menuSharedParts.Item>
  );
}

/** The menu that holds the menus and actions that did not fit: each menu is a submenu, each action an item. */
export function MenubarMoreMenu({
  hidden,
  label,
}: {
  hidden: Entry[];
  label: string;
}) {
  return (
    <MenubarMenu value={MORE_MENU}>
      <MenubarTrigger
        icon={DotsThreeIcon}
        data-menubar-more=""
        aria-label={label}
        title={label}
      />
      <MenubarContent>
        {hidden.map(({ id, info }) =>
          info.kind === "menu" ? (
            <MovedMenu key={id} info={info} />
          ) : (
            <MovedAction key={id} action={info.props} />
          ),
        )}
      </MenubarContent>
    </MenubarMenu>
  );
}
