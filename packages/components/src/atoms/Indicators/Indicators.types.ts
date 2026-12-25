import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from "react";

export type IndicatorsSize = "xs" | "sm" | "md" | "lg" | "xl";
export type IndicatorsOrientation = "horizontal" | "vertical";
/** How the dots are drawn: filled dots, outlined ones, or bars that share the width. */
export type IndicatorsVariant = "dots" | "outlined" | "bars";

export interface IndicatorsProps
  extends Omit<ComponentPropsWithoutRef<"div">, "onChange" | "dir"> {
  /** Total number of slides/steps. */
  count: number;
  /**
   * Dot diameter. The active dot's pill elongates along the layout axis
   * (see `orientation`) to 3x the diameter at every size, 8 to 24 px at `md`.
   * In `variant="bars"` every step has that length.
   * @default 'md'
   */
  size?: IndicatorsSize;
  /**
   * Layout axis. `horizontal` renders a row with Left/Right arrow-key
   * navigation (the default); `vertical` renders a column with Up/Down
   * arrow-key navigation instead. `Home`/`End` jump to the first/last dot
   * regardless of orientation.
   * @default 'horizontal'
   */
  orientation?: IndicatorsOrientation;
  /**
   * Visual style. `dots` (the default) is a solid-filled circle per step;
   * `outlined` renders inactive steps as a hollow ring instead of a solid
   * fill, with the active step staying solid for contrast; `bars` renders
   * every step at the same length (no active-step elongation — see
   * `size`), with the active step at full thickness and every inactive
   * step at half that, on top of the fill-color difference — matching the
   * segmented-progress look of Stories-style UIs.
   * @default 'dots'
   */
  variant?: IndicatorsVariant;
  /**
   * Text direction: `rtl` runs a horizontal row from the right, with
   * ArrowLeft as the next dot. Left out, it follows the nearest
   * `DirectionProvider`, else the layout inherits the page's direction and the
   * keys stay left to right: the keys do not read the page. It is set on the
   * box around the dots and the label.
   * @default 'ltr'
   */
  dir?: "ltr" | "rtl";
  /** The controlled active index. */
  activeIndex: number;
  /** Called when a dot is activated — by click, or Arrow/Home/End keys. */
  onIndexChange: (index: number) => void;
  /**
   * Accessible label per dot.
   * @default (index) => `Go to slide ${index + 1}`
   */
  getLabel?: (index: number) => string;
  /**
   * Shows a text progress label (e.g. "3/5") next to the dots, reflecting
   * `activeIndex`/`count`. Defaults to hidden — the dots alone are the
   * primary UI; this is an optional, purely visual supplement.
   * @default false
   */
  showLabel?: boolean;
  /**
   * Customizes the progress label's content shown when `showLabel` is set
   * — receives the current `activeIndex` and `count`, returns the content
   * to render. Defaults to `` `${activeIndex + 1}/${count}` `` (e.g.
   * `"3/5"`). Has no effect unless `showLabel` is also set — development
   * mode warns once if it's provided without it.
   */
  formatLabel?: (activeIndex: number, count: number) => ReactNode;
  /**
   * Accessible name for the whole group of dots.
   * @default 'Slide navigation'
   */
  "aria-label"?: string;
  /**
   * The id of an element that names the group, such as a visible heading. It
   * takes precedence over `aria-label`.
   */
  "aria-labelledby"?: string;
  /**
   * Standard DOM id. Rarely needed directly, but required when another
   * element's `aria-labelledby`/`aria-describedby` needs to point at this
   * component, or a test/router needs a stable anchor.
   */
  id?: string;
  /**
   * Additional CSS classes for customization. Merged with the component's
   * own internal classes rather than replacing them. Like `style` and `ref`,
   * it goes on the group of dots, not the box that also holds the
   * `showLabel` text.
   */
  className?: string;
  /**
   * Inline styles, merged onto the component's own internal styles.
   */
  style?: CSSProperties;
  /**
   * Test identifier for automated testing (e.g. Testing Library's
   * `getByTestId`, Playwright/Cypress selectors). Rendered as the DOM
   * `data-testid` attribute; has no visual or behavioral effect.
   */
  "data-testid"?: string;
}
