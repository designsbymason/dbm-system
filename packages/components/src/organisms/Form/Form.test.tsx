import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { createRef, StrictMode, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Input } from "../../atoms/Input";
import { FieldGroup } from "../../molecules/FieldGroup";
import { FormField } from "../../molecules/FormField";
import { Form, useFormController, useFormState } from "./Form";
import styles from "./Form.module.css";
import type { FormController, FormErrors, FormProps } from "./Form.types";

const shortUsername = (value: unknown) => {
  const text = String(value ?? "");
  return text && text.length < 3 ? "Use 3 or more characters" : undefined;
};

function Signup({ extra, ...props }: FormProps & { extra?: ReactNode }) {
  return (
    <Form aria-label="Sign up" {...props}>
      <FormField label="Email" name="email" required>
        {(field) => <Input {...field} type="email" />}
      </FormField>
      <FormField label="Username" name="username" validate={shortUsername}>
        {(field) => <Input {...field} />}
      </FormField>
      {extra}
      <Form.Summary />
      <Form.Actions>
        <Form.Submit>Create account</Form.Submit>
      </Form.Actions>
    </Form>
  );
}

const submit = () => userEvent.click(screen.getByRole("button", { name: "Create account" }));
const formElement = () => screen.getByRole("form", { name: "Sign up" }) as HTMLFormElement;

describe("Form", () => {
  afterEach(() => vi.restoreAllMocks());

  it("is a native form with a name, no browser validation bubbles, and the props it is given", () => {
    const ref = createRef<HTMLFormElement>();
    render(
      <Form ref={ref} aria-label="Sign up" className="mine" style={{ margin: 3 }} data-testid="form" id="f">
        <p>content</p>
      </Form>,
    );
    const form = screen.getByRole("form", { name: "Sign up" });
    expect(form.tagName).toBe("FORM");
    expect(ref.current).toBe(form);
    expect(form).toHaveAttribute("novalidate");
    expect(form).toHaveClass("mine", styles.root as string);
    expect(form).toHaveAttribute("id", "f");
    expect(form).toHaveStyle({ margin: "3px" });
    expect(form).not.toHaveAttribute("aria-busy");
  });

  it("lets the browser validate when noValidate is turned off", () => {
    render(<Form aria-label="Sign up" noValidate={false} />);
    expect(formElement()).not.toHaveAttribute("novalidate");
  });

  it("hands onSubmit what the form holds, with repeated names as arrays, the FormData and the event", async () => {
    const onSubmit = vi.fn();
    render(
      <Form aria-label="Sign up" onSubmit={onSubmit}>
        <input name="name" defaultValue="Ada" aria-label="name" />
        <input type="checkbox" name="tag" value="a" defaultChecked aria-label="a" />
        <input type="checkbox" name="tag" value="b" defaultChecked aria-label="b" />
        <button type="submit">Go</button>
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    const [values, formData, event] = onSubmit.mock.calls[0] as [Record<string, unknown>, FormData, Event];
    expect(values).toEqual({ name: "Ada", tag: ["a", "b"] });
    expect(formData.get("name")).toBe("Ada");
    expect(event.defaultPrevented).toBe(true);
  });

  it("refuses a submit with an error, shows it in the field, and does not call onSubmit", async () => {
    const onSubmit = vi.fn();
    const onInvalidSubmit = vi.fn();
    render(<Signup onSubmit={onSubmit} onInvalidSubmit={onInvalidSubmit} />);
    await submit();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onInvalidSubmit).toHaveBeenCalledTimes(1);
    expect(Object.keys(onInvalidSubmit.mock.calls[0]?.[0] as FormErrors)).toEqual(["email"]);
    const email = screen.getByRole("textbox", { name: "Email" });
    expect(email).toHaveAccessibleDescription("Fill out this field.");
    expect(email).toHaveAttribute("aria-invalid", "true");
  });

  it("moves focus to the first invalid control, in page order", async () => {
    render(<Signup onSubmit={vi.fn()} />);
    await submit();
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveFocus();

    await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "a@b.co");
    await userEvent.type(screen.getByLabelText("Username"), "x");
    await submit();
    expect(screen.getByLabelText("Username")).toHaveFocus();
    expect(screen.getByLabelText("Username")).toHaveAccessibleDescription("Use 3 or more characters");
  });

  it("leaves focus alone when focusTarget is false", async () => {
    render(<Signup onSubmit={vi.fn()} focusTarget={false} />);
    await submit();
    expect(screen.getByRole("textbox", { name: "Email" })).not.toHaveFocus();
  });

  it("runs a field's own rule with its value and every value", async () => {
    const validate = vi.fn(() => undefined);
    render(
      <Form aria-label="Sign up" onSubmit={vi.fn()}>
        <FormField label="A" name="a" validate={validate}>
          {(field) => <Input {...field} defaultValue="one" />}
        </FormField>
        <FormField label="B" name="b">
          {(field) => <Input {...field} defaultValue="two" />}
        </FormField>
        <Form.Submit>Go</Form.Submit>
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(validate).toHaveBeenCalledWith("one", { a: "one", b: "two" });
  });

  it("says what the browser's own rule says before a custom rule, for the same field", async () => {
    render(
      <Form aria-label="Sign up" onSubmit={vi.fn()}>
        <FormField label="Name" name="name" required validate={() => "custom"}>
          {(field) => <Input {...field} />}
        </FormField>
        <Form.Submit>Go</Form.Submit>
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(screen.getByRole("textbox", { name: "Name" })).not.toHaveAccessibleDescription("custom");
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveAccessibleDescription("Fill out this field.");
  });

  it("runs the form's own rule, keeping a field's own message for the same field", async () => {
    const validate = vi.fn((values: Record<string, unknown>) =>
      values.password !== values.confirm ? { confirm: "Passwords differ", username: "ignored", form: "Check the form" } : undefined,
    );
    render(
      <Form aria-label="Sign up" onSubmit={vi.fn()} validate={validate}>
        <FormField label="Password" name="password">
          {(field) => <Input {...field} defaultValue="one" />}
        </FormField>
        <FormField label="Confirm" name="confirm">
          {(field) => <Input {...field} defaultValue="two" />}
        </FormField>
        <FormField label="Username" name="username" validate={shortUsername}>
          {(field) => <Input {...field} defaultValue="x" />}
        </FormField>
        <Form.Summary />
        <Form.Submit>Go</Form.Submit>
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(screen.getByLabelText("Confirm")).toHaveAccessibleDescription("Passwords differ");
    expect(screen.getByLabelText("Username")).toHaveAccessibleDescription("Use 3 or more characters");
    // a key that matches no field is shown in the summary, unlinked
    expect(screen.getByText("Check the form")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Check the form/ })).toBeNull();
  });

  it("finds an invalid control that has no FormField, by its name, and lists it unlinked", async () => {
    render(
      <Form aria-label="Sign up" onSubmit={vi.fn()}>
        <input name="plain" required aria-label="plain" />
        <Form.Summary />
        <Form.Submit>Go</Form.Submit>
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(screen.getByLabelText("plain")).toHaveFocus();
    expect(screen.getByText("Fill out this field.")).toBeInTheDocument();
  });

  it("skips validation for a submitter marked formnovalidate", async () => {
    const onSubmit = vi.fn();
    render(
      <Form aria-label="Sign up" onSubmit={onSubmit}>
        <FormField label="Name" name="name" required>
          {(field) => <Input {...field} />}
        </FormField>
        <button type="submit" formNoValidate>
          Save draft
        </button>
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Save draft" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("leaves a valid submit to the browser when there is no onSubmit", () => {
    render(<Signup />);
    const form = formElement();
    fireEvent.change(screen.getByRole("textbox", { name: "Email" }), { target: { value: "a@b.co" } });
    fireEvent.change(screen.getByLabelText("Username"), { target: { value: "ada" } });
    // Heard after React's handlers (the document is above the root), then cancelled so jsdom doesn't try to navigate.
    let prevented: boolean | undefined;
    document.addEventListener(
      "submit",
      (event) => {
        prevented = event.defaultPrevented;
        event.preventDefault();
      },
      { once: true },
    );
    fireEvent.submit(form);
    expect(prevented).toBe(false);
  });

  it("stops an invalid submit with no onSubmit from reaching the browser", () => {
    render(<Signup />);
    expect(fireEvent.submit(formElement())).toBe(false);
  });

  describe("the summary", () => {
    it("is not there until something is wrong, then lists each problem as a link to its control", async () => {
      render(<Signup onSubmit={vi.fn()} />);
      expect(screen.queryByRole("link")).toBeNull();
      await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "a@b.co");
      await userEvent.type(screen.getByLabelText("Username"), "x");
      await submit();
      const link = screen.getByRole("link", { name: "Username: Use 3 or more characters" });
      expect(screen.getByText("There is 1 problem with this form")).toBeInTheDocument();
      await userEvent.click(screen.getByRole("textbox", { name: "Email" }));
      await userEvent.click(link);
      expect(screen.getByLabelText("Username")).toHaveFocus();
    });

    it("counts the problems and takes a title of its own", async () => {
      render(
        <Form aria-label="Sign up" onSubmit={vi.fn()}>
          <FormField label="A" name="a" required>
            {(field) => <Input {...field} />}
          </FormField>
          <FormField label="B" name="b" required>
            {(field) => <Input {...field} />}
          </FormField>
          <Form.Summary />
          <Form.Submit>Go</Form.Submit>
        </Form>,
      );
      await userEvent.click(screen.getByRole("button", { name: "Go" }));
      expect(screen.getByText("There are 2 problems with this form")).toBeInTheDocument();
    });

    it("takes focus instead of the field when focusTarget is summary", async () => {
      render(<Signup onSubmit={vi.fn()} focusTarget="summary" />);
      await submit();
      const summary = screen.getByText("There is 1 problem with this form").closest("[tabindex]");
      expect(summary).toHaveFocus();
    });

    it("renders nothing, with a warning, outside a form", () => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
      const { container } = render(<Form.Summary data-testid="lonely" />);
      expect(container).toBeEmptyDOMElement();
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("Form.Summary: rendered outside a <Form>"));
    });
  });

  it("announces the number of errors in a live region that was already in the page", async () => {
    render(<Signup onSubmit={vi.fn()} />);
    const status = screen.getByRole("status");
    expect(status).toBeEmptyDOMElement();
    await submit();
    await waitFor(() => expect(status).toHaveTextContent("1 error."));
  });

  describe("when a field is checked as it is edited", () => {
    it("waits for the first refused submit by default, then clears an error as soon as it is right", async () => {
      render(<Signup onSubmit={vi.fn()} />);
      const username = screen.getByLabelText("Username");
      await userEvent.type(username, "x");
      await userEvent.tab();
      expect(username).not.toHaveAccessibleDescription("Use 3 or more characters");

      await submit();
      expect(username).toHaveAccessibleDescription("Use 3 or more characters");
      await userEvent.type(username, "yz");
      expect(username).not.toHaveAccessibleDescription("Use 3 or more characters");
    });

    it("checks a field when focus leaves it with validateOn=blur", async () => {
      render(<Signup validateOn="blur" />);
      const username = screen.getByLabelText("Username");
      await userEvent.type(username, "x");
      expect(username).not.toHaveAccessibleDescription("Use 3 or more characters");
      await userEvent.tab();
      expect(username).toHaveAccessibleDescription("Use 3 or more characters");
    });

    it("checks a field on every edit with validateOn=change", async () => {
      render(<Signup validateOn="change" />);
      const username = screen.getByLabelText("Username");
      await userEvent.type(username, "x");
      expect(username).toHaveAccessibleDescription("Use 3 or more characters");
      await userEvent.type(username, "yz");
      expect(username).not.toHaveAccessibleDescription("Use 3 or more characters");
    });

    it("keeps the list in page order as errors come and go", async () => {
      render(<Signup onSubmit={vi.fn()} />);
      await userEvent.type(screen.getByLabelText("Username"), "x");
      await submit();
      expect(screen.getAllByRole("link").map((link) => link.textContent)).toEqual([
        expect.stringContaining("Email"),
        expect.stringContaining("Username"),
      ]);
    });
  });

  describe("errors set from outside", () => {
    it("shows them beside the form's own and over them for the same field", () => {
      render(<Signup errors={{ email: "That email is taken", username: "Reserved" }} />);
      expect(screen.getByRole("textbox", { name: "Email" })).toHaveAccessibleDescription("That email is taken");
      expect(screen.getByLabelText("Username")).toHaveAccessibleDescription("Reserved");
    });

    it("asks for the object to use instead, without a field, when the person edits it", async () => {
      const onErrorsChange = vi.fn();
      render(<Signup errors={{ email: "Taken", username: "Reserved" }} onErrorsChange={onErrorsChange} />);
      await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "a");
      expect(onErrorsChange).toHaveBeenCalledWith({ username: "Reserved" });
    });

    it("wired to state, drops the error once the field is edited, and does not loop", async () => {
      function Wired() {
        const [errors, setErrors] = useState<FormErrors>({ email: "Taken" });
        return <Signup errors={errors} onErrorsChange={setErrors} />;
      }
      render(<Wired />);
      const email = screen.getByRole("textbox", { name: "Email" });
      expect(email).toHaveAccessibleDescription("Taken");
      await userEvent.type(email, "a");
      expect(email).not.toHaveAccessibleDescription("Taken");
    });

    it("clears the form's own errors on reset, and asks for the outside ones to go too", async () => {
      const onErrorsChange = vi.fn();
      render(
        <Signup
          onSubmit={vi.fn()}
          errors={{ username: "Reserved" }}
          onErrorsChange={onErrorsChange}
          extra={<button type="reset">Reset</button>}
        />,
      );
      await submit();
      expect(screen.getByRole("textbox", { name: "Email" })).toHaveAccessibleDescription("Fill out this field.");
      await userEvent.click(screen.getByRole("button", { name: "Reset" }));
      expect(screen.getByRole("textbox", { name: "Email" })).not.toHaveAccessibleDescription("Fill out this field.");
      expect(onErrorsChange).toHaveBeenCalledWith({});
    });
  });

  describe("while onSubmit runs", () => {
    function deferred() {
      let resolve!: () => void;
      let reject!: (error: unknown) => void;
      const promise = new Promise<void>((res, rej) => {
        resolve = res;
        reject = rej;
      });
      return { promise, resolve, reject };
    }

    it("is busy, disables its fields and the submit button, and ignores a second submit", async () => {
      const gate = deferred();
      const onSubmit = vi.fn(() => gate.promise);
      render(<Signup onSubmit={onSubmit} />);
      await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "a@b.co");
      await userEvent.type(screen.getByLabelText("Username"), "ada");
      await submit();
      await waitFor(() => expect(formElement()).toHaveAttribute("aria-busy", "true"));
      expect(screen.getByLabelText("Username")).toBeDisabled();
      const button = screen.getByRole("button", { name: /Create account/ });
      // Loading, not natively disabled, so a person on it keeps their place.
      expect(button).toHaveAttribute("aria-disabled", "true");
      expect(button).toBeEnabled();

      fireEvent.submit(formElement());
      expect(onSubmit).toHaveBeenCalledTimes(1);

      await act(async () => gate.resolve());
      await waitFor(() => expect(formElement()).not.toHaveAttribute("aria-busy"));
      expect(screen.getByLabelText("Username")).toBeEnabled();
    });

    it("hands a rejection to onSubmitError and becomes usable again", async () => {
      const gate = deferred();
      const onSubmitError = vi.fn();
      render(<Signup onSubmit={() => gate.promise} onSubmitError={onSubmitError} />);
      await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "a@b.co");
      await userEvent.type(screen.getByLabelText("Username"), "ada");
      await submit();
      const failure = new Error("nope");
      await act(async () => gate.reject(failure));
      await waitFor(() => expect(onSubmitError).toHaveBeenCalledWith(failure));
      await waitFor(() => expect(formElement()).not.toHaveAttribute("aria-busy"));
    });

    it("gives focus back to where it was once it finishes, if nothing else has it", async () => {
      const gate = deferred();
      render(<Signup onSubmit={() => gate.promise} />);
      const username = screen.getByLabelText("Username");
      await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "a@b.co");
      await userEvent.type(username, "ada{Enter}");
      await waitFor(() => expect(formElement()).toHaveAttribute("aria-busy", "true"));
      await act(async () => gate.resolve());
      await waitFor(() => expect(formElement()).not.toHaveAttribute("aria-busy"));
      expect(username).toHaveFocus();
    });

    it("does not set state after it has been unmounted", async () => {
      const gate = deferred();
      const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
      const view = render(<Signup onSubmit={() => gate.promise} />);
      await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "a@b.co");
      await userEvent.type(screen.getByLabelText("Username"), "ada");
      await submit();
      view.unmount();
      await act(async () => gate.resolve());
      expect(error).not.toHaveBeenCalled();
    });
  });

  describe("disabled", () => {
    it("disables every FormField inside and does nothing on submit", async () => {
      const onSubmit = vi.fn();
      render(<Signup disabled onSubmit={onSubmit} />);
      expect(screen.getByLabelText("Username")).toBeDisabled();
      expect(screen.getByRole("button", { name: "Create account" })).toBeDisabled();
      expect(fireEvent.submit(formElement())).toBe(false);
      expect(onSubmit).not.toHaveBeenCalled();
    });

    it("is merged with a surrounding FieldGroup rather than replacing it", () => {
      render(
        <FieldGroup legend="Outer" disabled>
          <Form aria-label="Inner">
            <FormField label="Name" name="name">
              {(field) => <Input {...field} />}
            </FormField>
          </Form>
        </FieldGroup>,
      );
      expect(screen.getByRole("textbox", { name: "Name" })).toBeDisabled();
    });
  });

  it("hands its size to the fields and, through them, their controls; a field's own size wins", () => {
    render(
      <Form aria-label="Sizes" size="lg">
        <FormField label="Inherits" name="a">
          {(field) => <Input {...field} data-testid="a" />}
        </FormField>
        <FormField label="Own" name="b" size="sm">
          {(field) => <Input {...field} data-testid="b" />}
        </FormField>
      </Form>,
    );
    const heights = ["a", "b"].map((id) => screen.getByTestId(id).parentElement?.className);
    expect(heights[0]).not.toBe(heights[1]);
  });

  it("hands each control the name its field was given, and a FormField on its own is unchanged", () => {
    render(
      <>
        <FormField label="Named" name="who">
          {(field) => <Input {...field} />}
        </FormField>
        <FormField label="Plain">{(field) => <Input {...field} />}</FormField>
      </>,
    );
    expect(screen.getByLabelText("Named")).toHaveAttribute("name", "who");
    expect(screen.getByLabelText("Plain")).not.toHaveAttribute("name");
  });

  it("ignores a submit that came from a form portaled inside it", async () => {
    const outer = vi.fn();
    const inner = vi.fn();
    render(
      <Form aria-label="Outer" onSubmit={outer}>
        <FormField label="Outer field" name="o" required>
          {(field) => <Input {...field} />}
        </FormField>
        {createPortal(
          <Form aria-label="Inner" onSubmit={inner}>
            <FormField label="Inner field" name="i">
              {(field) => <Input {...field} defaultValue="v" />}
            </FormField>
            <Form.Submit>Inner go</Form.Submit>
          </Form>,
          document.body,
        )}
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Inner go" }));
    expect(inner).toHaveBeenCalledTimes(1);
    expect(outer).not.toHaveBeenCalled();
    // and the outer form's own required field was not marked invalid by it
    expect(screen.getByRole("textbox", { name: "Outer field" })).not.toHaveAttribute("aria-invalid", "true");
  });

  it("warns once about a field name no control is submitted under", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    render(
      <Form aria-label="Sign up" onSubmit={vi.fn()}>
        <FormField label="Orphan" name="orphan-field">
          {(field) => <Input id={field.id} aria-labelledby={field["aria-labelledby"]} />}
        </FormField>
        <Form.Submit>Go</Form.Submit>
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    const calls = warn.mock.calls.filter(([text]) => String(text).includes("orphan-field"));
    expect(calls).toHaveLength(1);
  });

  it("keeps its own computed attributes whatever a same-named prop says", () => {
    render(<Form aria-label="Sign up" aria-busy="true" />);
    // `aria-busy` is the form's to compute: idle is "not busy", not whatever the caller wrote
    expect(formElement()).not.toHaveAttribute("aria-busy");
  });

  it("calls the caller's own onChange, onBlur and onReset as well", async () => {
    const onChange = vi.fn();
    const onBlur = vi.fn();
    const onReset = vi.fn();
    render(
      <Form aria-label="Sign up" onChange={onChange} onBlur={onBlur} onReset={onReset}>
        <input aria-label="x" name="x" />
        <button type="reset">Reset</button>
      </Form>,
    );
    await userEvent.type(screen.getByLabelText("x"), "a");
    await userEvent.tab();
    await userEvent.click(screen.getByRole("button", { name: "Reset" }));
    expect(onChange).toHaveBeenCalled();
    expect(onBlur).toHaveBeenCalled();
    expect(onReset).toHaveBeenCalled();
  });

  it("writes its own text with a labels object, ignores an undefined entry, and uses formatNumber for counts", async () => {
    render(
      <Form
        aria-label="Sign up"
        onSubmit={vi.fn()}
        labels={{ summaryTitle: undefined, errorCount: (count) => `Fix ${count}` }}
        formatNumber={(value) => `#${value}`}
      >
        <FormField label="A" name="a" required>
          {(field) => <Input {...field} />}
        </FormField>
        <FormField label="B" name="b" required>
          {(field) => <Input {...field} />}
        </FormField>
        <Form.Summary />
        <Form.Submit>Go</Form.Submit>
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(screen.getByText("There are #2 problems with this form")).toBeInTheDocument();
  });

  it("survives StrictMode: registers, refuses, and submits", async () => {
    const onSubmit = vi.fn();
    render(
      <StrictMode>
        <Signup onSubmit={onSubmit} />
      </StrictMode>,
    );
    await submit();
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveFocus();
    await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "a@b.co");
    await userEvent.type(screen.getByLabelText("Username"), "ada");
    await submit();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  describe("Form.Actions and Form.Submit", () => {
    it("align the row and make a submit button", () => {
      render(
        <Form aria-label="Sign up">
          <Form.Actions align="end" data-testid="actions">
            <Form.Submit>Save</Form.Submit>
          </Form.Actions>
        </Form>,
      );
      expect(screen.getByTestId("actions")).toHaveClass(styles.alignEnd as string);
      expect(screen.getByRole("button", { name: "Save" })).toHaveAttribute("type", "submit");
    });

    it("Form.Submit works outside a form as a plain submit button", () => {
      render(<Form.Submit>Alone</Form.Submit>);
      expect(screen.getByRole("button", { name: "Alone" })).toHaveAttribute("type", "submit");
    });

    it("Form.Submit lets isLoading and disabled be set by hand", () => {
      render(<Form.Submit isLoading loadingText="Saving…">Save</Form.Submit>);
      expect(screen.getByRole("button", { name: "Saving…" })).toHaveAttribute("aria-disabled", "true");
    });
  });

  describe("accessibility", () => {
    it("has no violations when valid, invalid with a summary, and busy", async () => {
      const gate = new Promise<void>(() => undefined);
      const { container, rerender } = render(<Signup onSubmit={() => gate} />);
      expect(await axe(container)).toHaveNoViolations();

      await submit();
      expect(await axe(container)).toHaveNoViolations();

      rerender(<Signup onSubmit={() => gate} disabled />);
      expect(await axe(container)).toHaveNoViolations();
    });

    it("announces a refused submit once, from a region that was there before", async () => {
      render(<Signup onSubmit={vi.fn()} />);
      const status = within(formElement()).getByRole("status");
      await submit();
      await waitFor(() => expect(status).toHaveTextContent("1 error."));
      await waitFor(() => expect(status).toBeEmptyDOMElement(), { timeout: 3000 });
    });
  });
});

describe("Form, the page's own words for the browser's rules", () => {
  afterEach(() => vi.restoreAllMocks());

  function Field(props: { inputProps: Record<string, unknown>; label?: string }) {
    return (
      <FormField label={props.label ?? "Field"} name="f">
        {(field) => <Input {...field} {...props.inputProps} />}
      </FormField>
    );
  }
  const refused = async (ui: ReactNode, formProps: Partial<FormProps> = {}) => {
    render(
      <Form aria-label="F" onSubmit={vi.fn()} {...formProps}>
        {ui}
        <Form.Submit>Go</Form.Submit>
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
  };

  it("says a required control is empty in its own words, not the browser's", async () => {
    await refused(<Field inputProps={{ required: true }} />);
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Fill out this field.");
  });

  it("says what kind of value was wanted", async () => {
    await refused(<Field inputProps={{ type: "email", defaultValue: "nope" }} />);
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Enter an email address.");
  });

  it("says a pattern, a minimum length and a range in the page's words, with the numbers through formatNumber", async () => {
    render(
      <Form aria-label="F" onSubmit={vi.fn()} formatNumber={(value) => `<${value}>`}>
        <FormField label="Code" name="code">
          {(field) => <Input {...field} pattern="[0-9]+" defaultValue="abc" />}
        </FormField>
        <FormField label="Age" name="age">
          {(field) => <Input {...field} type="number" min={18} defaultValue="5" />}
        </FormField>
        <Form.Submit>Go</Form.Submit>
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    expect(screen.getByRole("textbox", { name: "Code" })).toHaveAccessibleDescription("Use the format that was asked for.");
    expect(screen.getByRole("spinbutton", { name: "Age" })).toHaveAccessibleDescription("Choose <18> or more.");
  });

  it("uses the labels it is given for each way a value can be wrong, ignoring an undefined entry", async () => {
    await refused(<Field inputProps={{ required: true }} />, {
      labels: { valueMissing: "Remplissez ce champ.", typeMismatch: undefined },
    });
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Remplissez ce champ.");
  });

  it("keeps a message the control wrote itself", async () => {
    function Custom() {
      return (
        <FormField label="Time" name="t">
          {(field) => (
            <input
              id={field.id}
              name={field.name}
              aria-labelledby={field["aria-labelledby"]}
              aria-describedby={field["aria-describedby"]}
              ref={(node) => node?.setCustomValidity("Pick a time in the future")}
            />
          )}
        </FormField>
      );
    }
    await refused(<Custom />);
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Pick a time in the future");
  });
});

describe("Form, rules that ask something", () => {
  afterEach(() => vi.restoreAllMocks());

  function deferred<T>() {
    let resolve!: (value: T) => void;
    let reject!: (error: unknown) => void;
    const promise = new Promise<T>((res, rej) => {
      resolve = res;
      reject = rej;
    });
    return { promise, resolve, reject };
  }

  function Asking({ rule, ...props }: FormProps & { rule: (value: unknown) => PromiseLike<React.ReactNode> }) {
    return (
      <Form aria-label="F" {...props}>
        <FormField label="Name" name="name" validate={rule}>
          {(field) => <Input {...field} defaultValue="ada" />}
        </FormField>
        <Form.Submit>Go</Form.Submit>
      </Form>
    );
  }

  it("holds the submit until the answer is in, then refuses on a message", async () => {
    const gate = deferred<string | undefined>();
    const onSubmit = vi.fn();
    render(<Asking rule={() => gate.promise} onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    await waitFor(() => expect(screen.getByRole("form", { name: "F" })).toHaveAttribute("aria-busy", "true"));
    expect(screen.getByRole("textbox", { name: "Name" })).toBeEnabled();
    expect(onSubmit).not.toHaveBeenCalled();

    await act(async () => gate.resolve("That name is taken"));
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Name" })).toHaveAccessibleDescription("That name is taken"));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole("form", { name: "F" })).not.toHaveAttribute("aria-busy");
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus();
  });

  it("calls onSubmit once the answer is no message, and ignores a second submit meanwhile", async () => {
    const gate = deferred<undefined>();
    const onSubmit = vi.fn();
    render(<Asking rule={() => gate.promise} onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    fireEvent.submit(screen.getByRole("form", { name: "F" }));
    await act(async () => gate.resolve(undefined));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({ name: "ada" });
  });

  it("shows a field as not checked when its rule rejects, and says so in development", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    render(<Asking rule={() => Promise.reject(new Error("network"))} onSubmit={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Name" })).toHaveAccessibleDescription("This couldn't be checked. Try again."),
    );
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("a validation rule threw or rejected"), expect.any(Error));
  });

  it("lets the browser send a valid form after waiting, when there is no onSubmit", async () => {
    const gate = deferred<undefined>();
    render(<Asking rule={() => gate.promise} />);
    const form = screen.getByRole("form", { name: "F" }) as HTMLFormElement;
    // jsdom has no navigation: stop the re-sent submit there, having seen it reach the document uncancelled.
    const seen: boolean[] = [];
    document.addEventListener("submit", (event) => {
      seen.push(event.defaultPrevented);
      event.preventDefault();
    });
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    await act(async () => gate.resolve(undefined));
    await waitFor(() => expect(seen).toContain(false));
    expect(form).not.toHaveAttribute("aria-busy");
  });

  it("checks one field as it is edited, marks it busy, and drops an answer an edit has made old", async () => {
    const first = deferred<string>();
    const second = deferred<string | undefined>();
    const rule = vi.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    render(
      <Form aria-label="F" validateOn="change">
        <FormField label="Name" name="name" validate={rule} data-testid="field">
          {(field) => <Input {...field} />}
        </FormField>
      </Form>,
    );
    const input = screen.getByRole("textbox", { name: "Name" });
    await userEvent.type(input, "a");
    expect(screen.getByTestId("field")).toHaveAttribute("aria-busy", "true");
    await userEvent.type(input, "b");
    // the answer to the first check arrives after the second was asked for: it is dropped
    await act(async () => first.resolve("old answer"));
    expect(input).not.toHaveAccessibleDescription("old answer");
    expect(screen.getByTestId("field")).toHaveAttribute("aria-busy", "true");
    await act(async () => second.resolve("That name is taken"));
    await waitFor(() => expect(input).toHaveAccessibleDescription("That name is taken"));
    expect(screen.getByTestId("field")).not.toHaveAttribute("aria-busy");
  });

  it("runs the form's own rule when it returns a promise", async () => {
    const onSubmit = vi.fn();
    render(
      <Form aria-label="F" onSubmit={onSubmit} validate={async () => ({ name: "Not allowed" })}>
        <FormField label="Name" name="name">
          {(field) => <Input {...field} />}
        </FormField>
        <Form.Submit>Go</Form.Submit>
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Name" })).toHaveAccessibleDescription("Not allowed"));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("shows Form.Submit as loading while it waits", async () => {
    const gate = deferred<undefined>();
    render(<Asking rule={() => gate.promise} onSubmit={vi.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    await waitFor(() => expect(screen.getByRole("button", { name: /Go/ })).toHaveAttribute("aria-disabled", "true"));
    await act(async () => gate.resolve(undefined));
  });
});

describe("Form.Error", () => {
  afterEach(() => vi.restoreAllMocks());

  it("shows nothing until the form has an error, and then the message, announced", () => {
    const { rerender } = render(
      <Form aria-label="F">
        <Form.Error />
      </Form>,
    );
    expect(screen.queryByRole("alert")).toBeNull();
    rerender(
      <Form aria-label="F" error="We couldn't reach the server">
        <Form.Error />
      </Form>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("We couldn't reach the server");
  });

  it("writes the submit-failed and could-not-check sentences from the labels it is given", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { unmount } = render(
      <Form aria-label="F" onSubmit={vi.fn().mockRejectedValue(new Error("nope"))} labels={{ submitFailed: "x-submitFailed" }}>
        <Form.Error />
        <Form.Submit>Go</Form.Submit>
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("x-submitFailed"));
    unmount();
    render(
      <Form aria-label="F" onSubmit={vi.fn()} labels={{ validationFailed: "x-validationFailed" }}>
        <FormField label="Name" name="name" validate={() => Promise.reject(new Error("network"))}>
          {(field) => <Input {...field} defaultValue="ada" />}
        </FormField>
        <Form.Submit>Go</Form.Submit>
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Name" })).toHaveAccessibleDescription("x-validationFailed"));
  });

  it("shows the fallback after a rejected onSubmit, hands the rejection on, and clears on the next submit", async () => {
    const failure = new Error("nope");
    const onSubmit = vi.fn().mockRejectedValueOnce(failure).mockResolvedValueOnce(undefined);
    const onSubmitError = vi.fn();
    render(
      <Form aria-label="F" onSubmit={onSubmit} onSubmitError={onSubmitError}>
        <Form.Error />
        <Form.Submit>Go</Form.Submit>
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong"));
    expect(onSubmitError).toHaveBeenCalledWith(failure);
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
  });

  it("is where a rejection is handled when there is no onSubmitError", async () => {
    render(
      <Form aria-label="F" onSubmit={() => Promise.reject(new Error("nope"))}>
        <Form.Error>Custom words</Form.Error>
        <Form.Submit>Go</Form.Submit>
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Custom words"));
  });

  it("renders nothing, with a warning, outside a form", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { container } = render(<Form.Error />);
    expect(container).toBeEmptyDOMElement();
    await waitFor(() => expect(warn).toHaveBeenCalledWith(expect.stringContaining("Form.Error: rendered outside a <Form>")));
  });
});

describe("Form's controller and state", () => {
  afterEach(() => vi.restoreAllMocks());

  function Probe({ onController }: { onController: (controller: FormController) => void }) {
    const controller = useFormController();
    onController(controller);
    return null;
  }

  function Harness(props: FormProps & { controllerRef: React.Ref<FormController> }) {
    return (
      <Form aria-label="F" {...props}>
        <FormField label="Email" name="email" required>
          {(field) => <Input {...field} type="email" />}
        </FormField>
        <FormField label="Name" name="name">
          {(field) => <Input {...field} />}
        </FormField>
      </Form>
    );
  }

  it("hands one object through controllerRef, with the form element", async () => {
    const ref = createRef<FormController>();
    render(<Harness controllerRef={ref} />);
    const controller = ref.current as FormController;
    expect(controller.form).toBe(screen.getByRole("form", { name: "F" }));
    // the same object after a re-render
    await userEvent.type(screen.getByRole("textbox", { name: "Name" }), "a");
    expect(ref.current).toBe(controller);
  });

  it("validate() shows the errors, focuses the first, and resolves to whether the form is valid", async () => {
    const ref = createRef<FormController>();
    const onSubmit = vi.fn();
    render(<Harness controllerRef={ref} onSubmit={onSubmit} />);
    let valid: boolean | undefined;
    await act(async () => {
      valid = await ref.current?.validate();
    });
    expect(valid).toBe(false);
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveAccessibleDescription("Fill out this field.");
    await waitFor(() => expect(screen.getByRole("textbox", { name: "Email" })).toHaveFocus());
    expect(onSubmit).not.toHaveBeenCalled();

    await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "a@b.co");
    await act(async () => {
      valid = await ref.current?.validate();
    });
    expect(valid).toBe(true);
    expect(screen.getByRole("textbox", { name: "Email" })).not.toHaveAccessibleDescription("Fill out this field.");
  });

  it("submit() runs the checks and onSubmit, as a button does", async () => {
    const ref = createRef<FormController>();
    const onSubmit = vi.fn();
    render(<Harness controllerRef={ref} onSubmit={onSubmit} />);
    await userEvent.type(screen.getByRole("textbox", { name: "Email" }), "a@b.co");
    act(() => ref.current?.submit());
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
  });

  it("setErrors() shows messages by name, focusField() focuses, clearErrors() takes the form's own away", async () => {
    const ref = createRef<FormController>();
    render(<Harness controllerRef={ref} />);
    act(() => ref.current?.setErrors({ name: "Reserved" }));
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveAccessibleDescription("Reserved");
    act(() => ref.current?.focusField("name"));
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus();
    act(() => ref.current?.clearErrors());
    expect(screen.getByRole("textbox", { name: "Name" })).not.toHaveAccessibleDescription("Reserved");
  });

  it("reset() clears the controls and the form's own errors", async () => {
    const ref = createRef<FormController>();
    render(<Harness controllerRef={ref} />);
    await userEvent.type(screen.getByRole("textbox", { name: "Name" }), "ada");
    act(() => ref.current?.setErrors({ name: "Reserved" }));
    act(() => ref.current?.reset());
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveValue("");
    expect(screen.getByRole("textbox", { name: "Name" })).not.toHaveAccessibleDescription("Reserved");
  });

  it("useFormController() returns the same object inside the form", () => {
    const ref = createRef<FormController>();
    let inside: FormController | undefined;
    render(
      <Form aria-label="F" controllerRef={ref}>
        <Probe onController={(controller) => (inside = controller)} />
      </Form>,
    );
    expect(inside).toBe(ref.current);
  });

  it("useFormState() reports what the form is doing, and an idle form outside one", async () => {
    function Status() {
      const state = useFormState();
      return <p>{`pending:${state.pending} errors:${Object.keys(state.errors).length}`}</p>;
    }
    const { unmount } = render(<Status />);
    expect(screen.getByText("pending:false errors:0")).toBeInTheDocument();
    unmount();

    let release!: () => void;
    render(
      <Form aria-label="F" onSubmit={() => new Promise<void>((resolve) => (release = resolve))}>
        <Status />
        <Form.Submit>Go</Form.Submit>
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    await waitFor(() => expect(screen.getByText("pending:true errors:0")).toBeInTheDocument());
    await act(async () => release());
    await waitFor(() => expect(screen.getByText("pending:false errors:0")).toBeInTheDocument());
  });

  it("does nothing outside a form, with a warning", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    let outside: FormController | undefined;
    render(<Probe onController={(controller) => (outside = controller)} />);
    expect(outside?.form).toBeNull();
    await expect(outside?.validate()).resolves.toBe(true);
    await waitFor(() => expect(warn).toHaveBeenCalledWith(expect.stringContaining("useFormController: called outside")));
  });
});

describe("Form's required-fields legend", () => {
  const withFields = (props: FormProps, required = true) => (
    <Form aria-label="F" {...props}>
      <FormField label="Name" name="name" required={required}>
        {(field) => <Input {...field} />}
      </FormField>
    </Form>
  );

  it("is not drawn by default, even with a required field", () => {
    render(withFields({}));
    expect(screen.queryByText("Required fields")).toBeNull();
  });

  it("explains the asterisk above the fields, hiding the mark itself from assistive technology", async () => {
    render(withFields({ requiredLegend: true }));
    const legend = await screen.findByText("Required fields");
    const paragraph = legend.closest("p") as HTMLElement;
    expect(paragraph.querySelector('[aria-hidden="true"]')).toHaveTextContent("*");
    // before the first field in the page
    const field = screen.getByRole("textbox", { name: "Name" });
    expect(paragraph.compareDocumentPosition(field) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("shows only while a field is required, and goes when none is", async () => {
    const { rerender } = render(withFields({ requiredLegend: true }, false));
    expect(screen.queryByText("Required fields")).toBeNull();
    rerender(withFields({ requiredLegend: true }, true));
    expect(await screen.findByText("Required fields")).toBeInTheDocument();
    rerender(withFields({ requiredLegend: true }, false));
    await waitFor(() => expect(screen.queryByText("Required fields")).toBeNull());
  });

  it("writes content of its own as it is, and the label from labels", async () => {
    const { rerender } = render(withFields({ requiredLegend: "Everything here is needed." }));
    expect(await screen.findByText("Everything here is needed.")).toBeInTheDocument();
    rerender(withFields({ requiredLegend: true, labels: { requiredLegend: "Champs obligatoires" } }));
    expect(await screen.findByText("Champs obligatoires")).toBeInTheDocument();
  });
});

describe("Form, hardening", () => {
  afterEach(() => vi.restoreAllMocks());

  it("does not leave validation switched off when a re-sent submit is refused by the browser", async () => {
    // A browser that refuses the re-send fires no submit event, so nothing clears the form's bypass flag.
    vi.spyOn(HTMLFormElement.prototype, "requestSubmit").mockImplementation(() => undefined);
    render(
      <Form aria-label="F" noValidate={false}>
        <FormField label="Name" name="name" validate={() => Promise.resolve(undefined)}>
          {(field) => <Input {...field} defaultValue="ada" />}
        </FormField>
        <FormField label="City" name="city" required>
          {(field) => <Input {...field} defaultValue="Leeds" />}
        </FormField>
        <Form.Submit>Go</Form.Submit>
      </Form>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Go" }));
    await waitFor(() => expect(screen.getByRole("form", { name: "F" })).not.toHaveAttribute("aria-busy"));

    // the person empties a required field and submits again: it must be checked, and refused
    await userEvent.clear(screen.getByRole("textbox", { name: "City" }));
    // (a click would stop at the browser's own validation, which this form turned back on; the event is the form's)
    fireEvent.submit(screen.getByRole("form", { name: "F" }));
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "City" })).toHaveAccessibleDescription("Fill out this field."),
    );
  });

  it("names the summary as a group by its heading, so focus on it is announced", async () => {
    render(<Signup onSubmit={vi.fn()} focusTarget="summary" />);
    await submit();
    const group = screen.getByRole("group", { name: "There is 1 problem with this form" });
    expect(group).toHaveFocus();
    expect(group).toHaveAttribute("tabindex", "-1");
  });

  it("passes target and encType through to the form", () => {
    render(<Form aria-label="Upload" target="_blank" encType="multipart/form-data" method="post" />);
    expect(formElementByName("Upload")).toHaveAttribute("target", "_blank");
    expect(formElementByName("Upload")).toHaveAttribute("enctype", "multipart/form-data");
  });

  it("is disabled inside a disabled form drawn around it, however it got there", () => {
    render(
      <Form aria-label="Outer" disabled>
        {createPortal(
          <Form aria-label="Inner">
            <FormField label="Inner field" name="i">
              {(field) => <Input {...field} />}
            </FormField>
          </Form>,
          document.body,
        )}
      </Form>,
    );
    expect(screen.getByRole("textbox", { name: "Inner field" })).toBeDisabled();
  });

  it("keeps the legend up while a field re-registers on every keystroke with a new rule", async () => {
    // The legend's "is anything required" answer is only set when it changes, so an inline `validate` (a new
    // function on every parent render) neither flickers it nor costs the form a render of its own.
    function Parent() {
      const [value, setValue] = useState("");
      return (
        <Form aria-label="F" requiredLegend>
          <FormField label="Name" name="name" required validate={(v) => (v ? undefined : "x")}>
            {(field) => <Input {...field} value={value} onChange={(event) => setValue(event.target.value)} />}
          </FormField>
        </Form>
      );
    }
    render(<Parent />);
    expect(await screen.findByText("Required fields")).toBeInTheDocument();
    await userEvent.type(screen.getByRole("textbox", { name: "Name" }), "abc");
    expect(screen.getByText("Required fields")).toBeInTheDocument();
  });
});

function formElementByName(name: string) {
  return screen.getByRole("form", { name });
}

