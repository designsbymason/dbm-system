import { Button } from "@dbm-system/components";
import { allComponents, introduction } from "../../data/site";

/**
 * The hero's calls to action. Built in React rather than in the page because `asChild` needs the link
 * element itself; children passed from Astro arrive wrapped in Astro's own slot element.
 */
export function HeroActions() {
  return (
    <>
      <Button size="lg" className="action" asChild>
        <a href={introduction.href}>Get started</a>
      </Button>
      <Button size="lg" className="action" variant="secondary" asChild>
        <a href={allComponents.href}>Browse components</a>
      </Button>
    </>
  );
}
