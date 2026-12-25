import { EyeIcon, EyeSlashIcon } from "@dbm-system/icons";
import { cx, mergeDefined, mergeRefs } from "@dbm-system/utils";
import { forwardRef, useRef, useState } from "react";
import { Icon } from "../../atoms/Icon";
import { Input } from "../../atoms/Input";
import type { InputSize } from "../../atoms/Input";
import { useProvidedLabels } from "../../internal/useProvidedLabels";
import styles from "./PasswordInput.module.css";
import type { PasswordInputLabels, PasswordInputProps } from "./PasswordInput.types";

const defaultToggleLabels: Pick<PasswordInputLabels, "show" | "hide"> = { show: "Show password", hide: "Hide password" };

const toggleIconSizeForInputSize: Record<InputSize, "xs" | "sm" | "md" | "lg" | "xl"> = {
  xs: "xs",
  sm: "sm",
  md: "md",
  lg: "lg",
  xl: "xl",
};

const toggleSizeClass: Record<InputSize, string | undefined> = {
  xs: styles.toggleXs,
  sm: styles.toggleSm,
  md: styles.toggleMd,
  lg: styles.toggleLg,
  xl: styles.toggleXl,
};

/**
 * A password input with a show/hide visibility toggle, wrapping `Input`.
 * Starts masked (`type="password"`); the trailing toggle switches to
 * `type="text"` so the user can verify what they typed, without ever
 * exposing the value to anything but the DOM's own native rendering. `ref`
 * forwards to the native `<input>` element, same as `Input`'s own.
 *
 * @example
 * ```tsx
 * <PasswordInput aria-label="Password" placeholder="Enter your password" />
 * <PasswordInput aria-label="New password" hasError autoComplete="new-password" />
 * <PasswordInput aria-label="Password" value={password} onChange={(e) => setPassword(e.target.value)} onClear={() => setPassword("")} />
 * ```
 */
export const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ size = "md", disabled, labels: ownLabels, ...props }, ref) => {
    const labelOverrides = useProvidedLabels("PasswordInput", ownLabels);
    const { show, hide, clear } = mergeDefined<Partial<PasswordInputLabels> & typeof defaultToggleLabels>(defaultToggleLabels, labelOverrides);
    const [visible, setVisible] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    return (
      <Input
        ref={mergeRefs(ref, inputRef)}
        {...props}
        labels={{ clear }}
        size={size}
        disabled={disabled}
        type={visible ? "text" : "password"}
        suffix={
          <button
            type="button"
            aria-label={visible ? hide : show}
            disabled={disabled}
            className={cx(styles.toggle, toggleSizeClass[size])}
            onClick={(event) => {
              setVisible((current) => !current);
              // A press returns focus to the field, so typing carries on; a key press keeps it on the toggle, so its new name is read out and it can be pressed again.
              if (event.detail > 0) inputRef.current?.focus();
            }}
          >
            <Icon
              icon={visible ? EyeSlashIcon : EyeIcon}
              size={toggleIconSizeForInputSize[size]}
              tone="default"
            />
          </button>
        }
      />
    );
  },
);

PasswordInput.displayName = "PasswordInput";
