import type { ComponentPropsWithoutRef, Context, ForwardRefExoticComponent, ReactElement, RefAttributes } from "react";

/** The six weights every icon is drawn in. */
export type IconWeight = "thin" | "light" | "regular" | "bold" | "fill" | "duotone";

/** The props of every icon: those of an `svg`, and these. */
export interface IconProps extends ComponentPropsWithoutRef<"svg">, RefAttributes<SVGSVGElement> {
  /** Accessible name, drawn as the `svg`'s `title`. Leave it out, and set `aria-hidden`, when the icon is decorative. */
  alt?: string;
  /** Any CSS colour. Defaults to the colour of the text around the icon. */
  color?: string;
  /** Width and height, as a number of pixels or a CSS length. Defaults to `1em`. */
  size?: string | number;
  /** Defaults to `regular`. */
  weight?: IconWeight;
  /** Flips the icon horizontally, for right-to-left text. */
  mirrored?: boolean;
}

/** The type of every icon component, for a prop that takes one: `<Button leadingIcon={PlusIcon}>`. */
export type Icon = ForwardRefExoticComponent<IconProps>;

/** Default props for every icon below its provider. Read it from a client file. */
export declare const IconContext: Context<IconProps>;

/** The component every icon is drawn with, for an icon of your own: `weights` maps each weight to its paths. */
export declare const IconBase: ForwardRefExoticComponent<Omit<IconProps & { weights: Map<IconWeight, ReactElement> }, "ref"> & RefAttributes<SVGSVGElement>>;
