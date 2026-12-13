import { WalletIcon } from "@dbm-system/icons";
import { fireEvent, render, screen } from "@testing-library/react";
import { axe } from "jest-axe";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./Button";
import { buttonPlaygroundSnippet } from "./Button.snippets";

describe("Button", () => {
  it('renders a native <button type="button"> by default', () => {
    render(<Button>Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });
    expect(button.tagName).toBe("BUTTON");
    expect(button).toHaveAttribute("type", "button");
  });

  it("applies each variant's background/text color tokens", () => {
    const { rerender } = render(<Button variant="primary">Go</Button>);
    expect(screen.getByRole("button")).toHaveStyle({
      backgroundColor: "var(--dbm-bg-brand)",
      color: "var(--dbm-text-on-brand)",
    });

    rerender(
      <Button variant="destructive" data-testid="btn">
        Go
      </Button>,
    );
    expect(screen.getByTestId("btn")).toHaveStyle({
      backgroundColor: "var(--dbm-bg-danger)",
      color: "var(--dbm-text-on-danger)",
    });

    rerender(
      <Button variant="secondary" data-testid="btn">
        Go
      </Button>,
    );
    // No `borderColor` assertion here — jsdom's CSS parser (via
    // `cssstyle`) can't resolve a `var()` inside the `border: ... solid
    // ...` shorthand at all (confirmed directly: `borderColor` comes back
    // empty even for a literal-width `border: 1px solid var(--x)`), and
    // even the `border-color` *longhand* gets silently dropped to black
    // rather than preserving the reference — only a fully-decomposed
    // per-side `border-{top,right,bottom,left}-color` survives, which
    // isn't worth restructuring real component CSS for. Covered instead
    // by the real-browser check in `e2e/visual.spec.ts`.
    expect(screen.getByTestId("btn")).toHaveStyle({
      backgroundColor: "rgba(0, 0, 0, 0)",
      color: "var(--dbm-text-brand)",
    });

    rerender(
      <Button variant="tertiary" data-testid="btn">
        Go
      </Button>,
    );
    expect(screen.getByTestId("btn")).toHaveStyle({
      backgroundColor: "rgba(0, 0, 0, 0)",
      color: "var(--dbm-text-brand)",
    });

    rerender(
      <Button variant="ghost" data-testid="btn">
        Go
      </Button>,
    );
    expect(screen.getByTestId("btn")).toHaveStyle({
      backgroundColor: "var(--dbm-bg-brand-subtle)",
      color: "var(--dbm-text-brand)",
    });
  });

  it("renders the leading/trailing icon in icon.brand for the secondary/tertiary/ghost variants", () => {
    const { rerender } = render(
      <Button variant="secondary" leadingIcon={WalletIcon}>
        Go
      </Button>,
    );
    expect(screen.getByRole("button").querySelector("svg")).toHaveStyle({
      color: "var(--dbm-icon-brand)",
    });

    rerender(
      <Button variant="tertiary" leadingIcon={WalletIcon}>
        Go
      </Button>,
    );
    expect(screen.getByRole("button").querySelector("svg")).toHaveStyle({
      color: "var(--dbm-icon-brand)",
    });

    rerender(
      <Button variant="ghost" leadingIcon={WalletIcon}>
        Go
      </Button>,
    );
    expect(screen.getByRole("button").querySelector("svg")).toHaveStyle({
      color: "var(--dbm-icon-brand)",
    });
  });

  describe("tone", () => {
    it("is brand unless set: nothing about it changes", () => {
      render(<Button data-testid="btn">Go</Button>);
      expect(screen.getByTestId("btn")).toHaveStyle({ backgroundColor: "var(--dbm-bg-brand)", color: "var(--dbm-text-on-brand)" });
      expect(screen.getByTestId("btn")).not.toHaveAttribute("data-tone");
    });

    it("draws each variant in the neutral tokens with tone neutral", () => {
      const { rerender } = render(
        <Button tone="neutral" data-testid="btn">
          Go
        </Button>,
      );
      expect(screen.getByTestId("btn")).toHaveStyle({ backgroundColor: "var(--dbm-bg-neutral)", color: "var(--dbm-text-on-neutral)" });
      for (const variant of ["secondary", "tertiary"] as const) {
        rerender(
          <Button tone="neutral" variant={variant} data-testid="btn">
            Go
          </Button>,
        );
        expect(screen.getByTestId("btn")).toHaveStyle({ backgroundColor: "rgba(0, 0, 0, 0)", color: "var(--dbm-text-secondary)" });
      }
      rerender(
        <Button tone="neutral" variant="ghost" data-testid="btn">
          Go
        </Button>,
      );
      expect(screen.getByTestId("btn")).toHaveStyle({ backgroundColor: "var(--dbm-bg-neutral-subtle)", color: "var(--dbm-text-secondary)" });
    });

    it("leaves destructive danger-coloured, whatever the tone", () => {
      render(
        <Button tone="neutral" variant="destructive" data-testid="btn">
          Go
        </Button>,
      );
      expect(screen.getByTestId("btn")).toHaveStyle({ backgroundColor: "var(--dbm-bg-danger)", color: "var(--dbm-text-on-danger)" });
    });

    it("draws the icon in on-neutral on the primary fill and in the default icon colour on the others", () => {
      const { rerender } = render(
        <Button tone="neutral" leadingIcon={WalletIcon}>
          Go
        </Button>,
      );
      expect(screen.getByRole("button").querySelector("svg")).toHaveStyle({ color: "var(--dbm-icon-on-neutral)" });
      for (const variant of ["secondary", "tertiary", "ghost"] as const) {
        rerender(
          <Button tone="neutral" variant={variant} leadingIcon={WalletIcon}>
            Go
          </Button>,
        );
        expect(screen.getByRole("button").querySelector("svg")).toHaveStyle({ color: "var(--dbm-icon-default)" });
      }
    });
  });

  it("applies each size's padding/font-size tokens", () => {
    render(
      <Button size="xl" data-testid="btn">
        Go
      </Button>,
    );
    expect(screen.getByTestId("btn")).toHaveStyle({
      fontSize: "var(--dbm-font-size-lg)",
      paddingBlock: "calc(var(--dbm-space-4) - var(--button-border-inset, 0px))",
      paddingInline: "var(--dbm-space-8)",
    });
  });

  it("uses the shared md radius token", () => {
    render(<Button data-testid="btn">Go</Button>);
    expect(screen.getByTestId("btn")).toHaveStyle({
      borderRadius: "var(--dbm-radius-md)",
    });
  });

  describe("rounded", () => {
    it("uses the full radius token when rounded, and stays on md when it isn't", () => {
      const { rerender } = render(<Button data-testid="btn">Go</Button>);
      expect(screen.getByTestId("btn")).toHaveStyle({ borderRadius: "var(--dbm-radius-md)" });

      rerender(
        <Button rounded data-testid="btn">
          Go
        </Button>,
      );
      expect(screen.getByTestId("btn")).toHaveStyle({ borderRadius: "var(--dbm-radius-full)" });

      rerender(
        <Button rounded={false} data-testid="btn">
          Go
        </Button>,
      );
      expect(screen.getByTestId("btn")).toHaveStyle({ borderRadius: "var(--dbm-radius-md)" });
    });

    it.each(["primary", "secondary", "tertiary", "ghost", "destructive"] as const)(
      "rounds the %s variant",
      (variant) => {
        render(
          <Button rounded variant={variant} data-testid="btn">
            Go
          </Button>,
        );
        expect(screen.getByTestId("btn")).toHaveStyle({ borderRadius: "var(--dbm-radius-full)" });
      },
    );

    it("rounds an asChild link, and leaves it alone when not rounded", () => {
      const { rerender } = render(
        <Button asChild rounded>
          <a href="/next">Continue</a>
        </Button>,
      );
      expect(screen.getByRole("link", { name: "Continue" })).toHaveStyle({
        borderRadius: "var(--dbm-radius-full)",
      });

      rerender(
        <Button asChild>
          <a href="/next">Continue</a>
        </Button>,
      );
      expect(screen.getByRole("link", { name: "Continue" })).toHaveStyle({
        borderRadius: "var(--dbm-radius-md)",
      });
    });

    it("combines with fullWidth, an icon and loading without dropping any of them", () => {
      render(
        <Button rounded fullWidth isLoading leadingIcon={WalletIcon} data-testid="btn">
          Save
        </Button>,
      );
      const button = screen.getByTestId("btn");
      expect(button.className).toMatch(/rounded/);
      expect(button.className).toMatch(/fullWidth/);
      expect(button).toHaveAttribute("aria-disabled", "true");
      expect(button).toHaveAttribute("aria-busy", "true");
    });

    it("keeps a consumer className alongside", () => {
      render(
        <Button rounded className="custom" data-testid="btn">
          Go
        </Button>,
      );
      expect(screen.getByTestId("btn")).toHaveClass("custom");
    });
  });

  it("renders a leading icon", () => {
    render(<Button leadingIcon={WalletIcon}>Balance</Button>);
    expect(screen.getByRole("button").querySelector("svg")).toBeInTheDocument();
  });

  it("renders a trailing icon", () => {
    render(<Button trailingIcon={WalletIcon}>Balance</Button>);
    expect(screen.getByRole("button").querySelector("svg")).toBeInTheDocument();
  });

  it("shows a spinner and disables the button when isLoading", () => {
    render(<Button isLoading>Saving</Button>);
    const button = screen.getByRole("button", { name: "Saving" });
    // Not natively disabled: that would drop keyboard focus to the page.
    expect(button).toBeEnabled();
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button.querySelector("[aria-hidden='true']")).toBeInTheDocument();
  });

  it("never lets a same-named consumer prop override the computed aria-busy (found in review — TypeScript's JSX checker allows aria-* props through regardless of the declared prop type, so this is enforced by JSX attribute order, not by the type system alone)", () => {
    render(
      <Button isLoading aria-busy={false}>
        Saving
      </Button>,
    );
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
  });

  it("hides the leading icon in favor of the spinner when isLoading", () => {
    render(
      <Button isLoading leadingIcon={WalletIcon}>
        Saving
      </Button>,
    );
    // Only the spinner span should render, not the Wallet svg.
    expect(
      screen.getByRole("button").querySelector("svg"),
    ).not.toBeInTheDocument();
  });

  it("respects an explicit disabled prop independent of isLoading", () => {
    render(<Button disabled>Go</Button>);
    expect(screen.getByRole("button")).toBeDisabled();
  });

  it("stays disabled while isLoading even when disabled is explicitly false", () => {
    // Regression test: `disabled ?? isLoading` used to let an explicit
    // `disabled={false}` win over `isLoading` via `??`'s nullish-only
    // fallthrough, leaving a "loading" button fully clickable.
    render(
      <Button isLoading disabled={false}>
        Save
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("aria-disabled", "true");
  });

  describe("loading under the person's hand", () => {
    it("ignores presses, the handlers and the form it would submit", () => {
      const handlers = { onClick: vi.fn(), onClickCapture: vi.fn(), parent: vi.fn(), submit: vi.fn() };
      render(
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
        <div onClick={handlers.parent}>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handlers.submit();
            }}
          >
            <Button type="submit" isLoading onClick={handlers.onClick} onClickCapture={handlers.onClickCapture}>
              Save
            </Button>
          </form>
        </div>,
      );
      expect(fireEvent.click(screen.getByRole("button", { name: "Save" }))).toBe(false);
      for (const handler of Object.values(handlers)) expect(handler).not.toHaveBeenCalled();
    });

    it("is natively disabled when disabled is set as well", () => {
      render(
        <Button disabled isLoading>
          Save
        </Button>,
      );
      expect(screen.getByRole("button")).toBeDisabled();
    });

    it("claims a pointer press and the opening keys, so a menu trigger doesn't open", () => {
      const onPointerDown = vi.fn((event) => event.defaultPrevented);
      const onKeyDown = vi.fn((event) => event.defaultPrevented);
      render(
        <Button isLoading aria-haspopup="menu" onPointerDown={onPointerDown} onKeyDown={onKeyDown}>
          Save
        </Button>,
      );
      const button = screen.getByRole("button");
      fireEvent.pointerDown(button);
      expect(onPointerDown.mock.results[0]?.value).toBe(true);
      for (const key of ["Enter", " ", "ArrowDown"]) fireEvent.keyDown(button, { key });
      expect(onKeyDown.mock.results.map((result) => result.value)).toEqual([true, true, true]);
      // Tab and the arrows of a toolbar are left alone.
      for (const key of ["Tab", "ArrowRight"]) expect(fireEvent.keyDown(button, { key })).toBe(true);
    });

    it("does not open a disabled link on a middle click", () => {
      const onAuxClickCapture = vi.fn();
      render(
        <Button asChild disabled onAuxClickCapture={onAuxClickCapture}>
          <a href="/next">Continue</a>
        </Button>,
      );
      const press = new MouseEvent("auxclick", { bubbles: true, cancelable: true, button: 1 });
      expect(fireEvent(screen.getByRole("link"), press)).toBe(false);
      expect(onAuxClickCapture).not.toHaveBeenCalled();
    });
  });

  describe("width while loading", () => {
    it("keeps the loadingText's room at rest without adding it to the name or the text", () => {
      const { rerender } = render(<Button loadingText="Saving now…">Save</Button>);
      const button = screen.getByRole("button", { name: "Save" });
      expect(button).toHaveTextContent(/^Save$/);
      expect(button.querySelector('[data-text="Saving now…"]')).toBeInTheDocument();

      rerender(
        <Button isLoading loadingText="Saving now…">
          Save
        </Button>,
      );
      expect(screen.getByRole("button", { name: "Saving now…" })).toBe(button);
    });

    it("keeps the label as the name when the spinner is drawn over it", () => {
      render(<Button isLoading>Save</Button>);
      expect(screen.getByRole("button", { name: "Save" })).toHaveTextContent("Save");
    });
  });

  it("writes typed text into the Playground snippet so it still parses", () => {
    expect(buttonPlaygroundSnippet({ children: "a <b> {c}", loadingText: 'say "hi"', "aria-label": "A & B" })).toBe(
      '<Button loadingText={"say \\"hi\\""} aria-label={"A & B"}>a &lt;b&gt; &#123;c&#125;</Button>',
    );
  });

  it("calls onClick when clicked", () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Go</Button>);
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("does not call onClick when disabled", () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Go
      </Button>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('defaults to type="button" but respects an explicit type override', () => {
    const { rerender } = render(<Button>Go</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "button");

    rerender(<Button type="submit">Go</Button>);
    expect(screen.getByRole("button")).toHaveAttribute("type", "submit");
  });

  it("shows loadingText in place of children while isLoading, falling back to children otherwise", () => {
    const { rerender } = render(
      <Button isLoading loadingText="Saving…">
        Save
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Saving…" })).toBeInTheDocument();

    rerender(<Button isLoading>Save</Button>);
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
  });

  it("falls back to children when loadingText is explicitly an empty string, not just omitted", () => {
    // Regression test: `loadingText ?? children` used to let an explicit ""
    // win over children, since `??` only falls through on null/undefined —
    // leaving the button with no visible or accessible label while loading.
    render(
      <Button isLoading loadingText="">
        Save
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
  });

  it("applies fullWidth styling", () => {
    render(<Button fullWidth>Go</Button>);
    expect(screen.getByRole("button").className).toMatch(/fullWidth/);
  });

  describe("asChild disabled/isLoading", () => {
    it("blocks the slotted child's own click handler when disabled — the one a router's link carries (it runs before Button's own in the bubble phase)", () => {
      const childClick = vi.fn();
      const onClick = vi.fn();
      render(
        <Button asChild disabled onClick={onClick}>
          <a href="/next" onClick={childClick}>Continue</a>
        </Button>,
      );
      fireEvent.click(screen.getByRole("link", { name: "Continue" }));
      expect(childClick).not.toHaveBeenCalled();
      expect(onClick).not.toHaveBeenCalled();
    });

    it("blocks the slotted child's own click handler while loading, and does not follow the link", () => {
      const childClick = vi.fn();
      render(
        <Button asChild isLoading>
          <a href="/next" onClick={childClick}>Continue</a>
        </Button>,
      );
      const notPrevented = fireEvent.click(screen.getByRole("link", { name: "Continue" }));
      expect(childClick).not.toHaveBeenCalled();
      expect(notPrevented).toBe(false);
    });

    it("runs the slotted child's own handler, Button's onClick and a caller's onClickCapture when it is not disabled", () => {
      const calls: string[] = [];
      render(
        <Button asChild onClick={() => calls.push("button")} onClickCapture={() => calls.push("capture")}>
          <a href="/next" onClick={() => calls.push("child")}>Continue</a>
        </Button>,
      );
      fireEvent.click(screen.getByRole("link", { name: "Continue" }));
      expect(calls).toEqual(["capture", "child", "button"]);
    });

    it("does not run a caller's onClickCapture on a blocked click", () => {
      const onClickCapture = vi.fn();
      render(
        <Button asChild disabled onClickCapture={onClickCapture}>
          <a href="/next">Continue</a>
        </Button>,
      );
      fireEvent.click(screen.getByRole("link", { name: "Continue" }));
      expect(onClickCapture).not.toHaveBeenCalled();
    });

    it("applies aria-disabled and blocks the click handler on the slotted element", () => {
      const onClick = vi.fn();
      render(
        <Button asChild disabled onClick={onClick}>
          <a href="/next">Continue</a>
        </Button>,
      );
      const link = screen.getByRole("link", { name: "Continue" });
      expect(link).toHaveAttribute("aria-disabled", "true");
      fireEvent.click(link);
      expect(onClick).not.toHaveBeenCalled();
    });

    it("does not set aria-disabled when neither disabled nor isLoading is set", () => {
      render(
        <Button asChild>
          <a href="/next">Continue</a>
        </Button>,
      );
      expect(
        screen.getByRole("link", { name: "Continue" }),
      ).not.toHaveAttribute("aria-disabled");
    });

    it("never lets a same-named consumer prop override the computed aria-disabled (same ordering fix as aria-busy above)", () => {
      render(
        <Button asChild disabled aria-disabled={false}>
          <a href="/next">Continue</a>
        </Button>,
      );
      expect(
        screen.getByRole("link", { name: "Continue" }),
      ).toHaveAttribute("aria-disabled", "true");
    });
  });

  it("renders the single child via Slot when asChild is set, with its icons drawn inside it", () => {
    render(
      <Button asChild leadingIcon={WalletIcon} trailingIcon={WalletIcon}>
        <a href="/next">Continue</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Continue" });
    expect(link.tagName).toBe("A");
    expect(link).toHaveAttribute("href", "/next");
    // Leading icon, the link's own text, trailing icon: all inside the one link.
    expect(link.querySelectorAll("svg")).toHaveLength(2);
    expect(link.firstElementChild?.tagName.toLowerCase()).toBe("svg");
    expect(link.lastElementChild?.tagName.toLowerCase()).toBe("svg");
    expect(link).toHaveTextContent("Continue");
  });

  it("draws the spinner inside the slotted element while loading, and keeps its own label", () => {
    render(
      <Button asChild isLoading leadingIcon={WalletIcon} loadingText="Saving…">
        <a href="/next">Continue</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Continue" });
    expect(link.querySelector('span[aria-hidden="true"]')).toBeInTheDocument();
    expect(link.querySelector("svg")).not.toBeInTheDocument();
    expect(link).toHaveTextContent("Continue");
  });

  it("removes the default anchor underline in asChild mode", () => {
    render(
      <Button asChild>
        <a href="/next">Continue</a>
      </Button>,
    );
    expect(screen.getByRole("link", { name: "Continue" })).toHaveStyle({
      textDecoration: "none",
    });
  });

  it("forwards ref to the underlying button", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<Button ref={ref}>Go</Button>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it("forwards className and native button props", () => {
    render(
      <Button className="custom" data-testid="btn">
        Go
      </Button>,
    );
    expect(screen.getByTestId("btn")).toHaveClass("custom");
  });

  it("forwards style to the root element", () => {
    render(
      <Button style={{ marginTop: "1rem" }} data-testid="btn">
        Go
      </Button>,
    );
    expect(screen.getByTestId("btn")).toHaveStyle({ marginTop: "1rem" });
  });

  describe("dev-mode warnings", () => {
    it("warns once in development when there is no accessible name", () => {
      const consoleWarnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      const { rerender } = render(<Button leadingIcon={WalletIcon} />);
      rerender(<Button leadingIcon={WalletIcon} size="lg" />);

      expect(consoleWarnSpy).toHaveBeenCalledTimes(1);
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        expect.stringContaining("no accessible name"),
      );
      consoleWarnSpy.mockRestore();
    });

    it("does not warn when children provides a visible label", () => {
      const consoleWarnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      render(<Button leadingIcon={WalletIcon}>Balance</Button>);

      expect(consoleWarnSpy).not.toHaveBeenCalled();
      consoleWarnSpy.mockRestore();
    });

    it("does not warn when aria-label is provided instead of children", () => {
      const consoleWarnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      render(<Button leadingIcon={WalletIcon} aria-label="Balance" />);

      expect(consoleWarnSpy).not.toHaveBeenCalled();
      consoleWarnSpy.mockRestore();
    });

    it("does not warn when isLoading provides loadingText but no children", () => {
      const consoleWarnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      render(<Button isLoading loadingText="Saving…" />);

      expect(consoleWarnSpy).not.toHaveBeenCalled();
      consoleWarnSpy.mockRestore();
    });

    it("does not warn when asChild is combined with leadingIcon/trailingIcon/isLoading, which it now draws", () => {
      const consoleWarnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      const { rerender } = render(
        <Button asChild leadingIcon={WalletIcon} trailingIcon={WalletIcon}>
          <a href="/next">Continue</a>
        </Button>,
      );
      rerender(
        <Button asChild isLoading>
          <a href="/next">Continue</a>
        </Button>,
      );

      expect(consoleWarnSpy).not.toHaveBeenCalled();
      consoleWarnSpy.mockRestore();
    });

    it("does not warn when asChild is used without leadingIcon/trailingIcon/isLoading", () => {
      const consoleWarnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      render(
        <Button asChild>
          <a href="/next">Continue</a>
        </Button>,
      );

      expect(consoleWarnSpy).not.toHaveBeenCalled();
      consoleWarnSpy.mockRestore();
    });
  });

  it("has no accessibility violations across variants", async () => {
    const { container, rerender } = render(<Button>Primary</Button>);
    expect((await axe(container)).violations).toHaveLength(0);

    rerender(<Button variant="secondary">Secondary</Button>);
    expect((await axe(container)).violations).toHaveLength(0);

    rerender(<Button variant="tertiary">Tertiary</Button>);
    expect((await axe(container)).violations).toHaveLength(0);

    rerender(<Button variant="ghost">Ghost</Button>);
    expect((await axe(container)).violations).toHaveLength(0);

    rerender(<Button variant="destructive">Delete</Button>);
    expect((await axe(container)).violations).toHaveLength(0);

    rerender(<Button isLoading>Saving</Button>);
    expect((await axe(container)).violations).toHaveLength(0);

    rerender(
      <Button rounded variant="secondary" leadingIcon={WalletIcon}>
        Rounded
      </Button>,
    );
    expect((await axe(container)).violations).toHaveLength(0);

    // The `asChild` anchor is a structurally different rendered element
    // (Slot-merged onto a consumer-supplied <a>, not Button's own
    // <button>) — worth its own check rather than assuming the native-
    // button result carries over, same reasoning as checking a non-default
    // `as` value on a polymorphic component (`06-engineering-standards.md`
    // §9).
    rerender(
      <Button asChild>
        <a href="/next">Continue as a link</a>
      </Button>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});
