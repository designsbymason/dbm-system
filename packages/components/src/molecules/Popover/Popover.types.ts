import type * as PopoverPrimitive from "@radix-ui/react-popover";
import type { Responsive } from "@dbm-system/utils";
import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from "react";

type PopoverPrimitiveContentProps = ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>;

/** The side of the trigger the panel opens on. */
export type PopoverSide = "top" | "right" | "bottom" | "left";
export type PopoverAlign = "start" | "center" | "end";

/**
 * The text `Popover` supplies itself, translatable through the `labels` prop on `Popover.Content`. Nothing here needs
 * a number, so there is no `formatNumber`.
 */
export interface PopoverLabels {
  /** The accessible name of the built-in close button (`showCloseButton`). @default 'Close' */
  close: string;
}

export interface PopoverProps {
  /** `Popover.Trigger` and `Popover.Content`. */
  children?: ReactNode;
  /** The controlled open state. Omit (along with `defaultOpen`) to manage open state uncontrolled internally. */
  open?: boolean;
  /**
   * The initial open state for uncontrolled usage — ignored once `open` is
   * provided.
   * @default false
   */
  defaultOpen?: boolean;
  /**
   * Called with the new open state whenever it changes — a trigger click,
   * an outside click/Escape dismissing it, or a controlled `open` update
   * confirming the value took effect.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * When `true`, focus is trapped inside the content while open, and the
   * rest of the page becomes `aria-hidden` with `pointer-events: none` —
   * background elements can't be focused, clicked, or otherwise interacted
   * with while it's open. This does **not** block dismissal: clicking
   * outside, Escape, and an explicit `Popover.Close` all still close it
   * either way — `Popover` has no `Overlay`/scrim sub-part the way `Dialog`
   * does, so there's nothing to swallow that click. Reach for this when the
   * popover's own content should be the only thing the user can interact
   * with while it's open (e.g. a multi-field form, where a mistimed `Tab`
   * or click shouldn't land on the page behind it); leave it `false` (the
   * default) for a lighter-weight popover that coexists with the rest of
   * the page, like a menu or an info card.
   * @default false
   */
  modal?: boolean;
}

export interface PopoverTriggerProps
  extends Omit<ComponentPropsWithoutRef<"button">, "children"> {
  /**
   * Renders as a single provided child element (via Radix `Slot`
   * composition) instead of the built-in, unstyled native `<button>` —
   * matching this system's `asChild` convention elsewhere (`Button`,
   * `Tooltip`'s own `children`, `Select`'s own `trigger`/`asChild` pair).
   * Reach for this to use one of this system's own interactive components
   * (`Button`, `IconButton`) as the visible trigger, since the built-in
   * fallback brings no chrome of its own.
   * @default false
   */
  asChild?: boolean;
  /** The trigger's own content — a single element when `asChild` is set. */
  children?: ReactNode;
  /**
   * Standard DOM id. Rarely needed directly, but required when another
   * element's `aria-labelledby`/`aria-describedby` needs to point at this
   * trigger, or when a test or router needs a stable anchor.
   */
  id?: string;
  /** Additional CSS classes for customization. */
  className?: string;
  /** Inline styles, merged onto the component's own internal styles. */
  style?: CSSProperties;
  /**
   * Test identifier for automated testing (e.g. Testing Library's
   * `getByTestId`, Playwright/Cypress selectors). Rendered as the DOM
   * `data-testid` attribute; has no visual or behavioral effect.
   */
  "data-testid"?: string;
}

export interface PopoverContentProps
  extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  /** The popover's own content. */
  children?: ReactNode;
  /**
   * Which side of the trigger the content renders on. Radix repositions it
   * automatically to stay within the viewport if the requested side would
   * overflow — but only within the same axis (`left`↔`right`,
   * `top`↔`bottom`), never across them, so a `side="right"` popover with no
   * horizontal room left/right of the trigger shrinks to fit rather than
   * flipping to `top`/`bottom` on its own. Pass a mobile-first responsive
   * map instead of a single value (e.g. `{ base: "bottom", lg: "right" }`)
   * to switch axes deliberately at a chosen breakpoint.
   * @default 'bottom'
   */
  side?: Responsive<PopoverSide>;
  /**
   * Alignment along the chosen `side` — e.g. `side="bottom"` with
   * `align="start"` left-aligns the content under the trigger instead of
   * centering it, matching `Tooltip`'s/`Select`'s identical prop.
   * @default 'center'
   */
  align?: PopoverAlign;
  /**
   * Pixel gap between the trigger and the content along `side`.
   * @default 8
   */
  sideOffset?: number;
  /**
   * Pixel offset along `align`'s own axis — e.g. nudging an `align="start"`
   * content further past the trigger's own starting edge.
   * @default 0
   */
  alignOffset?: number;
  /**
   * Whether the content repositions itself (flips side, or shifts along
   * its alignment axis) to stay within the viewport instead of overflowing
   * it. Disable only when a fixed position relative to the trigger matters
   * more than staying fully visible.
   * @default true
   */
  avoidCollisions?: boolean;
  /**
   * Minimum distance, in pixels, kept between the content and the edge of
   * the viewport while repositioning to avoid a collision.
   * @default 8
   */
  collisionPadding?: number | Partial<Record<PopoverSide, number>>;
  /**
   * Element(s) to use as the collision boundary instead of the viewport —
   * e.g. a scrollable container the popover should stay within, rather than
   * the whole page. Leave unset for the common case (the viewport itself).
   * @default []
   */
  collisionBoundary?: PopoverPrimitiveContentProps["collisionBoundary"];
  /**
   * Hides the content entirely when its trigger is fully scrolled out of
   * view (clipped by an ancestor) instead of leaving it floating in a
   * now-meaningless position — relevant for a trigger living inside a
   * scrollable list/table/panel rather than the page's own normal scroll.
   * @default false
   */
  hideWhenDetached?: PopoverPrimitiveContentProps["hideWhenDetached"];
  /**
   * Hides the small pointer arrow connecting the content to its trigger.
   * @default false
   */
  hideArrow?: boolean;
  /**
   * Shows a `CloseButton` in the content's own top-end corner — an
   * explicit dismiss affordance in addition to the default outside-click/
   * Escape dismissal. Off by default, matching this system's own
   * "opt-in, not automatic" rule for `CloseButton` (see
   * `guidelines/adr/0008`) — turn it on for a popover whose content is
   * substantial enough (a form, a longer read) that a visible close
   * affordance helps, not for a small, quick info bubble.
   * @default false
   */
  showCloseButton?: boolean;
  /**
   * The text the component supplies itself, each part replaceable — see {@link PopoverLabels}. A part left
   * `undefined` keeps its English default.
   */
  labels?: Partial<PopoverLabels>;
  /**
   * Renders the content into a different DOM node than `document.body`
   * (Radix's own default) — for a specific stacking-context or shadow-DOM
   * requirement. Leave unset for the common case.
   */
  container?: HTMLElement | null;
  /**
   * Called when focus moves into the content on open. Call
   * `event.preventDefault()` inside to keep focus wherever it already is
   * (e.g. the trigger) instead of the default auto-focus onto the
   * content's first focusable element.
   */
  onOpenAutoFocus?: PopoverPrimitiveContentProps["onOpenAutoFocus"];
  /**
   * Called when focus would return to the trigger on close. Call
   * `event.preventDefault()` inside to send focus elsewhere instead of the
   * default return-to-trigger behavior.
   */
  onCloseAutoFocus?: PopoverPrimitiveContentProps["onCloseAutoFocus"];
  /**
   * Called when Escape is pressed while open. Call `event.preventDefault()`
   * inside to keep the popover open instead of the default dismissal (e.g.
   * while a nested confirmation inside it is showing).
   */
  onEscapeKeyDown?: PopoverPrimitiveContentProps["onEscapeKeyDown"];
  /**
   * Called on a pointer-down outside the content. Call
   * `event.preventDefault()` inside to keep the popover open instead of the
   * default dismissal (e.g. to ignore a click on a specific portaled
   * element, like a toast, that isn't really "outside" for this purpose).
   */
  onPointerDownOutside?: PopoverPrimitiveContentProps["onPointerDownOutside"];
  /**
   * Called when focus moves outside the content. Call
   * `event.preventDefault()` inside to keep the popover open instead of the
   * default dismissal.
   */
  onFocusOutside?: PopoverPrimitiveContentProps["onFocusOutside"];
  /**
   * Called on any interaction outside the content — a pointer-down or a
   * focus move. Call `event.preventDefault()` inside to keep the popover
   * open instead of the default dismissal. Fires alongside
   * `onPointerDownOutside`/`onFocusOutside`, not instead of them.
   */
  onInteractOutside?: PopoverPrimitiveContentProps["onInteractOutside"];
  /**
   * Accessible name for this `role="dialog"` element — required unless
   * `aria-labelledby` points at an already-visible heading inside the
   * content. Content with neither is invisible to screen reader users.
   */
  "aria-label"?: string;
  /**
   * Points to the `id` of an existing, already-visible element (e.g. a
   * heading inside the content) to use as the accessible name instead of
   * `aria-label` — use whichever one already exists rather than adding a
   * redundant second label.
   */
  "aria-labelledby"?: string;
  /**
   * Standard DOM id, applied to the content element. Also what the
   * trigger's own `aria-controls` points at while open.
   */
  id?: string;
  /** Additional CSS classes for customization. */
  className?: string;
  /** Inline styles, merged onto the component's own internal styles. */
  style?: CSSProperties;
  /**
   * Test identifier for automated testing (e.g. Testing Library's
   * `getByTestId`, Playwright/Cypress selectors). Rendered as the DOM
   * `data-testid` attribute; has no visual or behavioral effect.
   */
  "data-testid"?: string;
}

export interface PopoverCloseProps
  extends Omit<ComponentPropsWithoutRef<"button">, "children"> {
  /**
   * Renders as a single provided child element (via Radix `Slot`
   * composition) instead of the built-in, unstyled native `<button>` —
   * for a custom dismiss control (e.g. a `Button` reading "Done") that
   * should still close the popover on click.
   * @default false
   */
  asChild?: boolean;
  /** The close control's own content — a single element when `asChild` is set. */
  children?: ReactNode;
  /**
   * Standard DOM id. Rarely needed directly, but required when another
   * element's `aria-labelledby`/`aria-describedby` needs to point at this
   * close control, or when a test or router needs a stable anchor.
   */
  id?: string;
  /** Additional CSS classes for customization. */
  className?: string;
  /** Inline styles, merged onto the component's own internal styles. */
  style?: CSSProperties;
  /**
   * Test identifier for automated testing (e.g. Testing Library's
   * `getByTestId`, Playwright/Cypress selectors). Rendered as the DOM
   * `data-testid` attribute; has no visual or behavioral effect.
   */
  "data-testid"?: string;
}
