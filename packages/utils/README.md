# @dbm-system/utils

Helpers the DBM System components are built on: class-name and ref merging, responsive-value helpers, and hooks for announcements, scroll edges, sortable lists and persistent dismissal.

**An app does not install this package.** It is published because `@dbm-system/components` depends on it. An app imports what it needs from `@dbm-system/components`, which re-exports the parts meant to be called: `formatRelativeTime`, `usePersistentDismiss`, `useRecentCommands` and the `Responsive`, `SpaceValue` and `Breakpoint` types. Everything else here is internal and can change in any release without notice.

## Links

- Documentation: https://dbm-system.com
- What changed in each version: `CHANGELOG.md` in this package, or the [changelog](https://dbm-system.com/storybook/?path=/docs/resources-changelog--docs) for all of them
- Issues: https://github.com/designsbymason/dbm-system/issues

## License

MIT
