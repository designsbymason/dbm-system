import { createPortal } from "react-dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { createRef, useState, useRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { MagnifyingGlassIcon } from "@dbm-system/icons";
import { Icon } from "../Icon";
import { Input } from "./Input";

describe("Input affix icons", () => {
  const iconClass = (size: string) => {
    const { container, unmount } = render(<Icon icon={MagnifyingGlassIcon} size={size as "xs"} />);
    const value = container.querySelector("svg")!.getAttribute("class");
    unmount();
    return value;
  };
  const expected = { xs: "xs", sm: "sm", md: "md", lg: "lg", xl: "xl" } as const;

  for (const [size, step] of Object.entries(expected)) {
    it(`an unsized Icon in prefix and suffix is the same step at size ${size}`, () => {
      const { container } = render(
        <Input size={size as "xs"} aria-label="x" prefix={<Icon icon={MagnifyingGlassIcon} />} suffix={<Icon icon={MagnifyingGlassIcon} />} />,
      );
      for (const svg of container.querySelectorAll("svg")) expect(svg.getAttribute("class")).toBe(iconClass(step));
    });
  }

  it("keeps an Icon's own size, and leaves wrapped content alone", () => {
    const { container } = render(
      <Input
        size="xl"
        aria-label="x"
        prefix={<Icon icon={MagnifyingGlassIcon} size="2xl" />}
        suffix={<span><Icon icon={MagnifyingGlassIcon} /></span>}
      />,
    );
    const [own, wrapped] = Array.from(container.querySelectorAll("svg"));
    expect(own!.getAttribute("class")).toBe(iconClass("2xl"));
    expect(wrapped!.getAttribute("class")).toBe(iconClass("md"));
  });
});

describe("Input", () => {
  it("renders a native input and accepts typed input", async () => {
    const user = userEvent.setup();
    render(<Input placeholder="Search" />);
    const input = screen.getByPlaceholderText("Search");
    await user.type(input, "hello");
    expect(input).toHaveValue("hello");
  });

  it("renders a prefix and suffix", () => {
    render(
      <Input
        prefix={<span>$</span>}
        suffix={<span>USD</span>}
        placeholder="Amount"
      />,
    );
    expect(screen.getByText("$")).toBeInTheDocument();
    expect(screen.getByText("USD")).toBeInTheDocument();
  });

  it("sets aria-invalid when hasError is true", () => {
    render(<Input hasError placeholder="Email" />);
    expect(screen.getByPlaceholderText("Email")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("does not set aria-invalid by default", () => {
    render(<Input placeholder="Email" />);
    expect(screen.getByPlaceholderText("Email")).not.toHaveAttribute(
      "aria-invalid",
    );
  });

  it("never lets a same-named consumer prop override the computed aria-invalid (found in review — TypeScript's JSX checker allows aria-* props through regardless of the declared prop type, so this is enforced by JSX attribute order, not by the type system alone)", () => {
    render(<Input hasError aria-invalid={false} placeholder="Email" />);
    expect(screen.getByPlaceholderText("Email")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("applies size as a token-driven font-size/padding on the wrapper", () => {
    render(
      <Input size="lg" placeholder="Search" data-testid-wrapper="wrapper" />,
    );
    const input = screen.getByPlaceholderText("Search");
    const wrapper = input.parentElement;
    expect(wrapper).toHaveStyle({
      fontSize: "var(--dbm-font-size-md)",
      // `padding-block` composes two tokens via calc() rather than a bare
      // space token — Button/Input size-parity finding, see Input.module.css's
      // own `.sizeLg` comment for the full reasoning.
      paddingBlock:
        "calc(var(--dbm-space-4) - var(--dbm-border-width-1))",
      paddingInline: "var(--dbm-space-4)",
    });
  });

  it("disables the native input when disabled", () => {
    render(<Input disabled placeholder="Search" />);
    expect(screen.getByPlaceholderText("Search")).toBeDisabled();
  });

  it("forwards ref to the native input, not the wrapper", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input ref={ref} placeholder="Search" />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(ref.current?.placeholder).toBe("Search");
  });

  it("focuses the input when clicking the wrapper (padding or an affix), not just the input itself", () => {
    render(
      <Input
        prefix={<span data-testid="prefix-icon">$</span>}
        placeholder="Amount"
      />,
    );
    const input = screen.getByPlaceholderText("Amount");
    const wrapper = input.parentElement as HTMLElement;
    expect(input).not.toHaveFocus();

    fireEvent.mouseDown(screen.getByTestId("prefix-icon"));
    expect(input).toHaveFocus();

    input.blur();
    fireEvent.mouseDown(wrapper);
    expect(input).toHaveFocus();
  });

  it("still forwards both the internal focus-on-click ref and the caller's own ref to the same node", () => {
    const ref = createRef<HTMLInputElement>();
    render(
      <Input
        ref={ref}
        prefix={<span data-testid="prefix-icon">$</span>}
        placeholder="Amount"
      />,
    );
    fireEvent.mouseDown(screen.getByTestId("prefix-icon"));
    expect(ref.current).toHaveFocus();
  });

  describe("onClear", () => {
    it("does not render a clear button when onClear is not provided", () => {
      render(<Input defaultValue="hello" placeholder="Search" />);
      expect(
        screen.queryByRole("button", { name: "Clear" }),
      ).not.toBeInTheDocument();
    });

    it("shows a clear button for a non-empty uncontrolled value and hides it once cleared by typing", async () => {
      const user = userEvent.setup();
      const onClear = vi.fn();
      render(
        <Input defaultValue="hello" onClear={onClear} placeholder="Search" />,
      );
      const input = screen.getByPlaceholderText("Search");
      expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();

      await user.clear(input);
      expect(
        screen.queryByRole("button", { name: "Clear" }),
      ).not.toBeInTheDocument();
    });

    it("does not show a clear button for an empty uncontrolled value until the user types", async () => {
      const user = userEvent.setup();
      render(<Input onClear={() => {}} placeholder="Search" />);
      expect(
        screen.queryByRole("button", { name: "Clear" }),
      ).not.toBeInTheDocument();

      await user.type(screen.getByPlaceholderText("Search"), "a");
      expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();
    });

    it("calls onClear and refocuses the input when the clear button is clicked", async () => {
      const user = userEvent.setup();
      const onClear = vi.fn();
      render(
        <Input defaultValue="hello" onClear={onClear} placeholder="Search" />,
      );
      await user.click(screen.getByRole("button", { name: "Clear" }));
      expect(onClear).toHaveBeenCalledTimes(1);
      expect(screen.getByPlaceholderText("Search")).toHaveFocus();
    });

    it("is keyboard-activatable — Enter and Space on the focused clear button both call onClear (found in review, full end-to-end pass)", async () => {
      const user = userEvent.setup();
      const onClear = vi.fn();
      render(
        <Input defaultValue="hello" onClear={onClear} placeholder="Search" />,
      );
      const clearButton = screen.getByRole("button", { name: "Clear" });
      clearButton.focus();
      expect(clearButton).toHaveFocus();

      await user.keyboard("{Enter}");
      expect(onClear).toHaveBeenCalledTimes(1);

      clearButton.focus();
      await user.keyboard(" ");
      expect(onClear).toHaveBeenCalledTimes(2);
    });

    it("disables the clear button (not just the input) when disabled — found during SearchInput's own review, a real defect: previously the button stayed clickable regardless of disabled", () => {
      render(
        <Input defaultValue="hello" onClear={() => {}} disabled placeholder="Search" />,
      );
      expect(screen.getByRole("button", { name: "Clear" })).toBeDisabled();
    });

    it("draws no clear button while readOnly, since clearing would change the value", () => {
      render(
        <Input defaultValue="hello" onClear={() => {}} readOnly placeholder="Search" />,
      );
      expect(screen.queryByRole("button", { name: "Clear" })).not.toBeInTheDocument();
    });

    it("tracks a controlled value directly, showing the clear button whenever value is non-empty", () => {
      function Controlled() {
        const [value, setValue] = useState("hello");
        return (
          <Input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onClear={() => setValue("")}
            placeholder="Search"
          />
        );
      }
      render(<Controlled />);
      expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: "Clear" }));
      expect(
        screen.queryByRole("button", { name: "Clear" }),
      ).not.toBeInTheDocument();
    });
  });

  it("applies className to the wrapper, not the native input", () => {
    render(<Input className="custom" placeholder="Search" />);
    const input = screen.getByPlaceholderText("Search");
    expect(input).not.toHaveClass("custom");
    expect(input.parentElement).toHaveClass("custom");
  });

  it("applies style to the wrapper, not the native input (matches className's own target, found in review)", () => {
    render(
      <Input style={{ marginTop: "10px" }} placeholder="Search" />,
    );
    const input = screen.getByPlaceholderText("Search");
    expect(input).not.toHaveStyle({ marginTop: "10px" });
    expect(input.parentElement).toHaveStyle({ marginTop: "10px" });
  });

  it("forwards native input props", () => {
    render(<Input placeholder="Search" type="email" maxLength={10} />);
    const input = screen.getByPlaceholderText("Search");
    expect(input).toHaveAttribute("type", "email");
    expect(input).toHaveAttribute("maxlength", "10");
  });

  it("resets appearance so type=\"search\" doesn't show a second, browser-drawn clear button in WebKit alongside our own onClear button (found in review)", () => {
    render(<Input type="search" placeholder="Search" />);
    expect(screen.getByPlaceholderText("Search")).toHaveStyle({
      appearance: "none",
    });
  });

  describe("showCount", () => {
    it("does not render a count when showCount is false, even with maxLength set", () => {
      render(<Input placeholder="Search" maxLength={10} />);
      expect(screen.queryByText("0/10")).not.toBeInTheDocument();
    });

    it("does not render a count when showCount is true but maxLength is unset", () => {
      render(<Input placeholder="Search" showCount />);
      expect(screen.queryByText(/\/undefined/)).not.toBeInTheDocument();
    });

    it("renders and live-updates a current/max count while typing (uncontrolled)", async () => {
      const user = userEvent.setup();
      render(<Input placeholder="Bio" maxLength={10} showCount />);
      expect(screen.getByText("0/10")).toBeInTheDocument();

      await user.type(screen.getByPlaceholderText("Bio"), "hello");
      expect(screen.getByText("5/10")).toBeInTheDocument();
    });

    it("updates the count for an externally-driven controlled value change, not just typing", () => {
      function Controlled({ value }: { value: string }) {
        return (
          <Input
            aria-label="Bio"
            value={value}
            onChange={() => {}}
            maxLength={10}
            showCount
          />
        );
      }
      const { rerender } = render(<Controlled value="hi" />);
      expect(screen.getByText("2/10")).toBeInTheDocument();

      rerender(<Controlled value="" />);
      expect(screen.getByText("0/10")).toBeInTheDocument();
    });

    describe("formatNumber", () => {
      const tagged = (n: number) => `<${n}>`;
      const arabic = new Intl.NumberFormat("ar-EG").format;

      it("writes the counter's current length and its limit with it, and keeps both current as you type", async () => {
        const user = userEvent.setup();
        render(<Input placeholder="Field" maxLength={10} showCount formatNumber={tagged} />);
        expect(screen.getByText("<0>/<10>")).toBeInTheDocument();
        await user.type(screen.getByPlaceholderText("Field"), "hello");
        expect(screen.getByText("<5>/<10>")).toBeInTheDocument();
      });

      it("writes a real locale's numerals", () => {
        render(<Input placeholder="Field" maxLength={10} showCount defaultValue="abc" formatNumber={arabic} />);
        expect(arabic(3)).not.toBe("3");
        expect(screen.getByText(`${arabic(3)}/${arabic(10)}`)).toBeInTheDocument();
      });

      it("follows an externally-driven controlled value too", () => {
        const { rerender } = render(<Input placeholder="Field" maxLength={10} showCount value="hi" onChange={() => {}} formatNumber={tagged} />);
        expect(screen.getByText("<2>/<10>")).toBeInTheDocument();
        rerender(<Input placeholder="Field" maxLength={10} showCount value="hello" onChange={() => {}} formatNumber={tagged} />);
        expect(screen.getByText("<5>/<10>")).toBeInTheDocument();
      });

      it("leaves the plain number where it isn't display: the native limit, and the value", () => {
        render(<Input placeholder="Field" maxLength={10} showCount defaultValue="abc" formatNumber={arabic} />);
        const field = screen.getByPlaceholderText("Field");
        expect(field).toHaveAttribute("maxlength", "10");
        expect(field).toHaveValue("abc");
      });

      it("is never called when there is no counter, and is not passed on to the DOM element (React would warn)", () => {
        const error = vi.spyOn(console, "error").mockImplementation(() => {});
        const spy = vi.fn((n: number) => String(n));
        render(<Input placeholder="Field" maxLength={10} formatNumber={spy} />);
        expect(spy).not.toHaveBeenCalled();
        expect(error).not.toHaveBeenCalled();
        error.mockRestore();
      });

      it("has no accessibility violations with a locale's numerals", async () => {
        const { container } = render(<Input aria-label="Field" maxLength={10} showCount defaultValue="abc" formatNumber={arabic} />);
        expect((await axe(container)).violations).toHaveLength(0);
      });
    });
  });

  it("has no accessibility violations, plain, with an error, or with a clear button", async () => {
    const { container, rerender } = render(<Input aria-label="Search" />);
    expect((await axe(container)).violations).toHaveLength(0);

    rerender(<Input aria-label="Search" hasError />);
    expect((await axe(container)).violations).toHaveLength(0);

    rerender(
      <Input aria-label="Search" defaultValue="hello" onClear={() => {}} />,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

describe("Input form reset", () => {
  const resetForm = async (form: HTMLFormElement) => {
    act(() => form.reset());
    await act(() => new Promise<void>((done) => setTimeout(done)));
  };

  it("counts the restored text and drops the clear button of an empty field", async () => {
    const { container } = render(
      <form>
        <Input aria-label="counted" defaultValue="ab" maxLength={20} showCount />
        <Input aria-label="empty" onClear={() => {}} />
      </form>,
    );
    await userEvent.type(screen.getByRole("textbox", { name: "counted" }), "cde");
    await userEvent.type(screen.getByRole("textbox", { name: "empty" }), "x");
    await resetForm(container.querySelector("form")!);
    expect(screen.getByText("2/20")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
  });
});

describe("Input: full review (2026-12-14)", () => {
  it("drops the clear button and the count after an onClear that empties the field through its ref", async () => {
    function Uncontrolled() {
      const ref = useRef<HTMLInputElement>(null);
      return <Input ref={ref} aria-label="t" defaultValue="hello" maxLength={10} showCount onClear={() => { ref.current!.value = ""; }} />;
    }
    render(<Uncontrolled />);
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByText("0/10")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Clear" })).not.toBeInTheDocument();
  });

  it("does not count an edit that a controlled field refuses", async () => {
    function Digits() {
      const [value, setValue] = useState("12");
      return <Input aria-label="t" maxLength={10} showCount value={value} onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))} />;
    }
    render(<Digits />);
    await userEvent.type(screen.getByRole("textbox"), "abc");
    expect(screen.getByRole("textbox")).toHaveValue("12");
    expect(screen.getByText("2/10")).toBeInTheDocument();
  });

  it("shows the clear button for a value of 0, and draws a null value as an empty field", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const { rerender } = render(<Input aria-label="t" value={0} onChange={() => {}} onClear={() => {}} />);
    expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();
    rerender(<Input aria-label="t" value={null as unknown as string} onChange={() => {}} onClear={() => {}} />);
    expect(screen.getByRole("textbox")).toHaveValue("");
    expect(screen.queryByRole("button", { name: "Clear" })).not.toBeInTheDocument();
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  it("leaves a press inside a portaled part of a slot alone", () => {
    render(<Input aria-label="t" suffix={createPortal(<p>panel text</p>, document.body)} />);
    expect(fireEvent.mouseDown(screen.getByText("panel text"))).toBe(true);
    expect(screen.getByRole("textbox")).not.toHaveFocus();
  });

  it("names the clear button from labels, and keeps the default for an undefined one", () => {
    const { rerender } = render(<Input aria-label="t" defaultValue="a" onClear={() => {}} labels={{ clear: "Empty it" }} />);
    expect(screen.getByRole("button", { name: "Empty it" })).toBeInTheDocument();
    rerender(<Input aria-label="t" defaultValue="a" onClear={() => {}} labels={{ clear: undefined }} />);
    expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();
  });

  it("adds the count to the field's description, after the caller's own", () => {
    render(
      <>
        <span id="help">Help</span>
        <Input aria-label="t" aria-describedby="help" defaultValue="ab" maxLength={10} showCount />
      </>,
    );
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Help 2/10");
  });
});
