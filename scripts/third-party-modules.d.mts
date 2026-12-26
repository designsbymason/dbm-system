/** Types for `third-party-modules.mjs`, which the Storybook config (TypeScript) imports. */
export function packageOf(id: string): { name: string; dir: string } | undefined;
export function embeddedIn(code: string): Set<string>;
export function thirdPartyModules(file: string): { name: string; generateBundle(options: unknown, bundle: object): void };
