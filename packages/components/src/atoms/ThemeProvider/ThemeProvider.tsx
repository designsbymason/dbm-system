import { cx } from "@dbm-system/utils";
import { forwardRef, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { mountTheme, shownTheme } from "./mountedThemes";
import type { MountedTheme } from "./mountedThemes";
import { ThemeContext, ThemeDepthContext } from "./ThemeContext";
import styles from "./ThemeProvider.module.css";
import type { ThemeProviderProps } from "./ThemeProvider.types";

/**
 * `useLayoutEffect` on the client, `useEffect` on the server — avoids React's
 * "useLayoutEffect does nothing on the server" warning while still resolving
 * synchronously after commit but before paint on the client, which is what
 * keeps the flash-of-unthemed-content window as small as possible.
 */
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/** Used only if `--dbm-motion-duration-base` can't be read (token CSS not loaded yet). */
const FALLBACK_THEME_TRANSITION_MS = 200;

function getThemeTransitionDurationMs(): number {
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue("--dbm-motion-duration-base")
    .trim();
  const parsed = Number.parseFloat(raw);
  return Number.isNaN(parsed) ? FALLBACK_THEME_TRANSITION_MS : parsed;
}

/**
 * Applies a DBM System brand + color mode by setting `data-theme` on
 * the document element (e.g. `data-theme="purple-light"`), matching the
 * `:root[data-theme="..."]`-scoped CSS custom properties emitted by
 * `@dbm-system/tokens`.
 *
 * Theming is applied document-wide — not scoped to this component's own DOM
 * subtree — so that portaled content (dialogs, tooltips, toasts mounted on
 * `document.body`) inherits the theme correctly. The component still renders
 * a `display: contents` wrapper around `children` so it has a DOM node to
 * forward its ref to, per this system's component conventions. Nesting is
 * supported: the page shows the theme of the innermost mounted `ThemeProvider`,
 * and when that one unmounts, the current theme of the next one out. When the
 * last one unmounts, `data-theme` goes back to what it was before the first.
 *
 * `mode="system"` always renders `light` on the very first render (matching
 * what a server render produces) and corrects to the real OS preference in a
 * layout effect immediately after mount, before the browser paints. This
 * keeps the server's and the client's first render in agreement — no React
 * hydration mismatch — at the cost of resolving the real preference just
 * after mount rather than before it. On a true SSR app this means the very
 * first server-rendered paint can briefly show the `light` theme before
 * hydration corrects it; setting `data-theme` from a small script in the
 * page's head avoids that (the Theming guide has it).
 *
 * Descendants can read the resolved brand/mode reactively via `useTheme()`
 * instead of reaching into the DOM directly.
 *
 * Any brand/mode change *after* the initial mount briefly transitions every
 * themed surface's `background-color`/`border-color`/`color`/`box-shadow`
 * (duration from `--dbm-motion-duration-base`, skipped under
 * `prefers-reduced-motion: reduce`) instead of hard-cutting to the new
 * colors. A theme set before the page has been painted, `mode="system"`
 * correcting itself to dark included, is applied at once and never fades.
 *
 * @example
 * ```tsx
 * <ThemeProvider brand="emerald" mode="dark">
 *   <App />
 * </ThemeProvider>
 * ```
 */
export const ThemeProvider = forwardRef<HTMLDivElement, ThemeProviderProps>(
  ({ brand = "purple", mode = "system", className, children, ...props }, ref) => {
    const [systemMode, setSystemMode] = useState<"light" | "dark">("light");
    const hasPaintedRef = useRef(false);
    const mountedRef = useRef<MountedTheme | undefined>(undefined);
    const depth = useContext(ThemeDepthContext);

    useIsomorphicLayoutEffect(() => {
      if (mode !== "system") return undefined;

      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      const handleChange = (event: MediaQueryListEvent) => {
        setSystemMode(event.matches ? "dark" : "light");
      };

      setSystemMode(mediaQuery.matches ? "dark" : "light");
      mediaQuery.addEventListener("change", handleChange);
      return () => mediaQuery.removeEventListener("change", handleChange);
    }, [mode]);

    const resolvedMode = mode === "system" ? systemMode : mode;
    const theme = `${brand}-${resolvedMode}`;

    useIsomorphicLayoutEffect(() => {
      const entry = { depth, theme };
      mountedRef.current = entry;
      return mountTheme(entry);
    }, [depth, theme]);

    // A theme change fades only once a first theme has been on screen. Counting effect runs instead would fade the `system` correction,
    // which is the second run and still comes before the first paint (as does StrictMode's repeated run in development).
    useIsomorphicLayoutEffect(() => {
      const frameId = window.requestAnimationFrame(() => {
        hasPaintedRef.current = true;
      });
      return () => window.cancelAnimationFrame(frameId);
    }, []);

    useIsomorphicLayoutEffect(() => {
      if (!hasPaintedRef.current) return undefined;
      // An inner provider is the one on show, so nothing on the page changed.
      if (shownTheme() !== mountedRef.current) return undefined;

      const root = document.documentElement;
      // Non-null: `.themeTransition` is a literal class this component's own
      // CSS module always defines — `noUncheckedIndexedAccess` can't know
      // that a specific key of the generic CSS-module index type is present.
      const transitionClass = styles.themeTransition!;
      root.classList.add(transitionClass);
      const timeoutId = window.setTimeout(() => {
        root.classList.remove(transitionClass);
      }, getThemeTransitionDurationMs());

      return () => {
        window.clearTimeout(timeoutId);
        root.classList.remove(transitionClass);
      };
    }, [theme]);

    const contextValue = useMemo(() => ({ brand, mode, resolvedMode }), [brand, mode, resolvedMode]);

    return (
      <ThemeContext.Provider value={contextValue}>
        {/* `{...props}` spreads first so a stray consumer-supplied `data-theme`
            can never silently win over the computed value that actually
            drives this component's own theming contract. */}
        <div {...props} ref={ref} className={cx(styles.root, className)} data-theme={theme}>
          <ThemeDepthContext.Provider value={depth + 1}>{children}</ThemeDepthContext.Provider>
        </div>
      </ThemeContext.Provider>
    );
  },
);

ThemeProvider.displayName = "ThemeProvider";
