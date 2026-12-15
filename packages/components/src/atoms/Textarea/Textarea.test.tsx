import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { createRef, useState, useRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { Textarea } from "./Textarea";
import styles from "./Textarea.module.css";

const hasClearClass = styles.hasClear as string;

describe("Textarea", () => {
  it("renders a native textarea and accepts typed input", async () => {
    const user = userEvent.setup();
    render(<Textarea placeholder="Comment" />);
    const textarea = screen.getByPlaceholderText("Comment");
    await user.type(textarea, "hello");
    expect(textarea).toHaveValue("hello");
  });

  it("sets aria-invalid when hasError is true", () => {
    render(<Textarea hasError placeholder="Comment" />);
    expect(screen.getByPlaceholderText("Comment")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("does not set aria-invalid by default", () => {
    render(<Textarea placeholder="Comment" />);
    expect(screen.getByPlaceholderText("Comment")).not.toHaveAttribute(
      "aria-invalid",
    );
  });

  it("never lets a same-named consumer prop override the computed aria-invalid (found in review — TypeScript's JSX checker allows aria-* props through regardless of the declared prop type, so this is enforced by JSX attribute order, not by the type system alone)", () => {
    render(<Textarea hasError aria-invalid={false} placeholder="Comment" />);
    expect(screen.getByPlaceholderText("Comment")).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("defaults to 3 rows", () => {
    render(<Textarea placeholder="Comment" />);
    expect(screen.getByPlaceholderText("Comment")).toHaveAttribute(
      "rows",
      "3",
    );
  });

  it("allows overriding rows", () => {
    render(<Textarea rows={8} placeholder="Comment" />);
    expect(screen.getByPlaceholderText("Comment")).toHaveAttribute(
      "rows",
      "8",
    );
  });

  it("applies size as a token-driven font-size/padding on the wrapper", () => {
    render(<Textarea size="lg" placeholder="Comment" />);
    const wrapper = screen.getByPlaceholderText("Comment").parentElement;
    expect(wrapper).toHaveStyle({
      fontSize: "var(--dbm-font-size-md)",
      paddingBlock: "var(--dbm-space-2)",
      paddingInline: "var(--dbm-space-4)",
    });
  });

  it("disables the native textarea when disabled", () => {
    render(<Textarea disabled placeholder="Comment" />);
    expect(screen.getByPlaceholderText("Comment")).toBeDisabled();
  });

  it("forwards ref to the native textarea, not the wrapper", () => {
    const ref = createRef<HTMLTextAreaElement>();
    render(<Textarea ref={ref} placeholder="Comment" />);
    expect(ref.current).toBeInstanceOf(HTMLTextAreaElement);
    expect(ref.current?.placeholder).toBe("Comment");
  });

  it("applies className to the wrapper, not the native textarea", () => {
    render(<Textarea className="custom" placeholder="Comment" />);
    const textarea = screen.getByPlaceholderText("Comment");
    expect(textarea).not.toHaveClass("custom");
    expect(textarea.parentElement).toHaveClass("custom");
  });

  it("applies style to the wrapper, not the native textarea (matches className's own target, found in review)", () => {
    render(
      <Textarea style={{ marginTop: "10px" }} placeholder="Comment" />,
    );
    const textarea = screen.getByPlaceholderText("Comment");
    expect(textarea).not.toHaveStyle({ marginTop: "10px" });
    expect(textarea.parentElement).toHaveStyle({ marginTop: "10px" });
  });

  it("merges a consumer's style prop with the computed resize style on the wrapper, rather than one clobbering the other (found in review — style previously fell through to the native textarea and completely replaced the computed { resize } object instead of merging with it)", () => {
    render(
      <Textarea
        style={{ marginTop: "10px" }}
        resize="both"
        placeholder="Comment"
      />,
    );
    expect(screen.getByPlaceholderText("Comment").parentElement).toHaveStyle({
      resize: "both",
      marginTop: "10px",
    });
  });

  it("forwards native textarea props", () => {
    render(<Textarea placeholder="Comment" maxLength={10} name="bio" />);
    const textarea = screen.getByPlaceholderText("Comment");
    expect(textarea).toHaveAttribute("maxlength", "10");
    expect(textarea).toHaveAttribute("name", "bio");
  });

  describe("resize", () => {
    // `resize` is set on the wrapper, not the native `<textarea>` — found
    // in a live bug report: with `resize` on the textarea (a borderless,
    // backgroundless element filling the wrapper's own padding box),
    // dragging the native resize handle genuinely widened the textarea's
    // own box, but the wrapper — the only element with a visible border/
    // background, fixed at `width: 100%` — never grew to match, so the
    // resized textarea silently overflowed past the wrapper's own right
    // edge instead of visibly resizing. See Textarea.tsx's own `style`
    // comment on the wrapper for the full fix.
    it("sets the resize style on the wrapper from the resize prop", () => {
      render(<Textarea resize="none" placeholder="Comment" />);
      expect(
        screen.getByPlaceholderText("Comment").parentElement,
      ).toHaveStyle({
        resize: "none",
      });
    });

    it("defaults to vertical resize on the wrapper", () => {
      render(<Textarea placeholder="Comment" />);
      expect(
        screen.getByPlaceholderText("Comment").parentElement,
      ).toHaveStyle({
        resize: "vertical",
      });
    });

    it("forces the wrapper's resize to none when autoResize is enabled, regardless of the resize prop", () => {
      render(
        <Textarea autoResize resize="both" placeholder="Comment" />,
      );
      expect(
        screen.getByPlaceholderText("Comment").parentElement,
      ).toHaveStyle({
        resize: "none",
      });
    });

    it("keeps the native textarea itself permanently non-resizable, since the wrapper is now the sole resize target", () => {
      render(<Textarea resize="both" placeholder="Comment" />);
      expect(screen.getByPlaceholderText("Comment")).toHaveStyle({
        resize: "none",
      });
    });
  });

  describe("autoResize", () => {
    it("grows the textarea's inline height to match its scrollHeight as content changes", async () => {
      const user = userEvent.setup();
      render(<Textarea autoResize placeholder="Comment" />);
      const textarea = screen.getByPlaceholderText(
        "Comment",
      ) as HTMLTextAreaElement;

      Object.defineProperty(textarea, "scrollHeight", {
        configurable: true,
        value: 120,
      });
      await user.type(textarea, "a");
      expect(textarea.style.height).toBe("120px");
    });

    it("does not set an inline height when autoResize is false", async () => {
      const user = userEvent.setup();
      render(<Textarea placeholder="Comment" />);
      const textarea = screen.getByPlaceholderText(
        "Comment",
      ) as HTMLTextAreaElement;
      Object.defineProperty(textarea, "scrollHeight", {
        configurable: true,
        value: 120,
      });
      await user.type(textarea, "a");
      expect(textarea.style.height).toBe("");
    });

    // jsdom doesn't resolve CSS custom properties (`var()`) via
    // `getComputedStyle`, so the real `--dbm-*`-token-driven line-height/
    // padding this component actually renders with can't be read
    // reliably here the way a real browser resolves them — set them
    // directly as inline styles on the textarea instead (which jsdom's
    // `getComputedStyle` does correctly reflect) to make the
    // minRows/maxRows→pixel math below deterministic. The real, live
    // clamping behavior (actual token-driven metrics, real layout) is
    // covered separately by this component's own Storybook interaction
    // stories, run in a real browser via `@storybook/addon-vitest`.
    const setDeterministicMetrics = (textarea: HTMLTextAreaElement) => {
      textarea.style.lineHeight = "20px";
      textarea.style.paddingTop = "10px";
      textarea.style.paddingBottom = "10px";
    };

    describe("minRows/maxRows", () => {
      it("clamps the height up to minRows worth of pixels when content is shorter", async () => {
        const user = userEvent.setup();
        render(<Textarea autoResize minRows={3} placeholder="Comment" />);
        const textarea = screen.getByPlaceholderText(
          "Comment",
        ) as HTMLTextAreaElement;
        setDeterministicMetrics(textarea);
        Object.defineProperty(textarea, "scrollHeight", {
          configurable: true,
          value: 20,
        });
        await user.type(textarea, "a");
        // 3 rows × 20px line-height + 20px padding = 80px, taller than
        // the faked 20px natural scrollHeight.
        expect(textarea.style.height).toBe("80px");
      });

      it("clamps the height down to maxRows worth of pixels and enables internal scrolling when content is longer", async () => {
        const user = userEvent.setup();
        render(<Textarea autoResize maxRows={4} placeholder="Comment" />);
        const textarea = screen.getByPlaceholderText(
          "Comment",
        ) as HTMLTextAreaElement;
        setDeterministicMetrics(textarea);
        Object.defineProperty(textarea, "scrollHeight", {
          configurable: true,
          value: 500,
        });
        await user.type(textarea, "a");
        // 4 rows × 20px line-height + 20px padding = 100px, shorter than
        // the faked 500px natural scrollHeight.
        expect(textarea.style.height).toBe("100px");
        expect(textarea.style.overflowY).toBe("auto");
      });

      it("does not clamp height or force scrolling when content fits within maxRows", async () => {
        const user = userEvent.setup();
        render(<Textarea autoResize maxRows={10} placeholder="Comment" />);
        const textarea = screen.getByPlaceholderText(
          "Comment",
        ) as HTMLTextAreaElement;
        setDeterministicMetrics(textarea);
        Object.defineProperty(textarea, "scrollHeight", {
          configurable: true,
          value: 60,
        });
        await user.type(textarea, "a");
        expect(textarea.style.height).toBe("60px");
        expect(textarea.style.overflowY).toBe("hidden");
      });

      it("has no effect when autoResize is false", async () => {
        const user = userEvent.setup();
        render(
          <Textarea minRows={3} maxRows={5} placeholder="Comment" />,
        );
        const textarea = screen.getByPlaceholderText(
          "Comment",
        ) as HTMLTextAreaElement;
        Object.defineProperty(textarea, "scrollHeight", {
          configurable: true,
          value: 120,
        });
        await user.type(textarea, "a");
        expect(textarea.style.height).toBe("");
      });

      it("warns once in development when minRows/maxRows are provided without autoResize", () => {
        const consoleWarnSpy = vi
          .spyOn(console, "warn")
          .mockImplementation(() => {});
        const { rerender } = render(
          <Textarea minRows={3} placeholder="Comment" />,
        );
        rerender(<Textarea minRows={4} placeholder="Comment" />);

        expect(consoleWarnSpy).toHaveBeenCalledTimes(1);
        expect(consoleWarnSpy).toHaveBeenCalledWith(
          expect.stringContaining("have no effect here"),
        );
        consoleWarnSpy.mockRestore();
      });

      it("does not warn when minRows/maxRows are paired with autoResize", () => {
        const consoleWarnSpy = vi
          .spyOn(console, "warn")
          .mockImplementation(() => {});
        render(
          <Textarea
            autoResize
            minRows={3}
            maxRows={8}
            placeholder="Comment"
          />,
        );

        expect(consoleWarnSpy).not.toHaveBeenCalled();
        consoleWarnSpy.mockRestore();
      });

      it("warns once in development when minRows is greater than maxRows", () => {
        const consoleWarnSpy = vi
          .spyOn(console, "warn")
          .mockImplementation(() => {});
        const { rerender } = render(
          <Textarea
            autoResize
            minRows={8}
            maxRows={3}
            placeholder="Comment"
          />,
        );
        rerender(
          <Textarea
            autoResize
            minRows={9}
            maxRows={3}
            placeholder="Comment"
          />,
        );

        expect(consoleWarnSpy).toHaveBeenCalledTimes(1);
        expect(consoleWarnSpy).toHaveBeenCalledWith(
          expect.stringContaining("is greater than"),
        );
        consoleWarnSpy.mockRestore();
      });

      it("does not warn when minRows is less than or equal to maxRows", () => {
        const consoleWarnSpy = vi
          .spyOn(console, "warn")
          .mockImplementation(() => {});
        render(
          <Textarea
            autoResize
            minRows={3}
            maxRows={3}
            placeholder="Comment"
          />,
        );

        expect(consoleWarnSpy).not.toHaveBeenCalled();
        consoleWarnSpy.mockRestore();
      });
    });
  });

  describe("showCount", () => {
    it("does not render a count when showCount is false", () => {
      render(<Textarea maxLength={100} placeholder="Comment" />);
      expect(screen.queryByText(/\/100/)).not.toBeInTheDocument();
    });

    it("does not render a count when maxLength is not set, even if showCount is true", () => {
      render(<Textarea showCount placeholder="Comment" />);
      expect(screen.queryByText(/\//)).not.toBeInTheDocument();
    });

    it("shows a live current/max count as the uncontrolled value changes", async () => {
      const user = userEvent.setup();
      render(<Textarea showCount maxLength={10} placeholder="Comment" />);
      expect(screen.getByText("0/10")).toBeInTheDocument();
      await user.type(screen.getByPlaceholderText("Comment"), "hi");
      expect(screen.getByText("2/10")).toBeInTheDocument();
    });

    it("reflects a controlled value's length", () => {
      const { rerender } = render(
        <Textarea
          showCount
          maxLength={10}
          value="hello"
          onChange={vi.fn()}
          placeholder="Comment"
        />,
      );
      expect(screen.getByText("5/10")).toBeInTheDocument();

      rerender(
        <Textarea
          showCount
          maxLength={10}
          value="hello world"
          onChange={vi.fn()}
          placeholder="Comment"
        />,
      );
      expect(screen.getByText("11/10")).toBeInTheDocument();
    });

    describe("formatNumber", () => {
      const tagged = (n: number) => `<${n}>`;
      const arabic = new Intl.NumberFormat("ar-EG").format;

      it("writes the counter's current length and its limit with it, and keeps both current as you type", async () => {
        const user = userEvent.setup();
        render(<Textarea placeholder="Field" maxLength={10} showCount formatNumber={tagged} />);
        expect(screen.getByText("<0>/<10>")).toBeInTheDocument();
        await user.type(screen.getByPlaceholderText("Field"), "hello");
        expect(screen.getByText("<5>/<10>")).toBeInTheDocument();
      });

      it("writes a real locale's numerals", () => {
        render(<Textarea placeholder="Field" maxLength={10} showCount defaultValue="abc" formatNumber={arabic} />);
        expect(arabic(3)).not.toBe("3");
        expect(screen.getByText(`${arabic(3)}/${arabic(10)}`)).toBeInTheDocument();
      });

      it("follows an externally-driven controlled value too", () => {
        const { rerender } = render(<Textarea placeholder="Field" maxLength={10} showCount value="hi" onChange={() => {}} formatNumber={tagged} />);
        expect(screen.getByText("<2>/<10>")).toBeInTheDocument();
        rerender(<Textarea placeholder="Field" maxLength={10} showCount value="hello" onChange={() => {}} formatNumber={tagged} />);
        expect(screen.getByText("<5>/<10>")).toBeInTheDocument();
      });

      it("leaves the plain number where it isn't display: the native limit, and the value", () => {
        render(<Textarea placeholder="Field" maxLength={10} showCount defaultValue="abc" formatNumber={arabic} />);
        const field = screen.getByPlaceholderText("Field");
        expect(field).toHaveAttribute("maxlength", "10");
        expect(field).toHaveValue("abc");
      });

      it("is never called when there is no counter, and is not passed on to the DOM element (React would warn)", () => {
        const error = vi.spyOn(console, "error").mockImplementation(() => {});
        const spy = vi.fn((n: number) => String(n));
        render(<Textarea placeholder="Field" maxLength={10} formatNumber={spy} />);
        expect(spy).not.toHaveBeenCalled();
        expect(error).not.toHaveBeenCalled();
        error.mockRestore();
      });

      it("has no accessibility violations with a locale's numerals", async () => {
        const { container } = render(<Textarea aria-label="Field" maxLength={10} showCount defaultValue="abc" formatNumber={arabic} />);
        expect((await axe(container)).violations).toHaveLength(0);
      });
    });
  });

  describe("onClear", () => {
    it("does not render a clear button when onClear is not provided", () => {
      render(<Textarea defaultValue="hello" placeholder="Comment" />);
      expect(
        screen.queryByRole("button", { name: "Clear" }),
      ).not.toBeInTheDocument();
    });

    it("shows a clear button for a non-empty uncontrolled value and hides it once cleared by typing", async () => {
      const user = userEvent.setup();
      const onClear = vi.fn();
      render(
        <Textarea
          defaultValue="hello"
          onClear={onClear}
          placeholder="Comment"
        />,
      );
      const textarea = screen.getByPlaceholderText("Comment");
      expect(
        screen.getByRole("button", { name: "Clear" }),
      ).toBeInTheDocument();

      await user.clear(textarea);
      expect(
        screen.queryByRole("button", { name: "Clear" }),
      ).not.toBeInTheDocument();
    });

    it("does not show a clear button for an empty uncontrolled value until the user types", async () => {
      const user = userEvent.setup();
      render(<Textarea onClear={() => {}} placeholder="Comment" />);
      expect(
        screen.queryByRole("button", { name: "Clear" }),
      ).not.toBeInTheDocument();

      await user.type(screen.getByPlaceholderText("Comment"), "a");
      expect(
        screen.getByRole("button", { name: "Clear" }),
      ).toBeInTheDocument();
    });

    it("calls onClear and refocuses the textarea when the clear button is clicked", async () => {
      const user = userEvent.setup();
      const onClear = vi.fn();
      render(
        <Textarea
          defaultValue="hello"
          onClear={onClear}
          placeholder="Comment"
        />,
      );
      await user.click(screen.getByRole("button", { name: "Clear" }));
      expect(onClear).toHaveBeenCalledTimes(1);
      expect(screen.getByPlaceholderText("Comment")).toHaveFocus();
    });

    it("is keyboard-activatable — Enter and Space on the focused clear button both call onClear", async () => {
      const user = userEvent.setup();
      const onClear = vi.fn();
      render(
        <Textarea
          defaultValue="hello"
          onClear={onClear}
          placeholder="Comment"
        />,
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

    it("tracks a controlled value directly, showing the clear button whenever value is non-empty", () => {
      function Controlled() {
        const [value, setValue] = useState("hello");
        return (
          <Textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onClear={() => setValue("")}
            placeholder="Comment"
          />
        );
      }
      render(<Controlled />);
      expect(
        screen.getByRole("button", { name: "Clear" }),
      ).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: "Clear" }));
      expect(
        screen.queryByRole("button", { name: "Clear" }),
      ).not.toBeInTheDocument();
    });

    it("holds the clear button's column whenever onClear is provided, whether or not the button is shown", () => {
      const { container, rerender } = render(<Textarea onClear={() => {}} placeholder="Comment" />);
      expect(container.firstElementChild).toHaveClass(hasClearClass);
      expect(container.querySelector('span[aria-hidden="true"] svg')).not.toBeNull();

      rerender(<Textarea placeholder="Comment" />);
      expect(container.firstElementChild).not.toHaveClass(hasClearClass);
      expect(container.querySelector("svg")).toBeNull();
    });
  });

  it("has no accessibility violations, plain, with an error, with a count, or with a clear button", async () => {
    const { container, rerender } = render(<Textarea aria-label="Comment" />);
    expect((await axe(container)).violations).toHaveLength(0);

    rerender(<Textarea aria-label="Comment" hasError />);
    expect((await axe(container)).violations).toHaveLength(0);

    rerender(<Textarea aria-label="Comment" showCount maxLength={100} />);
    expect((await axe(container)).violations).toHaveLength(0);

    rerender(
      <Textarea
        aria-label="Comment"
        defaultValue="hello"
        onClear={() => {}}
      />,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

describe("Textarea form reset and clear", () => {
  const resetForm = async (form: HTMLFormElement) => {
    act(() => form.reset());
    await act(() => new Promise<void>((done) => setTimeout(done)));
  };

  it("counts the restored text after a reset", async () => {
    const { container } = render(
      <form>
        <Textarea aria-label="t" defaultValue="ab" maxLength={20} showCount />
      </form>,
    );
    await userEvent.type(screen.getByRole("textbox"), "cde");
    await resetForm(container.querySelector("form")!);
    expect(screen.getByText("2/20")).toBeInTheDocument();
  });

  it("cannot be cleared while disabled, and draws no clear button while readOnly", async () => {
    const onClear = vi.fn();
    const { rerender } = render(<Textarea aria-label="t" defaultValue="ab" onClear={onClear} disabled />);
    const clear = screen.getByRole("button", { name: "Clear" });
    expect(clear).toBeDisabled();
    await userEvent.click(clear);
    expect(onClear).not.toHaveBeenCalled();

    rerender(<Textarea aria-label="t" defaultValue="ab" onClear={onClear} readOnly />);
    expect(screen.queryByRole("button", { name: "Clear" })).not.toBeInTheDocument();
  });
});

describe("Textarea: full review (2026-12-14)", () => {
  it("drops the clear button and the count after an onClear that empties the field through its ref", async () => {
    function Uncontrolled() {
      const ref = useRef<HTMLTextAreaElement>(null);
      return <Textarea ref={ref} aria-label="t" defaultValue="hello" maxLength={10} showCount onClear={() => { ref.current!.value = ""; }} />;
    }
    render(<Uncontrolled />);
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.getByText("0/10")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Clear" })).not.toBeInTheDocument();
  });

  it("names the clear button from labels, and keeps the default for an undefined one", () => {
    const { rerender } = render(<Textarea aria-label="t" defaultValue="a" onClear={() => {}} labels={{ clear: "Empty it" }} />);
    expect(screen.getByRole("button", { name: "Empty it" })).toBeInTheDocument();
    rerender(<Textarea aria-label="t" defaultValue="a" onClear={() => {}} labels={{ clear: undefined }} />);
    expect(screen.getByRole("button", { name: "Clear" })).toBeInTheDocument();
  });

  it("adds the count to the field's description, after the caller's own", () => {
    render(
      <>
        <span id="help">Help</span>
        <Textarea aria-label="t" aria-describedby="help" defaultValue="ab" maxLength={10} showCount />
      </>,
    );
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Help 2/10");
  });

  it("draws a null value as an empty field instead of throwing", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    render(<Textarea aria-label="t" value={null as unknown as string} onChange={() => {}} maxLength={10} showCount />);
    expect(screen.getByRole("textbox")).toHaveValue("");
    expect(screen.getByText("0/10")).toBeInTheDocument();
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
});
