import { IconButton } from "@dbm-system/components";
import { MoonIcon, SunIcon } from "@dbm-system/icons";
import { useRef } from "react";
import { applyMode, centerOf, useSiteMode, type SiteMode } from "./mode";

/**
 * The mode control (ADR-0223): one icon button that switches between light and dark, named for what it will do. It starts in
 * the stored mode (light on a first visit), and the choice is remembered and shared with Storybook. It is in the bar from `lg`; below
 * it the menu panel has `ModeChoice`.
 */
export function ModeToggle() {
  const mode = useSiteMode();
  const trigger = useRef<HTMLButtonElement>(null);

  const next: SiteMode = mode === "dark" ? "light" : "dark";
  const name = `Switch to ${next} mode`;
  const icon = next === "dark" ? MoonIcon : SunIcon;
  const toggle = () => applyMode(next, centerOf(trigger.current));

  return <IconButton ref={trigger} icon={icon} aria-label={name} tooltip={name} variant="tertiary" size="md" onClick={toggle} />;
}
