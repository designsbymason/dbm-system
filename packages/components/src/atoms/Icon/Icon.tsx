import { cx } from "@dbm-system/utils";
import { forwardRef } from "react";
import styles from "./Icon.module.css";
import type { IconProps, IconSize, IconTone } from "./Icon.types";

const sizeClass: Record<IconSize, string | undefined> = {
  xs: styles.sizeXs,
  sm: styles.sizeSm,
  md: styles.sizeMd,
  lg: styles.sizeLg,
  xl: styles.sizeXl,
  "2xl": styles.size2xl,
  "3xl": styles.size3xl,
};

const toneClass: Record<IconTone, string | undefined> = {
  default: styles.toneDefault,
  secondary: styles.toneSecondary,
  brand: styles.toneBrand,
  disabled: styles.toneDisabled,
  danger: styles.toneDanger,
  warning: styles.toneWarning,
  success: styles.toneSuccess,
  info: styles.toneInfo,
  highlight: styles.toneHighlight,
  "on-brand": styles.toneOnBrand,
  "on-danger": styles.toneOnDanger,
  "on-warning": styles.toneOnWarning,
  "on-success": styles.toneOnSuccess,
  "on-info": styles.toneOnInfo,
  "on-highlight": styles.toneOnHighlight,
  "on-neutral": styles.toneOnNeutral,
  white: styles.toneWhite,
};

/**
 * Renders a Phosphor icon at a token-driven size. Decorative by default
 * (hidden from the accessibility tree); pass `label` when the icon conveys
 * meaning on its own. Inherits `currentColor` unless `tone` is set. Pass
 * `mirrored` to flip a directional icon horizontally for RTL.
 *
 * @example
 * ```tsx
 * import { Wallet } from '@dbm-system/icons';
 * <Icon icon={Wallet} size="lg" />
 * <Icon icon={Wallet} label="Wallet balance" />
 * <Icon icon={Wallet} tone="brand" />
 * <Icon icon={Wallet} tone="on-brand" />
 * ```
 */
export const Icon = forwardRef<SVGSVGElement, IconProps>(
  (
    {
      icon: IconComponent,
      size = "md",
      weight = "bold",
      tone,
      label,
      mirrored,
      className,
      ...props
    },
    ref,
  ) => (
    <IconComponent
      ref={ref}
      weight={weight}
      mirrored={mirrored}
      className={cx(
        styles.root,
        sizeClass[size],
        tone && toneClass[tone],
        tone && styles.toned,
        className,
      )}
      {...props}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  ),
);

Icon.displayName = "Icon";
