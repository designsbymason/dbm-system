import { render, screen, waitFor } from "@testing-library/react";
import { axe } from "jest-axe";
import { createRef, StrictMode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ThemeProvider } from "./ThemeProvider";
import { useTheme } from "./useTheme";

afterEach(() => {
  delete document.documentElement.dataset.theme;
  document.documentElement.className = "";
});

describe("ThemeProvider", () => {
  it("renders children", () => {
    render(
      <ThemeProvider brand="purple" mode="light">
        <button type="button">Click</button>
      </ThemeProvider>,
    );
    expect(screen.getByRole("button", { name: "Click" })).toBeInTheDocument();
  });

  it("sets data-theme on the document element from brand + mode", () => {
    render(
      <ThemeProvider brand="emerald" mode="dark">
        <div />
      </ThemeProvider>,
    );
    expect(document.documentElement.dataset.theme).toBe("emerald-dark");
  });

  it('defaults to brand="purple"', () => {
    render(
      <ThemeProvider mode="light">
        <div />
      </ThemeProvider>,
    );
    expect(document.documentElement.dataset.theme).toBe("purple-light");
  });

  it("forwards ref to the wrapper element", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <ThemeProvider ref={ref} brand="purple" mode="light">
        <div />
      </ThemeProvider>,
    );
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it("restores the previous document-level theme when unmounted (nesting)", () => {
    document.documentElement.dataset.theme = "emerald-light";

    const { unmount } = render(
      <ThemeProvider brand="purple" mode="dark">
        <div />
      </ThemeProvider>,
    );
    expect(document.documentElement.dataset.theme).toBe("purple-dark");

    unmount();
    expect(document.documentElement.dataset.theme).toBe("emerald-light");
  });

  it("removes the document-level theme attribute on unmount when none existed before", () => {
    const { unmount } = render(
      <ThemeProvider brand="purple" mode="dark">
        <div />
      </ThemeProvider>,
    );
    expect(document.documentElement.dataset.theme).toBe("purple-dark");

    unmount();
    expect(document.documentElement.dataset.theme).toBeUndefined();
  });

  // Audit finding 045. React runs a child's effects before its parent's, and the outer theme can change while the inner one is
  // mounted, so neither "last to write" nor "put back what was there" gives the innermost provider's theme.
  describe("nested", () => {
    const pageTheme = () => document.documentElement.dataset.theme;
    const Nested = ({ inner, outerMode = "dark" }: { inner: boolean; outerMode?: "light" | "dark" }) => (
      <ThemeProvider brand="purple" mode={outerMode}>
        {inner ? (
          <ThemeProvider brand="emerald" mode="light">
            <div />
          </ThemeProvider>
        ) : null}
      </ThemeProvider>
    );

    it("shows the innermost theme when both mount together", () => {
      render(<Nested inner />);
      expect(pageTheme()).toBe("emerald-light");
    });

    it("shows the innermost theme when both mount together in StrictMode", () => {
      const { unmount } = render(
        <StrictMode>
          <Nested inner />
        </StrictMode>,
      );
      expect(pageTheme()).toBe("emerald-light");
      unmount();
      expect(pageTheme()).toBeUndefined();
    });

    it("shows an inner theme added later, and keeps it while the outer one changes, without a fade", () => {
      vi.useFakeTimers();
      const { rerender } = render(<Nested inner={false} />);
      expect(pageTheme()).toBe("purple-dark");
      rerender(<Nested inner />);
      expect(pageTheme()).toBe("emerald-light");
      vi.advanceTimersToNextFrame();
      rerender(<Nested inner outerMode="light" />);
      expect(pageTheme()).toBe("emerald-light");
      expect(document.documentElement.className).toBe("");
      vi.useRealTimers();
    });

    it("hands back the outer provider's current theme, not the one it had when the inner one mounted", () => {
      const { rerender, unmount } = render(<Nested inner />);
      rerender(<Nested inner outerMode="light" />);
      rerender(<Nested inner={false} outerMode="light" />);
      expect(pageTheme()).toBe("purple-light");
      unmount();
      expect(pageTheme()).toBeUndefined();
    });
  });

  it("takes the name of a brand of your own", () => {
    let brand: string | undefined;
    const Consumer = () => {
      brand = useTheme().brand;
      return null;
    };
    render(
      <ThemeProvider brand="harbor" mode="dark">
        <Consumer />
      </ThemeProvider>,
    );
    expect(document.documentElement.dataset.theme).toBe("harbor-dark");
    expect(brand).toBe("harbor");
  });

  it("forwards className and native div props", () => {
    render(
      <ThemeProvider brand="purple" mode="light" className="custom" data-testid="provider">
        <div />
      </ThemeProvider>,
    );
    const el = screen.getByTestId("provider");
    expect(el).toHaveClass("custom");
  });

  // A real, previously-latent bug (found during this component's own review
  // pass): `{...props}` was spread onto the wrapper `<div>` *after* the
  // computed `data-theme` attribute, so a stray consumer-supplied
  // `data-theme` prop (allowed by TypeScript's own JSX handling of `data-*`
  // attributes, even though it isn't declared on `ThemeProviderProps`) would
  // silently win via object-spread ordering. Confirmed this never affected
  // the *real* theming mechanism (driven entirely by
  // `document.documentElement`'s own `data-theme`, set independently in a
  // layout effect) — only the wrapper element's own, otherwise-redundant
  // attribute — but still a real, confusing inconsistency, now fixed by
  // spreading `props` first.
  it("never lets a same-named consumer prop override the computed data-theme attribute", () => {
    render(
      // `data-theme` isn't part of `ThemeProviderProps`, but TypeScript's JSX
      // handling permits any `data-*` attribute on any component regardless
      // of its declared prop type — so this line compiles cleanly with no
      // type error to expect, even though `data-theme` isn't explicitly
      // typed. That JSX-level permissiveness is exactly what makes this a
      // real, non-contrived runtime case worth guarding against (a consumer
      // can pass this at the type level with zero friction), not just a
      // hypothetical.
      <ThemeProvider brand="purple" mode="light" data-theme="not-a-real-theme" data-testid="provider">
        <div />
      </ThemeProvider>,
    );
    expect(screen.getByTestId("provider")).toHaveAttribute("data-theme", "purple-light");
  });

  it('resolves mode="system" from prefers-color-scheme and updates live on change', async () => {
    const listeners: Array<(event: MediaQueryListEvent) => void> = [];
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockImplementation((query: string) => ({
        matches: true, // pretend the OS prefers dark
        media: query,
        addEventListener: (_event: string, cb: (event: MediaQueryListEvent) => void) => {
          listeners.push(cb);
        },
        removeEventListener: vi.fn(),
      })),
    );

    render(
      <ThemeProvider brand="purple" mode="system">
        <div />
      </ThemeProvider>,
    );

    await waitFor(() => expect(document.documentElement.dataset.theme).toBe("purple-dark"));

    listeners.forEach((listener) => listener({ matches: false } as MediaQueryListEvent));

    await waitFor(() => expect(document.documentElement.dataset.theme).toBe("purple-light"));

    vi.unstubAllGlobals();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <ThemeProvider brand="purple" mode="light">
        <button type="button">Accessible content</button>
      </ThemeProvider>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("does not add a transition class on initial mount", () => {
    render(
      <ThemeProvider brand="purple" mode="light">
        <div />
      </ThemeProvider>,
    );
    expect(document.documentElement.className).toBe("");
  });

  it('does not fade when mode="system" corrects to dark before the first paint', () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockReturnValue({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
    );
    render(
      <ThemeProvider mode="system">
        <div />
      </ThemeProvider>,
    );
    expect(document.documentElement.dataset.theme).toBe("purple-dark");
    expect(document.documentElement.className).toBe("");
    vi.unstubAllGlobals();
  });

  it("does not fade on mount in StrictMode, which runs each effect twice", () => {
    render(
      <StrictMode>
        <ThemeProvider brand="purple" mode="dark">
          <div />
        </ThemeProvider>
      </StrictMode>,
    );
    expect(document.documentElement.className).toBe("");
  });

  it("briefly adds a transition class to the document element on a later theme change, then removes it", () => {
    vi.useFakeTimers();

    const { rerender } = render(
      <ThemeProvider brand="purple" mode="light">
        <div />
      </ThemeProvider>,
    );
    expect(document.documentElement.className).toBe("");
    vi.advanceTimersToNextFrame();

    rerender(
      <ThemeProvider brand="purple" mode="dark">
        <div />
      </ThemeProvider>,
    );
    expect(document.documentElement.className).not.toBe("");

    vi.runAllTimers();
    expect(document.documentElement.className).toBe("");

    vi.useRealTimers();
  });
});

describe("useTheme", () => {
  it("throws when used outside a ThemeProvider", () => {
    const Consumer = () => {
      useTheme();
      return null;
    };
    // React logs the thrown render error to console.error even though this test catches
    // it via toThrow — silence that expected noise for the duration of this test only.
    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Consumer />)).toThrow(/useTheme must be used within a ThemeProvider/);
    consoleErrorSpy.mockRestore();
  });

  it("exposes the active brand, mode, and resolvedMode to descendants", () => {
    let observed: ReturnType<typeof useTheme> | undefined;
    const Consumer = () => {
      observed = useTheme();
      return null;
    };

    render(
      <ThemeProvider brand="emerald" mode="dark">
        <Consumer />
      </ThemeProvider>,
    );

    expect(observed).toEqual({ brand: "emerald", mode: "dark", resolvedMode: "dark" });
  });
});
