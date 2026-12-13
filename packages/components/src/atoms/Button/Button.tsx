import { cx } from "@dbm-system/utils";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { forwardRef, useRef } from "react";
import type { ReactNode } from "react";
import { Icon } from "../Icon";
import type { IconTone } from "../Icon";
import styles from "./Button.module.css";
import type { ButtonProps, ButtonSize, ButtonVariant } from "./Button.types";
import { useButtonGroup } from "./buttonGroupContext";
import { unavailableHandlers } from "./unavailable";

const variantClass: Record<ButtonVariant, string | undefined> = {
  primary: styles.variantPrimary,
  secondary: styles.variantSecondary,
  tertiary: styles.variantTertiary,
  ghost: styles.variantGhost,
  destructive: styles.variantDestructive,
};

// Every variant's icon gets its own explicit tone rather than ever relying
// on `currentColor` inheritance from its label — `text.*` tokens are for
// text, not icons, so even where a variant's label color would otherwise
// produce the "right" icon color as an inheritance side effect (e.g.
// `secondary`/`tertiary`/`ghost`'s shared text.brand/icon.brand pairing),
// making it explicit keeps the two concerns independently adjustable and
// documents the intent directly instead of leaning on a CSS accident.
const iconToneForVariant: Record<ButtonVariant, IconTone> = {
  primary: "on-brand",
  secondary: "brand",
  tertiary: "brand",
  ghost: "brand",
  destructive: "on-danger",
};

// The neutral tone's icons: the `primary` fill is `bg.neutral`, so its icon is `on-neutral`; the rest sit on the surface or a pale
// neutral tint, in the default icon colour.
const iconToneForNeutralVariant: Record<ButtonVariant, IconTone> = {
  primary: "on-neutral",
  secondary: "default",
  tertiary: "default",
  ghost: "default",
  destructive: "on-danger",
};

const sizeClass: Record<ButtonSize, string | undefined> = {
  xs: styles.sizeXs,
  sm: styles.sizeSm,
  md: styles.sizeMd,
  lg: styles.sizeLg,
  xl: styles.sizeXl,
};

const iconSizeForButtonSize: Record<ButtonSize, "xs" | "sm" | "md"> = {
  xs: "xs",
  sm: "xs",
  md: "sm",
  lg: "sm",
  xl: "md",
};

/**
 * The primary interactive action element. Five variants (`primary` is the
 * default, high-emphasis action; `destructive` for irreversible/dangerous
 * actions), five sizes, optional leading/trailing icons, a loading state
 * with an optional `loadingText`, `fullWidth` for stretching to the
 * container, and `asChild` for composing with other elements (e.g. a
 * router link styled as a button).
 *
 * @example
 * ```tsx
 * <Button>Save</Button>
 * <Button variant="destructive" leadingIcon={TrashIcon}>Delete</Button>
 * <Button isLoading loadingText="Saving…">Save</Button>
 * <Button fullWidth>Continue</Button>
 * <Button rounded>Get started</Button>
 * <Button asChild><a href="/next">Continue</a></Button>
 * ```
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant: variantProp,
      tone: toneProp,
      size: sizeProp,
      rounded: roundedProp,
      leadingIcon,
      trailingIcon,
      isLoading = false,
      loadingText,
      asChild = false,
      fullWidth = false,
      disabled,
      className,
      children,
      type = "button",
      onClick,
      onClickCapture,
      onAuxClickCapture,
      onPointerDownCapture,
      onKeyDownCapture,
      ...props
    },
    ref,
  ) => {
    const Component = asChild ? Slot : "button";
    // Inside a `ButtonGroup` its variant, size and rounded are defaults for this button (its own props win), and
    // a disabled group disables it. Outside one `group` is `null` and nothing here changes.
    const group = useButtonGroup();
    const variant = variantProp ?? group?.variant ?? "primary";
    // `destructive` is always danger-coloured, so the tone (its own or the group's) has no effect on it.
    const neutral = (toneProp ?? group?.tone ?? "brand") === "neutral" && variant !== "destructive";
    const size = sizeProp ?? group?.size ?? "md";
    const rounded = roundedProp ?? group?.rounded ?? false;
    const iconSize = iconSizeForButtonSize[size];
    const iconTone = (neutral ? iconToneForNeutralVariant : iconToneForVariant)[variant];
    // `||`, not `??`: an explicit `disabled={false}` must not win over a disabled group.
    const nativeDisabled = Boolean(disabled || group?.disabled);
    // Unavailable without the native attribute: a slotted element can't take one, and a button that starts `isLoading`
    // under the keyboard has to keep focus. Either says `aria-disabled` and ignores presses (ADR-0271).
    const softDisabled = asChild ? nativeDisabled || isLoading : isLoading && !nativeDisabled;
    // In `asChild` mode the label is the slotted element's own content, regardless of `loadingText`; the icons and the
    // spinner are still drawn, inside that element (see the render below).
    const effectiveLabel = !asChild && isLoading ? loadingText || children : children;

    const hasWarnedNoAccessibleNameRef = useRef(false);
    if (process.env.NODE_ENV !== "production") {
      if (
        !effectiveLabel &&
        !props["aria-label"] &&
        !props["aria-labelledby"] &&
        !hasWarnedNoAccessibleNameRef.current
      ) {
        hasWarnedNoAccessibleNameRef.current = true;
        console.warn(
          "Button: no accessible name — pass visible text as `children`, or `aria-label`/`aria-labelledby`, so assistive tech has something to announce. An icon-only button with no label is invisible to screen reader users.",
        );
      }
    }

    const spinner = <span className={styles.spinner} />;
    const icon = (source: typeof leadingIcon) => source && <Icon icon={source} size={iconSize} tone={iconTone} />;
    // The spinner where an icon goes: the icon's own box, so nothing around it moves.
    const slot = (content: ReactNode) => (
      <span className={styles.slot} aria-hidden="true">
        {content}
      </span>
    );
    const row = (label: ReactNode) => (
      <>
        {icon(leadingIcon)}
        {label}
        {icon(trailingIcon)}
      </>
    );

    // Loading never changes the button's size.
    const decorate = (label: ReactNode): ReactNode => {
      // With its own loading text the two forms are stacked in one cell, so the button is always as wide as the wider.
      // The hidden one stays out of the name and, at rest, out of the text (the stylesheet writes it from `data-text`).
      if (!asChild && loadingText) {
        return (
          <span className={styles.stack}>
            <span className={cx(styles.layer, isLoading && styles.reserved)} aria-hidden={isLoading || undefined}>
              {row(children)}
            </span>
            <span className={cx(styles.layer, !isLoading && styles.reserved)} aria-hidden={!isLoading || undefined}>
              {slot(isLoading && spinner)}
              {isLoading ? loadingText : <span className={styles.sizer} data-text={loadingText} />}
            </span>
          </span>
        );
      }
      if (!isLoading) return row(label);
      if (leadingIcon) {
        return (
          <>
            {slot(spinner)}
            {label}
            {trailingIcon && <span className={cx(styles.slot, styles.reserved)}>{icon(trailingIcon)}</span>}
          </>
        );
      }
      if (trailingIcon) {
        return (
          <>
            {label}
            {slot(spinner)}
          </>
        );
      }
      // No icon to take the place of: the spinner sits over the label, which stays the button's name.
      return (
        <span className={styles.stack}>
          <span className={cx(styles.layer, styles.covered)}>{label}</span>
          <span className={styles.layer} aria-hidden="true">
            {spinner}
          </span>
        </span>
      );
    };

    return (
      <Component
        ref={ref}
        {...props}
        // These are always applied last (after `...props`) so they can
        // never be silently overridden by a same-named prop the caller
        // passes — including `aria-disabled`/`aria-busy`, which
        // TypeScript's JSX checker permits on any component regardless of
        // whether they're declared in its prop type (found and fixed on
        // Skeleton/ProgressBar/ProgressCircle/Spinner first — the same
        // ordering bug existed here too: `aria-busy={false}` or
        // `aria-disabled={false}` from a caller would have silently won
        // over Button's own computed loading/disabled state).
        type={asChild ? undefined : type}
        disabled={asChild ? undefined : nativeDisabled}
        aria-disabled={softDisabled || undefined}
        aria-busy={isLoading || undefined}
        // Lets a `ButtonGroup`'s stylesheet draw the right separator for this variant; absent outside a group.
        data-variant={group ? variant : undefined}
        data-tone={group && neutral ? "neutral" : undefined}
        onClick={onClick}
        {...unavailableHandlers(softDisabled, { onClickCapture, onAuxClickCapture, onPointerDownCapture, onKeyDownCapture })}
        className={cx(
          styles.root,
          variantClass[variant],
          neutral && styles.toneNeutral,
          sizeClass[size],
          rounded && styles.rounded,
          fullWidth && styles.fullWidth,
          softDisabled && styles.disabled,
          className,
        )}
      >
        {asChild ? (
          // `Slottable`'s render form clones the slotted element with what it returns as its content: the icons (or the
          // spinner) are drawn around the element's own content, inside it, and the element is still the one rendered.
          <Slottable child={children}>{decorate}</Slottable>
        ) : (
          decorate(children)
        )}
      </Component>
    );
  },
);

Button.displayName = "Button";
