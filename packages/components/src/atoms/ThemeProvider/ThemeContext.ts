import { createContext } from "react";
import type { BrandName, ColorMode } from "./ThemeProvider.types";

/** The value `useTheme` reads from the nearest ancestor `ThemeProvider`. */
export interface ThemeContextValue {
  /** The active brand palette: a shipped one, or the name of your own. */
  brand: BrandName;
  /** The `mode` prop as passed to the nearest `ThemeProvider` — may be `'system'`. */
  mode: ColorMode;
  /** The concrete `light`/`dark` value `mode` currently resolves to. */
  resolvedMode: "light" | "dark";
}

export const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

/** How many `ThemeProvider`s are above this point, so the innermost one can be told from the rest. */
export const ThemeDepthContext = createContext(0);
