import { ToggleGroup } from "@dbm-system/components";
import { MoonIcon, SunIcon } from "@dbm-system/icons";
import { useId, useRef } from "react";
import { applyMode, centerOf, useSiteMode, type SiteMode } from "./mode";
import styles from "./ModeChoice.module.css";

/**
 * The mode control in the menu panel (below `lg`): Light and Dark side by side with the current one marked, like the theme section's
 * own controls. `useId` names it, because the bar holds a hidden copy of everything in its links.
 */
export function ModeChoice() {
  const mode = useSiteMode();
  const label = useId();
  const group = useRef<HTMLDivElement>(null);

  return (
    <div className={styles.row}>
      <span id={label} className={styles.label}>
        Mode
      </span>
      <ToggleGroup
        ref={group}
        type="single"
        attached
        size="sm"
        aria-labelledby={label}
        value={mode}
        onValueChange={(next) => next && applyMode(next as SiteMode, centerOf(group.current))}
      >
        <ToggleGroup.Item value="light" icon={SunIcon}>
          Light
        </ToggleGroup.Item>
        <ToggleGroup.Item value="dark" icon={MoonIcon}>
          Dark
        </ToggleGroup.Item>
      </ToggleGroup>
    </div>
  );
}
