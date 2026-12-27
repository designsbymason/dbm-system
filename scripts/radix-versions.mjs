/**
 * Reads Radix versions out of a lockfile and a package.json, for `check-radix-single-copy` (this repository's lockfile) and
 * `check-fresh-app` and `check-package-managers` (the lockfile a new install writes). Why one version of each matters: guidelines/02-tech-stack-and-structure.md
 * §3.2 (step 4), ADR-0052 and ADR-0273.
 */

/** Every `@radix-ui/*` package a pnpm lockfile resolves, with the versions it resolves to: name -> sorted versions. */
export function radixVersions(lock) {
  // Resolved packages are the two-space-indented keys under `packages:`, e.g. `  '@radix-ui/react-portal@1.1.17':`.
  const section = lock.slice(lock.indexOf("\npackages:\n"), lock.indexOf("\nsnapshots:\n"));
  const versions = new Map();
  for (const [, name, version] of section.matchAll(/^ {2}'?(@radix-ui\/[a-z-]+)@(\d[^':(]*)'?:/gm)) {
    versions.set(name, [...new Set([...(versions.get(name) ?? []), version])].sort());
  }
  return versions;
}

/** The same from the lockfile npm (`package-lock.json`), yarn 1 and 4 (`yarn.lock`) or Bun (`bun.lock`) writes, for `check-package-managers`. */
export function radixVersionsIn(lockfile, text) {
  const found =
    lockfile === "package-lock.json"
      ? Object.entries(JSON.parse(text).packages).map(([path, entry]) => [path.match(/(?:^|\/)node_modules\/(@radix-ui\/[a-z-]+)$/)?.[1], entry.version])
      : lockfile === "yarn.lock"
        ? // `"@radix-ui/react-slot@1.3.3":` then `  version "1.3.3"` (yarn 1) or `  version: 1.3.3` (yarn 4).
          [...text.matchAll(/^"?(@radix-ui\/[a-z-]+)@[^\n]*:\n {2}version:? "?([^"\n]+)"?$/gm)].map(([, name, version]) => [name, version])
        : // `"@radix-ui/react-slot": ["@radix-ui/react-slot@1.3.3", …`, and `"parent/@radix-ui/react-slot"` for a second copy.
          [...text.matchAll(/\["(@radix-ui\/[a-z-]+)@([^"]+)"/g)].map(([, name, version]) => [name, version]);
  const versions = new Map();
  for (const [name, version] of found) if (name) versions.set(name, [...new Set([...(versions.get(name) ?? []), version])].sort());
  return versions;
}

/** The Radix dependencies a package.json asks for by a range instead of one exact version, as `name range`. */
export function radixRanges(manifest) {
  return Object.entries({ ...manifest.dependencies, ...manifest.optionalDependencies, ...manifest.peerDependencies })
    .filter(([name, range]) => name.startsWith("@radix-ui/") && !/^\d+\.\d+\.\d+(-[\w.]+)?$/.test(range))
    .map(([name, range]) => `${name} ${range}`);
}
