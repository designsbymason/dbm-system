import { forwardRef } from "react";
import { Button } from "../../atoms/Button";
import { useForm } from "../../internal/formContext";
import type { FormSubmitProps } from "./Form.types";

/**
 * The form's submit button: a `Button` with `type="submit"` that shows its loading state while the form's
 * `onSubmit` is running or a rule is being waited for, and is disabled while the form is (while it saves, the
 * loading button keeps keyboard focus). Takes every other `Button` prop.
 *
 * @example
 * ```tsx
 * <Form.Submit loadingText="Saving…">Save</Form.Submit>
 * ```
 */
export const FormSubmit = forwardRef<HTMLButtonElement, FormSubmitProps>(
  ({ isLoading, disabled, ...props }, ref) => {
    const form = useForm();
    const loading = isLoading ?? Boolean(form?.pending || form?.validating);
    // The form is disabled while it saves. A button that says it is loading already ignores presses, and natively
    // disabling it would drop keyboard focus.
    const formDisabled = form?.disabled && !(form.pending && loading);
    return (
      <Button
        {...props}
        ref={ref}
        type="submit"
        isLoading={loading}
        disabled={disabled || formDisabled}
      />
    );
  },
);
FormSubmit.displayName = "Form.Submit";
