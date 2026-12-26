---
"@dbm-system/components": patch
"@dbm-system/mcp": patch
---

Parts work in Next.js server files, and types that fit more apps.

- **New: every part has a name of its own**, such as `CardHeader` for `Card.Header`. Use it in a Next.js server file, where `Card.Header` fails with "Element type is invalid". Everywhere else both names work and are the same component. The Frameworks guide has an example.
- **A component with parts looks the same from a server file as from a client file.** `Navbar`, `Splitter`, `Stepper`, `Timeline`, `Carousel` and others look for their own parts, and could not find them there.
- **`Link` and `Breadcrumb.Link` need no `href` with `asChild`**, since the router's link inside holds the address: `<Link asChild><RouterLink to="/docs">Docs</RouterLink></Link>`. Without `asChild`, `href` is still required.
- **The types pass with `exactOptionalPropertyTypes` and library checking on.** `AppShell`, `PageShell` and `PageHeader` failed.
- The component manifest gives each part's own name, and the MCP server finds a part by either name.
