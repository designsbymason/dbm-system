import { warnOnce } from "./warnOnce";

/**
 * Warns in development when a prop is given by a name it no longer has. TypeScript already refuses one; this is for JavaScript, where the
 * prop would otherwise do nothing and say nothing. Call it inside `if (process.env.NODE_ENV !== "production")`, so it adds nothing to an
 * app's production bundle.
 */
export function warnRenamedProps(component: string, props: object, renamed: Record<string, string>): void {
  for (const [before, after] of Object.entries(renamed)) {
    if ((props as Record<string, unknown>)[before] !== undefined) warnOnce(`${component}: \`${before}\` is now \`${after}\`, and the old name does nothing. Rename it.`);
  }
}
