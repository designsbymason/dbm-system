import { Button } from "@dbm-system/components";
import { FigmaLogoIcon } from "@dbm-system/icons";
import { figmaCommunityHref } from "../../data/site";

/**
 * The Figma section's call to action: the Community file, in a new tab. Built in React rather than in the page because `asChild`
 * needs the link element itself; children passed from Astro arrive wrapped in Astro's own slot element.
 */
export function FigmaActions() {
  return (
    <Button size="lg" className="action" leadingIcon={FigmaLogoIcon} asChild>
      <a href={figmaCommunityHref} target="_blank" rel="noopener noreferrer">
        Open in Figma Community<span className="visually-hidden"> (opens in a new tab)</span>
      </a>
    </Button>
  );
}
