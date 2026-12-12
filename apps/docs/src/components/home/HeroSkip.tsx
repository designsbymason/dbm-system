import { Button } from "@dbm-system/components";

/** The hero's "Skip animation" button. Rendered as static HTML; HeroPaper.astro's script shows it and wires the click. */
export function HeroSkip() {
  return (
    <Button size="xs" variant="tertiary">
      Skip animation
    </Button>
  );
}
