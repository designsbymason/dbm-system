import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from "react";

/** A brand palette that ships with the tokens. */
export type Brand = "purple" | "emerald";

/** A shipped brand, or the name of a brand of your own. */
export type BrandName = Brand | (string & Record<never, never>);

/** A color mode. `'system'` follows the OS preference via `prefers-color-scheme`. */
export type ColorMode = "light" | "dark" | "system";

export interface ThemeProviderProps extends ComponentPropsWithoutRef<"div"> {
  /**
   * Which brand palette to apply: `purple`, `emerald`, or the name of a
   * brand of your own, whose themes are named `<brand>-light` and
   * `<brand>-dark`. Import the stylesheet of each theme the app uses; a name
   * with no stylesheet leaves the page without its colors.
   * @default 'purple'
   */
  brand?: BrandName;
  /**
   * Which color mode to apply. `'system'` follows `prefers-color-scheme` and
   * updates live if the OS preference changes while mounted.
   * @default 'system'
   */
  mode?: ColorMode;
  /** The subtree to render inside the theme wrapper. */
  children: ReactNode;
  /**
   * Standard DOM id, applied to the wrapper element. Needed when another
   * element's aria-labelledby/aria-describedby must point at this
   * component, or a test/router needs a stable anchor. The wrapper itself
   * renders `display: contents` (see the component's own JSDoc), so this
   * never participates in layout.
   */
  id?: string;
  /** Additional CSS classes for customization, applied to the wrapper element. */
  className?: string;
  /** Inline styles, merged onto the wrapper element's own internal styles. */
  style?: CSSProperties;
  /**
   * Test identifier for automated testing (e.g. Testing Library's
   * getByTestId, Playwright/Cypress selectors), applied to the wrapper
   * element. Has no visual or behavioral effect.
   */
  "data-testid"?: string;
}
