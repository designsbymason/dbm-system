import { ArrowRightIcon, ArrowSquareOutIcon, CaretDownIcon } from "@dbm-system/icons";
import { cx, mergeDefined, mergeRefs, useResolvedResponsiveValue } from "@dbm-system/utils";
import * as Primitive from "@radix-ui/react-navigation-menu";
import { Slot, Slottable } from "@radix-ui/react-slot";
import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ComponentPropsWithoutRef, CSSProperties, FocusEvent, MouseEvent, PointerEvent, ReactElement, ReactNode, RefObject } from "react";
import { Badge } from "../../atoms/Badge";
import type { BadgeProps } from "../../atoms/Badge";
import { Collapse } from "../../atoms/Collapse";
import { Icon } from "../../atoms/Icon";
import { VisuallyHidden } from "../../atoms/VisuallyHidden";
import { blockDisabledClick, EXTERNAL_HREF_PATTERN } from "../../internal/linkGuard";
import { warnOnce } from "../../internal/warnOnce";
import { useNavigationEmbed } from "../../internal/navigationEmbed";
import styles from "./NavigationMenu.module.css";
import {
  NavigationMenuContentContext,
  NavigationMenuContext,
  NavigationMenuItemContext,
  defaultLabels,
  useNavigationMenuContext,
} from "./NavigationMenuContext";
import type { NavigationMenuContextValue } from "./NavigationMenuContext";
import type {
  NavigationMenuContentProps,
  NavigationMenuController,
  NavigationMenuCurrentMatch,
  NavigationMenuCurrentVariant,
  NavigationMenuFeatureProps,
  NavigationMenuFooterProps,
  NavigationMenuGroupProps,
  NavigationMenuItemProps,
  NavigationMenuLinkProps,
  NavigationMenuListProps,
  NavigationMenuPanelAlign,
  NavigationMenuPanelSize,
  NavigationMenuProps,
  NavigationMenuSize,
  NavigationMenuTriggerProps,
} from "./NavigationMenu.types";
import { useDirection } from "../../atoms/DirectionProvider";
import { useProvidedLabels } from "../../internal/useProvidedLabels";
import { elementType, isElementOf } from "../../internal/partType";

/** How long the pointer rests on a trigger or link before `onIntent` is called. */
const INTENT_DELAY_MS = 100;

const sizeClass: Record<NavigationMenuSize, string> = {
  xs: styles.sizeXs!,
  sm: styles.sizeSm!,
  md: styles.sizeMd!,
  lg: styles.sizeLg!,
  xl: styles.sizeXl!,
};

const currentVariantClass: Record<NavigationMenuCurrentVariant, string> = {
  subtle: styles.currentSubtle!,
  underline: styles.currentUnderline!,
  solid: styles.currentSolid!,
};

const splitVariantClass: Record<NavigationMenuCurrentVariant, string> = {
  subtle: styles.splitSubtle!,
  underline: styles.splitUnderline!,
  solid: styles.splitSolid!,
};

const panelSizeClass: Record<NavigationMenuPanelSize, string | undefined> = {
  auto: undefined,
  sm: styles.panelSm,
  md: styles.panelMd,
  lg: styles.panelLg,
  full: styles.panelFull,
};

// --- Which link is the current page ------------------------------------------------------------------------------------------

/** The same-site path of an address, without its query, hash or trailing slash; `null` for a hash, an empty one or another site. */
function sitePath(href: string | undefined): string | null {
  if (href === undefined || href === "" || href.startsWith("#") || EXTERNAL_HREF_PATTERN.test(href)) return null;
  const path = href.split("#")[0]!.split("?")[0]!;
  if (path === "") return null;
  return path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
}

function matchesCurrent(currentPath: string | undefined, href: string | undefined, mode: NavigationMenuCurrentMatch): boolean {
  const here = sitePath(currentPath);
  const target = sitePath(href);
  if (here === null || target === null) return false;
  if (mode === "prefix" && target !== "/") return here === target || here.startsWith(`${target}/`);
  return here === target;
}

/** The address of an `asChild` link: the slotted element's own `href`, when it has one. */
function slottedHrefOf(children: ReactNode): string | undefined {
  return isValidElement<{ href?: unknown }>(children) && typeof children.props.href === "string" ? children.props.href : undefined;
}

/** The text inside these children, as the page would read it, for a name built from a label that is not a plain string. */
function textOf(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  return isValidElement<{ children?: ReactNode }>(node) ? textOf(node.props.children) : "";
}

/** Whether a link somewhere in these children is the current page. Links wrapped in a component of your own are not seen. */
function holdsCurrent(node: ReactNode, currentPath: string | undefined, mode: NavigationMenuCurrentMatch): boolean {
  let found = false;
  Children.forEach(node, (child) => {
    if (found || !isValidElement(child)) return;
    const props = child.props as { asChild?: boolean; current?: boolean; href?: string; children?: ReactNode };
    const type = elementType(child);
    if (type === NavigationMenuLink || type === NavigationMenuTrigger) {
      const href = props.asChild ? (slottedHrefOf(props.children) ?? props.href) : props.href;
      found = props.current ?? matchesCurrent(currentPath, href, mode);
      return;
    }
    // A group's heading and a featured block are links too, and hold other links besides.
    if ((type === NavigationMenuGroup || type === NavigationMenuFeature) && matchesCurrent(currentPath, props.href, mode)) {
      found = true;
      return;
    }
    if (props.children !== undefined) found = holdsCurrent(props.children, currentPath, mode);
  });
  return found;
}

// --- Room ------------------------------------------------------------------------------------------------------------------------

/**
 * Tells a panel how much room there is, in custom properties the stylesheet caps its width and height with: the width from the
 * element it hangs from to the edge of what can show it (the window, narrowed by any ancestor that clips) on the side it grows toward (centred, twice the distance to the nearer edge; beside a
 * vertical menu, what is left beyond it), and the height below it. A panel is positioned from its menu or item and not from the
 * screen, so without them a panel wider or taller than the room runs off the screen instead of wrapping its links or scrolling. With
 * `auto` it also settles which side to grow toward. Written onto the element directly, from an effect, so a server render has none.
 */
function useRoom(
  ref: RefObject<HTMLElement | null>,
  enabled: boolean,
  choice: NavigationMenuPanelAlign,
  open: boolean,
  vertical: boolean,
  full: boolean,
): "start" | "center" | "end" {
  const [resolved, setResolved] = useState<"start" | "center" | "end">(choice === "auto" ? "start" : choice);
  useEffect(() => {
    const element = ref.current;
    if (!enabled || element === null) return;
    // What can show a panel is the window narrowed by every ancestor that clips: a box that scrolls or hides its overflow (a demo's
    // frame, a page's scrolling main) ends the room at its own edge, which is narrower than the window.
    const clippers: HTMLElement[] = [];
    for (let node = element.parentElement; node !== null && node !== document.body && node !== document.documentElement; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.overflowX !== "visible" || style.overflowY !== "visible") clippers.push(node);
    }
    const update = () => {
      let left = 0;
      let top = 0;
      let right = document.documentElement.clientWidth;
      let bottom = window.innerHeight;
      for (const clipper of clippers) {
        const box = clipper.getBoundingClientRect();
        left = Math.max(left, box.left);
        top = Math.max(top, box.top);
        right = Math.min(right, box.right);
        bottom = Math.min(bottom, box.bottom);
      }
      const rect = element.getBoundingClientRect();
      const rtl = getComputedStyle(element).direction === "rtl";
      const toEnd = rtl ? rect.right - left : right - rect.left;
      const toStart = rtl ? right - rect.left : rect.right - left;
      const side = choice === "auto" ? (toEnd < toStart ? "end" : "start") : choice;
      let room = side === "end" ? toStart : toEnd;
      if (side === "center") {
        const middle = (rect.left + rect.right) / 2;
        room = 2 * Math.min(middle - left, right - middle);
      }
      if (vertical) room = rtl ? rect.left - left : right - rect.right;
      element.style.setProperty("--navigation-menu-room", `${Math.max(0, Math.floor(room))}px`);
      const blockRoom = vertical ? bottom - rect.top : bottom - rect.bottom;
      element.style.setProperty("--navigation-menu-room-block", `${Math.max(0, Math.floor(blockRoom))}px`);
      if (full) element.style.setProperty("--navigation-menu-full", `${element.offsetParent?.clientWidth ?? right - left}px`);
      setResolved(side);
    };
    update();
    window.addEventListener("resize", update);
    const observer = new ResizeObserver(update);
    for (const clipper of clippers) observer.observe(clipper);
    // The room below moves as the page scrolls, which only matters while a panel is open.
    if (open) window.addEventListener("scroll", update, { passive: true, capture: true });
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, { capture: true });
      observer.disconnect();
      for (const name of ["--navigation-menu-room", "--navigation-menu-room-block", "--navigation-menu-full"]) element.style.removeProperty(name);
    };
  }, [ref, enabled, choice, open, vertical, full]);
  return resolved;
}

/** Whether something gives a link or trigger a name: text or a badge or description, or an `aria-label` / `aria-labelledby`. */
function hasName(children: ReactNode, label: string | undefined, labelledBy: string | undefined, ...others: ReactNode[]): boolean {
  if (label !== undefined && label !== "") return true;
  if (labelledBy !== undefined && labelledBy !== "") return true;
  return [children, ...others].some((part) => part !== undefined && part !== null && part !== false && part !== "");
}

// --- Fit -------------------------------------------------------------------------------------------------------------------------

const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The menu's list: the first one inside it (the primitive wraps it in a box of its own). */
const listOf = (root: HTMLElement) => root.querySelector("ul");

/** What the items are, by the text of each one's own trigger or link, so that opening a section of the stacked form changes nothing. */
const itemsSignature = (list: HTMLElement) => Array.from(list.children, (item) => item.querySelector("[data-nm-stop]")?.textContent ?? "").join("\n");

/**
 * For `presentation="auto"`: whether the row of items is wider than the menu, so the menu should be stacked. The row is only there
 * to measure while the menu is drawn as a row, so the width it needed is kept, and the menu goes back once it has that much; a
 * change of the items or of the size draws the row again to measure it afresh. Measured before paint, so a change of form is not
 * seen half way. Returns `null` for a row, and for the stacked form the widths of the row's items, for the menu to keep asking its
 * parent for the room of the row (see `FitSizer`).
 */
function useStackedToFit(ref: RefObject<HTMLElement | null>, enabled: boolean, size: string): readonly number[] | null {
  const [collapsed, setCollapsed] = useState<readonly number[] | null>(null);
  const needed = useRef(0);
  const measuredSize = useRef(size);
  useIsomorphicLayoutEffect(() => {
    const root = ref.current;
    if (!enabled || root === null) return;
    const list = listOf(root);
    if (list === null) return;
    if (collapsed && measuredSize.current !== size) {
      setCollapsed(null);
      return;
    }
    measuredSize.current = size;
    const check = () => {
      const style = getComputedStyle(root);
      const room = root.clientWidth - (Number.parseFloat(style.paddingInlineStart) || 0) - (Number.parseFloat(style.paddingInlineEnd) || 0);
      // Nothing to measure: hidden, or a document with no layout.
      if (root.clientWidth === 0) return;
      if (collapsed) {
        if (room >= needed.current) setCollapsed(null);
        return;
      }
      const inline = list.style.width;
      list.style.width = "max-content";
      needed.current = list.offsetWidth;
      const widths = Array.from(list.children, (item) => (item as HTMLElement).offsetWidth);
      list.style.width = inline;
      // Widths are read in whole pixels, so a row is allowed the one that rounding can add.
      if (needed.current <= room + 1) return;
      // What the gaps and the list's own padding add goes to the last item, so that the widths sum to the row.
      const gap = Number.parseFloat(getComputedStyle(list).columnGap) || 0;
      const rest = needed.current - widths.reduce((sum, width) => sum + width, 0) - gap * Math.max(0, widths.length - 1);
      if (widths.length > 0) widths[widths.length - 1]! += rest;
      setCollapsed(widths);
    };
    check();
    const signature = itemsSignature(list);
    const resize = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(check);
    resize?.observe(root);
    // An item that grows (a font arriving, a badge) changes what the row needs without changing the menu's width.
    if (!collapsed) for (const item of list.children) resize?.observe(item);
    const mutations = new MutationObserver(() => {
      if (itemsSignature(list) === signature) return;
      if (collapsed) setCollapsed(null);
      else check();
    });
    mutations.observe(list, { childList: true, subtree: true, characterData: true });
    return () => {
      resize?.disconnect();
      mutations.disconnect();
    };
  }, [ref, enabled, collapsed, size]);
  return enabled ? collapsed : null;
}

/**
 * Nothing to see: a row of empty boxes as wide as the items of the row, wrapping, inside a stacked `auto` menu. A parent sized to fit
 * the menu (a plain box in a flex header) would otherwise shrink to the stacked list and never give the row its room back. It asks
 * for the width of the row where there is room, and no more than its widest item where there is not.
 */
function FitSizer({ widths }: { widths: readonly number[] }) {
  return (
    <div aria-hidden="true" className={styles.sizer}>
      {widths.map((width, index) => (
        <span key={index} style={{ inlineSize: width }} />
      ))}
    </div>
  );
}

// --- Intent --------------------------------------------------------------------------------------------------------------------

/** Calls `onIntent` when a mouse has rested on the element for a moment, or it takes focus: the moment to prefetch what it leads to. */
function useIntent(onIntent: (() => void) | undefined) {
  const handler = useRef(onIntent);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => {
    handler.current = onIntent;
  });
  useEffect(() => () => clearTimeout(timer.current), []);
  return useMemo(
    () => ({
      enter: (event: PointerEvent<HTMLElement>) => {
        if (handler.current === undefined || event.pointerType !== "mouse") return;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => handler.current?.(), INTENT_DELAY_MS);
      },
      leave: () => clearTimeout(timer.current),
      focus: (_event: FocusEvent<HTMLElement>) => handler.current?.(),
    }),
    [],
  );
}

// --- Shared drawing ------------------------------------------------------------------------------------------------------------

/**
 * A badge you pass is drawn as written (its tone, variant, `max`…) with the size filled in; anything else is a brand badge's
 * content, solid, or subtle on a brand fill (the solid current-page look), where a solid brand pill would be the colour of what is
 * under it.
 */
function renderBadge(badge: ReactNode, onBrandFill = false) {
  if (badge === undefined || badge === null) return null;
  if (isElementOf(badge, Badge)) {
    return cloneElement(badge as ReactElement<BadgeProps>, { size: (badge as ReactElement<BadgeProps>).props.size ?? "xs" });
  }
  return (
    <Badge tone="brand" variant={onBrandFill ? "subtle" : "solid"} size="xs">
      {badge}
    </Badge>
  );
}

interface SelectableAnchorProps extends Omit<ComponentPropsWithoutRef<"a">, "onSelect"> {
  asChild?: boolean;
  current?: boolean;
  disabled?: boolean;
  onSelect?: (event: Event) => void;
  onIntent?: () => void;
}

/**
 * The anchor every link-like part draws on: choosing it closes the panel (in the stacked form, the open item and, in a bar's phone
 * menu, the menu), unless `onSelect` calls `preventDefault()`. The caller's own `onClick` is on the element inside the primitive's
 * link, merged by the slot and not composed by the primitive, so a handler that prevents the default (a router's does) never stops
 * the panel closing.
 */
const SelectableAnchor = forwardRef<HTMLAnchorElement, SelectableAnchorProps>(
  (
    {
      asChild = false,
      current = false,
      disabled = false,
      onSelect,
      onIntent,
      onClick,
      onClickCapture,
      onPointerEnter,
      onPointerLeave,
      onFocus,
      children,
      ...props
    },
    ref,
  ) => {
    const { stacked, setValue, closePanel, currentType } = useNavigationMenuContext("NavigationMenu.Link");
    const intent = useIntent(onIntent);
    const Element = asChild ? Slot : "a";
    const common = {
      ...props,
      ref,
      "aria-current": current ? currentType : undefined,
      "aria-disabled": disabled || undefined,
      onClickCapture: (event: MouseEvent<HTMLAnchorElement>) => {
        if (!blockDisabledClick(event, disabled)) onClickCapture?.(event);
      },
      onPointerEnter: (event: PointerEvent<HTMLAnchorElement>) => {
        onPointerEnter?.(event);
        intent.enter(event);
      },
      onPointerLeave: (event: PointerEvent<HTMLAnchorElement>) => {
        onPointerLeave?.(event);
        intent.leave();
      },
      onFocus: (event: FocusEvent<HTMLAnchorElement>) => {
        onFocus?.(event);
        intent.focus(event);
      },
    };

    if (stacked) {
      return (
        <Element
          {...common}
          onClick={(event: MouseEvent<HTMLAnchorElement>) => {
            onClick?.(event);
            const selection = new Event("navigationMenu.linkSelect", { cancelable: true });
            onSelect?.(selection);
            if (selection.defaultPrevented) return;
            setValue("");
            closePanel?.();
          }}
        >
          {children}
        </Element>
      );
    }

    return (
      <Primitive.Link asChild active={current} onSelect={onSelect}>
        <Element {...common} onClick={onClick}>
          {children}
        </Element>
      </Primitive.Link>
    );
  },
);
SelectableAnchor.displayName = "NavigationMenu.SelectableAnchor";

// --- The parts -----------------------------------------------------------------------------------------------------------------

/**
 * The site-header navigation with panels: a row of triggers each opening a panel of grouped links under it (a mega menu), or a
 * link that goes straight to a page. It follows the disclosure-navigation pattern (a `<nav>` of a list, buttons with
 * `aria-expanded`), not `role="menu"`: use `Menu` for a list of actions and `Navbar.Group` for a short dropdown of links.
 *
 * Opens on hover (after a short rest), on a press, or with Enter or Space; with a panel open the Down arrow moves into it, and `Escape`
 * closes it and returns focus to its trigger. Left and Right move between the triggers and top-level links; `Tab` goes into the open panel.
 *
 * Drawn on its own it is a bar of triggers. Put it inside `Navbar.Links` and it follows the bar's look, and in the bar's phone menu
 * it becomes the stacked form (`presentation="stacked"`), a vertical list of disclosure buttons, so one set of items serves both.
 *
 * @example
 * <NavigationMenu aria-label="Primary">
 *   <NavigationMenu.List>
 *     <NavigationMenu.Item>
 *       <NavigationMenu.Trigger>Products</NavigationMenu.Trigger>
 *       <NavigationMenu.Content>
 *         <NavigationMenu.Group label="Platform" columns={2}>
 *           <NavigationMenu.Link href="/analytics" description="Dashboards for every team">Analytics</NavigationMenu.Link>
 *           <NavigationMenu.Link href="/automation" description="Workflows that run themselves">Automation</NavigationMenu.Link>
 *         </NavigationMenu.Group>
 *       </NavigationMenu.Content>
 *     </NavigationMenu.Item>
 *     <NavigationMenu.Item>
 *       <NavigationMenu.Link href="/pricing" current>Pricing</NavigationMenu.Link>
 *     </NavigationMenu.Item>
 *   </NavigationMenu.List>
 * </NavigationMenu>
 */
const NavigationMenuRoot = forwardRef<HTMLElement, NavigationMenuProps>(
  (
    {
      children,
      value: valueProp,
      defaultValue = "",
      onValueChange,
      onOpenChangeComplete,
      controllerRef,
      presentation = "mega",
      exclusive = true,
      viewport = true,
      panelAlign: panelAlignChoice = "start",
      panelSize = "auto",
      orientation = "horizontal",
      indicator = false,
      currentPath,
      currentMatch = "exact",
      currentType = "page",
      size = "md",
      currentVariant: ownCurrentVariant = "underline",
      rounded: ownRounded = false,
      delayDuration = 200,
      skipDelayDuration = 300,
      dir: ownDirProp,
      labels: ownLabels,
      className,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      ...props
    },
    ref,
  ) => {
    const labels = useProvidedLabels("NavigationMenu", ownLabels);
    const ownDir = useDirection(ownDirProp);
    const embed = useNavigationEmbed();
    const embedded = embed !== null;
    const resolvedPresentation = useResolvedResponsiveValue(presentation, "mega");
    const currentVariant = embed?.currentVariant ?? ownCurrentVariant;
    const rounded = embed?.rounded ?? ownRounded;
    const dir = embed?.dir ?? ownDir;
    const mergedLabels = useMemo(() => mergeDefined(defaultLabels, labels), [labels]);
    const name = ariaLabelledBy === undefined ? (ariaLabel ?? mergedLabels.navigation) : ariaLabel;

    const controlled = valueProp !== undefined;
    const [inner, setInner] = useState(defaultValue);
    const [interacted, setInteracted] = useState(false);
    const value = controlled ? valueProp : inner;
    const rootRef = useRef<HTMLElement | null>(null);
    // `auto` is for a row of its own: a column needs no change, and a `Navbar` already folds its links into a menu panel.
    const auto = resolvedPresentation === "auto" && orientation === "horizontal" && !embedded;
    const tooNarrow = useStackedToFit(rootRef, auto, size);
    const stacked = (embed?.inPanel ?? false) || resolvedPresentation === "stacked" || tooNarrow !== null;
    const vertical = orientation === "vertical" && !stacked;
    const panelAlign = useRoom(rootRef, !stacked && viewport, panelAlignChoice, value !== "", vertical, panelSize === "full");
    const mergedRef = useMemo(() => mergeRefs(ref, rootRef), [ref]);
    const setValue = useCallback(
      (next: string) => {
        if (next === value) return;
        setInteracted(true);
        if (!controlled) setInner(next);
        onValueChange?.(next);
      },
      [controlled, value, onValueChange],
    );

    // Code outside the menu: one object, whose methods read the latest state.
    const latest = useRef({ value, setValue });
    useEffect(() => {
      latest.current = { value, setValue };
    });
    const controller = useMemo<NavigationMenuController>(
      () => ({
        open: (next) => {
          if (latest.current.value === next) return false;
          latest.current.setValue(next);
          return true;
        },
        close: () => {
          if (latest.current.value === "") return false;
          latest.current.setValue("");
          return true;
        },
        get value() {
          return latest.current.value;
        },
      }),
      [],
    );
    useImperativeHandle(controllerRef, () => controller, [controller]);

    // Reports a panel once its entrance or exit is over: after the animations the change started have finished.
    const completion = useRef(onOpenChangeComplete);
    const previous = useRef(value);
    useEffect(() => {
      completion.current = onOpenChangeComplete;
    });
    useEffect(() => {
      const before = previous.current;
      previous.current = value;
      if (before === value) return;
      let cancelled = false;
      void (async () => {
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        // A page without the Web Animations API (a test DOM) has nothing to wait for.
        const animations = typeof rootRef.current?.getAnimations === "function" ? rootRef.current.getAnimations({ subtree: true }) : [];
        await Promise.allSettled(animations.map((animation) => animation.finished));
        if (!cancelled) completion.current?.(value !== "", value !== "" ? value : before);
      })();
      return () => {
        cancelled = true;
      };
    }, [value]);

    // A swap between the mega and the stacked form (a width map crossing its step) draws different elements, so a focused trigger or
    // link would be removed and focus would fall to the page. Which stop had focus is remembered, by its place among the stops, and
    // focus is given to the same stop of the new form, only when the old one was lost, never taken from anywhere else.
    const focusStop = useRef<number | null>(null);
    useEffect(() => {
      const root = rootRef.current;
      if (root === null) return;
      const note = (event: globalThis.FocusEvent) => {
        const target = event.target as Element;
        const stop = target.closest("[data-nm-stop]") ?? target.closest("[data-nm-item]")?.querySelector("[data-nm-stop]");
        focusStop.current = stop ? [...root.querySelectorAll("[data-nm-stop]")].indexOf(stop) : null;
      };
      // Focus leaving for somewhere else forgets the stop. A browser may also report a blur for an element that is being removed, which
      // is the very swap this is for, so that one is told apart by the element being gone once the removal has finished.
      const leave = (event: globalThis.FocusEvent) => {
        const target = event.target as Node;
        if (event.relatedTarget instanceof Node && root.contains(event.relatedTarget)) return;
        queueMicrotask(() => {
          if (target.isConnected) focusStop.current = null;
        });
      };
      root.addEventListener("focusin", note);
      root.addEventListener("focusout", leave);
      return () => {
        root.removeEventListener("focusin", note);
        root.removeEventListener("focusout", leave);
      };
    }, [stacked]);
    const wasStacked = useRef(stacked);
    useEffect(() => {
      if (wasStacked.current === stacked) return;
      wasStacked.current = stacked;
      const index = focusStop.current;
      if (index === null || (document.activeElement !== document.body && document.activeElement !== null)) return;
      rootRef.current?.querySelectorAll<HTMLElement>("[data-nm-stop]")[index]?.focus();
    }, [stacked]);

    // Combinations the menu ignores, said once in development.
    useEffect(() => {
      if (process.env.NODE_ENV === "production") return;
      if (indicator && ((stacked && !auto) || !viewport || vertical)) {
        warnOnce("NavigationMenu: `indicator` needs the shared panel area (`viewport`) and the horizontal direction, and is not drawn otherwise.");
      }
      if (exclusive === false && !stacked && !auto) warnOnce("NavigationMenu: `exclusive` only applies to the stacked form; the mega form shows one panel at a time.");
      if (controlled && defaultValue !== "") warnOnce("NavigationMenu: `defaultValue` is ignored when `value` is controlled.");
      if (panelSize === "full" && !stacked && rootRef.current?.offsetParent === document.body) {
        warnOnce("NavigationMenu: `panelSize=\"full\"` spans the nearest positioned ancestor, and there is none, so it spans the page; give the box to span `position: relative` (a sticky `Navbar` is one).");
      }
    }, [auto, indicator, stacked, viewport, vertical, exclusive, controlled, defaultValue, panelSize]);

    const context = useMemo<NavigationMenuContextValue>(
      () => ({
        stacked,
        embedded,
        viewport,
        panelAlign,
        panelAlignChoice,
        panelSize,
        orientation: vertical ? "vertical" : "horizontal",
        indicator,
        exclusive,
        controlled,
        interacted,
        size,
        currentVariant,
        rounded,
        dir,
        labels: mergedLabels,
        delayDuration,
        currentPath,
        currentMatch,
        currentType,
        value,
        setValue,
        closePanel: embed?.closePanel ?? null,
      }),
      [
        stacked,
        embedded,
        viewport,
        panelAlign,
        panelAlignChoice,
        panelSize,
        vertical,
        indicator,
        exclusive,
        controlled,
        interacted,
        size,
        currentVariant,
        rounded,
        dir,
        mergedLabels,
        delayDuration,
        currentPath,
        currentMatch,
        currentType,
        value,
        setValue,
        embed?.closePanel,
      ],
    );

    // Inside a bar's links the bar sets the text size; anywhere else (and in the bar's phone menu) the menu's own `size` does.
    const rootClass = cx(
      styles.root,
      (!embedded || stacked) && sizeClass[size],
      embedded && !stacked && styles.embedded,
      stacked && styles.stackedRoot,
      auto && styles.auto,
      !stacked && vertical && styles.vertical,
      !stacked && panelSize === "full" && styles.rootFull,
      className,
    );

    if (stacked) {
      const stackedProps = { ...props, className: rootClass, ref: mergedRef as never };
      return (
        <NavigationMenuContext.Provider value={context}>
          {embedded ? (
            // `role="listitem"` is redundant on paper; Safari with VoiceOver drops list semantics under `list-style: none`.
            // eslint-disable-next-line jsx-a11y/no-redundant-roles
            <li {...stackedProps} role="listitem">
              {children}
            </li>
          ) : (
            <nav {...stackedProps} dir={dir} aria-label={name} aria-labelledby={ariaLabelledBy}>
              {tooNarrow && <FitSizer widths={tooNarrow} />}
              {children}
            </nav>
          )}
        </NavigationMenuContext.Provider>
      );
    }

    const panelArea = viewport && (
      <div className={styles.viewportFrame} data-align={panelAlign}>
        <Primitive.Viewport className={styles.viewport} />
      </div>
    );
    const primitiveProps = {
      value,
      onValueChange: setValue,
      dir,
      orientation,
      delayDuration,
      skipDelayDuration,
    };

    return (
      <NavigationMenuContext.Provider value={context}>
        {embedded ? (
          <Primitive.Root asChild {...primitiveProps}>
            {/* eslint-disable-next-line jsx-a11y/no-redundant-roles */}
            <li {...props} ref={mergedRef as never} role="listitem" className={rootClass}>
              {children}
              {panelArea}
            </li>
          </Primitive.Root>
        ) : (
          <Primitive.Root {...props} ref={mergedRef} aria-label={name} aria-labelledby={ariaLabelledBy} {...primitiveProps} className={rootClass}>
            {children}
            {panelArea}
          </Primitive.Root>
        )}
      </NavigationMenuContext.Provider>
    );
  },
);
NavigationMenuRoot.displayName = "NavigationMenu";

/** The row of items. A list, with `role="list"` stated so Safari keeps its list semantics. */
export const NavigationMenuList = forwardRef<HTMLUListElement, NavigationMenuListProps>(({ className, children, ...props }, ref) => {
  const { stacked, indicator, viewport, orientation } = useNavigationMenuContext("NavigationMenu.List");
  // eslint-disable-next-line jsx-a11y/no-redundant-roles
  if (stacked) return <ul {...props} ref={ref} role="list" className={cx(styles.list, styles.stackedList, className)}>{children}</ul>;
  return (
    <Primitive.List {...props} ref={ref} role="list" className={cx(styles.list, className)}>
      {children}
      {indicator && viewport && orientation === "horizontal" && (
        <Primitive.Indicator className={styles.indicator}>
          <span className={styles.arrow} />
        </Primitive.Indicator>
      )}
    </Primitive.List>
  );
});
NavigationMenuList.displayName = "NavigationMenu.List";

/** One entry of the list: a trigger with its panel, or a link. */
export const NavigationMenuItem = forwardRef<HTMLLIElement, NavigationMenuItemProps>(
  ({ value: valueProp, defaultOpen, panelAlign: ownAlign, className, children, ...props }, ref) => {
    const menu = useNavigationMenuContext("NavigationMenu.Item");
    const { stacked, viewport, value: openValue, setValue, controlled, exclusive, interacted, currentPath, currentMatch } = menu;
    const itemRef = useRef<HTMLLIElement | null>(null);
    const itemMergedRef = useMemo(() => mergeRefs(ref, itemRef), [ref]);
    const generated = useId();
    const value = valueProp ?? generated;
    const contentId = useId();
    useEffect(() => {
      if (defaultOpen !== undefined && (!stacked || controlled)) {
        warnOnce("NavigationMenu.Item: `defaultOpen` only applies to an uncontrolled stacked menu, and is ignored here.");
      }
    }, [defaultOpen, stacked, controlled]);
    // An item that holds the current page starts expanded in the stacked form, unless it was told not to.
    const holds = holdsCurrent(children, currentPath, currentMatch);
    const [local, setLocal] = useState(defaultOpen ?? holds);
    const own = useRoom(itemRef, !stacked && !viewport, ownAlign ?? menu.panelAlignChoice, openValue === value, menu.orientation === "vertical", menu.panelSize === "full");

    const isValue = openValue === value;
    // In the stacked form an item is open when the menu says so, or (uncontrolled) when it was opened or started open and not since closed.
    let open = isValue;
    if (stacked && !controlled) open = isValue || (exclusive ? local && !interacted && openValue === "" : local);
    const toggle = useCallback(() => {
      if (open) {
        setLocal(false);
        if (isValue) setValue("");
        else if (exclusive) setValue("");
      } else {
        setLocal(true);
        setValue(value);
      }
    }, [open, isValue, exclusive, setValue, value]);

    const item = useMemo(
      () => ({ value, contentId, open, toggle, holdsCurrent: holds, panelAlign: own }),
      [value, contentId, open, toggle, holds, own],
    );
    // Without a shared panel area each panel hangs from its own item, which is then what the panel is positioned against.
    // A `full` panel under a bar spans the box the menu is in, so its item does not hold it.
    const spans = menu.panelSize === "full" && menu.orientation !== "vertical";
    const itemClass = cx(styles.item, !stacked && !viewport && !spans && styles.itemAnchor, className);
    return (
      <NavigationMenuItemContext.Provider value={item}>
        {stacked ? (
          // eslint-disable-next-line jsx-a11y/no-redundant-roles
          <li {...props} ref={itemMergedRef} role="listitem" data-nm-item="" className={cx(itemClass, styles.stackedItem)}>
            {children}
          </li>
        ) : (
          <Primitive.Item {...props} ref={itemMergedRef} value={value} role="listitem" data-nm-item="" className={itemClass}>
            {children}
          </Primitive.Item>
        )}
      </NavigationMenuItemContext.Provider>
    );
  },
);
NavigationMenuItem.displayName = "NavigationMenu.Item";

/**
 * The button that opens an item's panel. `aria-expanded` is stated here after the props, so the open state is always true to what
 * is drawn. With an `href` it is a split trigger: the text is a link and a caret button beside it opens the panel. `current` marks
 * the item that holds the page the reader is on, and follows the item's panel when it is left out.
 */
export const NavigationMenuTrigger = forwardRef<HTMLButtonElement, NavigationMenuTriggerProps>(
  (
    {
      icon,
      badge,
      href,
      current: ownCurrent,
      disabled = false,
      onIntent,
      delayDuration: ownDelay,
      "aria-label": ariaLabel,
      className,
      children,
      onClick,
      onPointerEnter,
      onPointerLeave,
      onPointerMove,
      onFocus,
      ...props
    },
    ref,
  ) => {
    const { stacked, value: openValue, setValue, currentVariant, rounded, labels, delayDuration, currentPath, currentMatch } =
      useNavigationMenuContext("NavigationMenu.Trigger");
    const item = useContext(NavigationMenuItemContext);
    if (item === null) throw new Error("NavigationMenu.Trigger must be used inside NavigationMenu.Item.");
    const { open } = item;
    // A split trigger's own link counts too: the trigger is current when its address is the page or a link in its panel is.
    const linkCurrent = ownCurrent ?? matchesCurrent(currentPath, href, currentMatch);
    const current = ownCurrent ?? (linkCurrent || item.holdsCurrent);
    const intent = useIntent(onIntent);
    const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const caretRef = useRef<HTMLButtonElement | null>(null);
    const caretMergedRef = useMemo(() => mergeRefs(ref, caretRef), [ref]);
    useEffect(
      () => () => {
        clearTimeout(hoverTimer.current);
        clearTimeout(closeTimer.current);
      },
      [],
    );
    const delay = ownDelay ?? delayDuration;
    const split = href !== undefined;
    const onBrandFill = current && currentVariant === "solid";
    if (process.env.NODE_ENV !== "production" && !hasName(children, ariaLabel, props["aria-labelledby"], badge)) {
      warnOnce("NavigationMenu.Trigger: a trigger with no text or badge has no accessible name; give it an `aria-label`.");
    }
    const classes = cx(
      styles.link,
      styles.trigger,
      rounded && styles.rounded,
      current && styles.current,
      current && currentVariantClass[currentVariant],
      className,
    );
    const body = (
      <>
        {icon && <Icon icon={icon} size="sm" />}
        {children}
        {renderBadge(badge, onBrandFill)}
      </>
    );
    const caret = <Icon icon={CaretDownIcon} size="xs" className={styles.caret} />;
    // A split trigger's caret is named by the menu's own label, unless the trigger is given a name, which then names the caret.
    const toggleName = ariaLabel ?? labels.togglePanel(textOf(children).trim() || "Menu");

    // The pointer handlers the trigger adds to the primitive's own: the intent callback, and (with its own `delayDuration`) the opening.
    const handlers = {
      onPointerEnter: (event: PointerEvent<HTMLButtonElement>) => {
        onPointerEnter?.(event);
        intent.enter(event);
      },
      onPointerMove: (event: PointerEvent<HTMLButtonElement>) => {
        onPointerMove?.(event);
        // The primitive opens a panel after the menu's delay; a trigger with its own takes the opening over, and says so by preventing
        // the default so the primitive's handler stands down. A panel already open elsewhere is still replaced at once, by the primitive.
        // A stacked trigger never opens on hover.
        if (stacked || ownDelay === undefined || event.pointerType !== "mouse" || disabled || openValue !== "") return;
        event.preventDefault();
        if (hoverTimer.current === undefined) {
          hoverTimer.current = setTimeout(() => {
            hoverTimer.current = undefined;
            setValue(item.value);
          }, ownDelay);
        }
      },
      onPointerLeave: (event: PointerEvent<HTMLButtonElement>) => {
        onPointerLeave?.(event);
        intent.leave();
        clearTimeout(hoverTimer.current);
        hoverTimer.current = undefined;
      },
      onFocus: (event: FocusEvent<HTMLButtonElement>) => {
        onFocus?.(event);
        intent.focus(event);
      },
    };

    if (split) {
      // The link opens the panel when the pointer rests on it, and closes it when the pointer has gone to neither the caret nor the panel.
      const linkEnter = (event: PointerEvent<HTMLAnchorElement>) => {
        if (event.pointerType !== "mouse" || disabled) return;
        clearTimeout(closeTimer.current);
        if (open || stacked) return;
        clearTimeout(hoverTimer.current);
        hoverTimer.current = setTimeout(() => setValue(item.value), openValue === "" ? delay : 0);
      };
      const linkLeave = () => {
        clearTimeout(hoverTimer.current);
        if (stacked || !open) return;
        closeTimer.current = setTimeout(() => {
          const panel = document.getElementById(caretRef.current?.getAttribute("aria-controls") ?? "");
          if (!caretRef.current?.matches(":hover") && !panel?.matches(":hover")) setValue("");
        }, 200);
      };
      const link = (
        <SelectableAnchor
          href={href}
          data-nm-stop=""
          current={linkCurrent}
          disabled={disabled}
          onIntent={onIntent}
          onPointerEnter={linkEnter}
          onPointerLeave={linkLeave}
          className={cx(styles.link, styles.splitLink, rounded && styles.rounded, current && styles.current, current && currentVariantClass[currentVariant])}
        >
          {body}
        </SelectableAnchor>
      );
      const caretButton = stacked ? (
        <button
          {...props}
          {...handlers}
          ref={caretMergedRef}
          type="button"
          disabled={disabled}
          aria-expanded={open}
          aria-controls={item.contentId}
          aria-label={toggleName}
          data-nm-stop=""
          className={cx(styles.link, styles.trigger, styles.splitCaret, rounded && styles.rounded)}
          onClick={(event: MouseEvent<HTMLButtonElement>) => {
            onClick?.(event);
            item.toggle();
          }}
        >
          {caret}
        </button>
      ) : (
        <Primitive.Trigger
          {...props}
          {...handlers}
          ref={caretMergedRef}
          disabled={disabled}
          aria-expanded={open}
          aria-label={toggleName}
          data-nm-stop=""
          onClick={onClick}
          className={cx(styles.link, styles.trigger, styles.splitCaret, rounded && styles.rounded)}
        >
          {caret}
        </Primitive.Trigger>
      );
      return (
        <span
          className={cx(styles.split, rounded && styles.rounded, current && styles.splitCurrent, current && splitVariantClass[currentVariant])}
          data-open={open || undefined}
        >
          {link}
          {caretButton}
        </span>
      );
    }

    if (stacked) {
      return (
        <button
          {...props}
          {...handlers}
          ref={ref}
          type="button"
          disabled={disabled}
          aria-expanded={open}
          aria-controls={item.contentId}
          aria-label={ariaLabel}
          data-nm-stop=""
          className={classes}
          onClick={(event: MouseEvent<HTMLButtonElement>) => {
            onClick?.(event);
            item.toggle();
          }}
        >
          {body}
          {caret}
        </button>
      );
    }

    return (
      <Primitive.Trigger {...props} {...handlers} ref={ref} disabled={disabled} aria-expanded={open} aria-label={ariaLabel} data-nm-stop="" onClick={onClick} className={classes}>
        {body}
        {caret}
      </Primitive.Trigger>
    );
  },
);
NavigationMenuTrigger.displayName = "NavigationMenu.Trigger";

const isFooter = (child: ReactNode) => isElementOf(child, NavigationMenuFooter);

/**
 * An item's panel: drawn in the menu's shared panel area (or under its own item) while open, inline beneath its trigger when
 * stacked. A `NavigationMenu.Footer` among its direct children is drawn under the rest.
 */
export const NavigationMenuContent = forwardRef<HTMLDivElement, NavigationMenuContentProps>(
  ({ className, children, layout = "stack", forceMount, onEscapeKeyDown, onPointerDownOutside, onFocusOutside, onInteractOutside, ...props }, ref) => {
    const { stacked, viewport, panelSize } = useNavigationMenuContext("NavigationMenu.Content");
    const item = useContext(NavigationMenuItemContext);
    if (item === null) throw new Error("NavigationMenu.Content must be used inside NavigationMenu.Item.");
    useEffect(() => {
      if (stacked && (forceMount || onEscapeKeyDown || onPointerDownOutside || onFocusOutside || onInteractOutside)) {
        warnOnce("NavigationMenu.Content: `forceMount` and the dismissal callbacks belong to the floating panel, and are ignored in the stacked form.");
      }
    }, [stacked, forceMount, onEscapeKeyDown, onPointerDownOutside, onFocusOutside, onInteractOutside]);
    const kids = Children.toArray(children);
    const inner = (
      <NavigationMenuContentContext.Provider value>
        <div className={styles.contentBody} data-layout={stacked ? undefined : layout}>
          {kids.filter((child) => !isFooter(child))}
        </div>
        {kids.filter(isFooter)}
      </NavigationMenuContentContext.Provider>
    );

    if (stacked) {
      return (
        <Collapse {...props} ref={ref} open={item.open} id={item.contentId} className={cx(styles.stackedContent, className)}>
          {inner}
        </Collapse>
      );
    }

    return (
      <Primitive.Content
        {...props}
        ref={ref}
        forceMount={forceMount}
        onEscapeKeyDown={onEscapeKeyDown}
        onPointerDownOutside={onPointerDownOutside}
        onFocusOutside={onFocusOutside}
        onInteractOutside={onInteractOutside}
        data-align={item.panelAlign}
        className={cx(styles.content, !viewport && styles.contentOwn, panelSizeClass[panelSize], className)}
      >
        {inner}
      </Primitive.Content>
    );
  },
);
NavigationMenuContent.displayName = "NavigationMenu.Content";

/**
 * A link. As a top-level item it is drawn like a trigger; in a panel it is a row with an icon, a description and a badge (with
 * `asChild`, all drawn inside the router's link, around its own content). Choosing
 * it closes the panel (and, in a `Navbar`'s phone menu, the menu), unless `onSelect` calls `event.preventDefault()`. With
 * `currentPath` on the menu it is the current page when its `href` is that path.
 */
export const NavigationMenuLink = forwardRef<HTMLAnchorElement, NavigationMenuLinkProps>(
  (
    { current: ownCurrent, disabled = false, asChild = false, icon, description, descriptionLines, badge, external, href, target, rel, onIntent, className, children, ...props },
    ref,
  ) => {
    const { currentVariant, rounded, labels, currentPath, currentMatch } = useNavigationMenuContext("NavigationMenu.Link");
    const inPanel = useContext(NavigationMenuContentContext);
    // With `asChild` the address is the slotted element's own, so an external one is worked out from that.
    const slottedHref = asChild ? slottedHrefOf(children) : undefined;
    const isExternal = external ?? EXTERNAL_HREF_PATTERN.test((asChild ? slottedHref : href) ?? "");
    const current = ownCurrent ?? matchesCurrent(currentPath, slottedHref ?? href, currentMatch);
    const onBrandFill = !inPanel && current && currentVariant === "solid";

    if (process.env.NODE_ENV !== "production" && !asChild && !hasName(children, props["aria-label"], props["aria-labelledby"], badge, description)) {
      warnOnce("NavigationMenu.Link: a link with no text, badge or description has no accessible name; give it an `aria-label`.");
    }

    const classes = cx(
      inPanel ? styles.panelLink : cx(styles.link, rounded && styles.rounded, current && styles.current, current && currentVariantClass[currentVariant]),
      disabled && styles.disabled,
      className,
    );

    const decorate = (text: ReactNode) => (
      <>
        {icon && <Icon icon={icon} size={inPanel ? "md" : "sm"} className={styles.linkIcon} />}
        <span className={styles.linkBody}>
          <span className={styles.linkText}>
            {text}
            {isExternal && (
              <>
                <Icon icon={ArrowSquareOutIcon} size="xs" className={styles.external} />
                <VisuallyHidden> {labels.externalLink}</VisuallyHidden>
              </>
            )}
          </span>
          {description !== undefined && description !== null && (
            <span
              className={styles.description}
              data-clamped={descriptionLines === undefined ? undefined : ""}
              style={descriptionLines === undefined ? undefined : ({ "--nm-lines": descriptionLines } as CSSProperties)}
            >
              {description}
            </span>
          )}
        </span>
        {renderBadge(badge, onBrandFill)}
      </>
    );

    return (
      <SelectableAnchor
        {...props}
        {...(inPanel ? {} : { "data-nm-stop": "" })}
        // With `asChild` the slotted element keeps its own `href`, and its own `target` and `rel` win over these (Radix `Slot`).
        {...(asChild ? {} : { href })}
        target={target ?? (isExternal ? "_blank" : undefined)}
        rel={rel ?? (isExternal ? "noopener noreferrer" : undefined)}
        ref={ref}
        asChild={asChild}
        current={current}
        disabled={disabled}
        onIntent={onIntent}
        className={classes}
      >
        {asChild ? (
          // `Slottable`'s render form clones the slotted element (a router's link) with what it returns as its content: the icon, the
          // text and description wrappers, the badge and an external link's icon and cue are drawn around the element's own content,
          // inside it, and the element is still the one rendered (ADR-0218). `SelectableAnchor`'s own slot finds it as its direct child.
          <Slottable child={children}>{decorate}</Slottable>
        ) : (
          decorate(children)
        )}
      </SelectableAnchor>
    );
  },
);
NavigationMenuLink.displayName = "NavigationMenu.Link";

/** A labelled run of links inside a panel, in one to three columns. The label names the list of links beneath it. */
export const NavigationMenuGroup = forwardRef<HTMLDivElement, NavigationMenuGroupProps>(({ label, href, columns = 1, className, children, ...props }, ref) => {
  const labelId = useId();
  const { currentPath, currentMatch } = useNavigationMenuContext("NavigationMenu.Group");
  const hasLabel = label !== undefined && label !== null && label !== false;
  return (
    <div {...props} ref={ref} className={cx(styles.group, className)}>
      {hasLabel && (
        <p id={labelId} className={styles.groupLabel}>
          {href === undefined ? (
            label
          ) : (
            <SelectableAnchor href={href} current={matchesCurrent(currentPath, href, currentMatch)} className={styles.groupLabelLink}>
              {label}
              <Icon icon={ArrowRightIcon} size="xs" className={styles.groupLabelArrow} />
            </SelectableAnchor>
          )}
        </p>
      )}
      {/* eslint-disable-next-line jsx-a11y/no-redundant-roles */}
      <ul role="list" aria-labelledby={hasLabel ? labelId : undefined} className={styles.groupList} data-columns={columns}>
        {Children.toArray(children).map((child) => (
          // eslint-disable-next-line jsx-a11y/no-redundant-roles
          <li key={isValidElement(child) && child.key !== null ? child.key : String(child)} role="listitem" className={styles.groupItem}>
            {child}
          </li>
        ))}
      </ul>
    </div>
  );
});
NavigationMenuGroup.displayName = "NavigationMenu.Group";

/** A featured block in a panel: media, a heading and text, optionally one link as a whole. */
export const NavigationMenuFeature = forwardRef<HTMLDivElement, NavigationMenuFeatureProps>(
  ({ media, title, children, href, onSelect, className, ...props }, ref) => {
    const { currentPath, currentMatch } = useNavigationMenuContext("NavigationMenu.Feature");
    const inner = (
      <>
        {media !== undefined && media !== null && <span className={styles.featureMedia}>{media}</span>}
        <span className={styles.featureTitle}>{title}</span>
        {children !== undefined && children !== null && <span className={styles.featureText}>{children}</span>}
      </>
    );
    return (
      <div {...props} ref={ref} className={cx(styles.feature, className)}>
        {href === undefined ? (
          <div className={styles.featureBody}>{inner}</div>
        ) : (
          <SelectableAnchor
            href={href}
            onSelect={onSelect}
            current={matchesCurrent(currentPath, href, currentMatch)}
            className={cx(styles.featureBody, styles.featureLink)}
          >
            {inner}
          </SelectableAnchor>
        )}
      </div>
    );
  },
);
NavigationMenuFeature.displayName = "NavigationMenu.Feature";

/** The strip under a panel's content: a link to the whole section, a line of help. */
export const NavigationMenuFooter = forwardRef<HTMLDivElement, NavigationMenuFooterProps>(({ className, ...props }, ref) => (
  <div {...props} ref={ref} className={cx(styles.footer, className)} />
));
NavigationMenuFooter.displayName = "NavigationMenu.Footer";

type NavigationMenuComponent = typeof NavigationMenuRoot & {
  List: typeof NavigationMenuList;
  Item: typeof NavigationMenuItem;
  Trigger: typeof NavigationMenuTrigger;
  Content: typeof NavigationMenuContent;
  Link: typeof NavigationMenuLink;
  Group: typeof NavigationMenuGroup;
  Feature: typeof NavigationMenuFeature;
  Footer: typeof NavigationMenuFooter;
};

export const NavigationMenu: NavigationMenuComponent = Object.assign(NavigationMenuRoot, {
  List: NavigationMenuList,
  Item: NavigationMenuItem,
  Trigger: NavigationMenuTrigger,
  Content: NavigationMenuContent,
  Link: NavigationMenuLink,
  Group: NavigationMenuGroup,
  Feature: NavigationMenuFeature,
  Footer: NavigationMenuFooter,
});
