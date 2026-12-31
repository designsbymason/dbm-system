import { Badge, Divider, IconButton, Navbar, NavigationMenu } from "@dbm-system/components";
import type { CommandPaletteController } from "@dbm-system/components";
import { BookOpenTextIcon, FigmaLogoIcon, GithubLogoIcon } from "@dbm-system/icons";
import { useRef } from "react";
import { allComponents, docsGroups, docsPage, figmaCommunityHref, foundationsLinks } from "../../data/site";
import { Wordmark } from "../Wordmark";
import { ModeChoice } from "./ModeChoice";
import { ModeToggle } from "./ModeToggle";
import type { Placements } from "./searchIndex";
import { SearchButton, SiteSearch } from "./SiteSearch";
import styles from "./SiteHeader.module.css";

const githubHref = "https://github.com/designsbymason/dbm-system";

export interface SiteHeaderProps {
  /** The published version, read from the components package at build. */
  version: string;
  /** Each component's tier and category, for search. */
  placements: Placements;
}

const githubLabel = "DBM System on GitHub";

/** GitHub as a tertiary icon button with an accessible name and a tooltip (the link carries the name too, for lint). */
function GithubLink() {
  return (
    <IconButton asChild icon={GithubLogoIcon} aria-label={githubLabel} tooltip="GitHub" variant="tertiary" size="md">
      <a href={githubHref} aria-label={githubLabel} />
    </IconButton>
  );
}

const figmaLabel = "DBM System Figma library";

/** The Figma library as a tertiary icon button before GitHub, with an accessible name and a tooltip. */
function FigmaLink() {
  return (
    <IconButton asChild icon={FigmaLogoIcon} aria-label={figmaLabel} tooltip="Figma library" variant="tertiary" size="md">
      <a href={figmaCommunityHref} aria-label={figmaLabel} target="_blank" rel="noopener noreferrer" />
    </IconButton>
  );
}

/**
 * The home page's header (guidelines/docs-site/02-structure.md §1, ADR-0220), a frosted bar that sticks. From `lg` it is three
 * columns: the wordmark and the version at the start, the Docs and Foundations menus and the Components link centred, and the
 * icon buttons (search, mode, Figma, GitHub) at the end. Below `lg` it is three columns too, the menu button with search, the
 * wordmark (centred), and Figma with GitHub; the mode is a Light and Dark control at the top of the menu panel. The menus become expandable groups in the menu panel, and after Components, below a divider,
 * Storybook, GitHub and the Figma library are links with a leading icon (and the external mark when they leave the site). The columns below `lg` are `Navbar.Row`'s own, so the wordmark is centred however
 * wide the two sides are. No link in the bar or its menus carries the external mark (`external={false}`): on the development server they are
 * absolute, because Storybook is on another port, and `NavigationMenu.Link` would otherwise open them in a new tab with an icon.
 */
export function SiteHeader({ version, placements }: SiteHeaderProps) {
  const search = useRef<CommandPaletteController>(null);

  return (
    <Navbar sticky variant="frosted" collapseBelow="lg">
      <Navbar.Row columns="balanced" columnsBelow="lg" className={styles.row}>
        <Navbar.MenuButton column="start" variant="tertiary" />
        <Navbar.Actions column="start" className={styles.startActions}>
          <SearchButton controllerRef={search} />
        </Navbar.Actions>
        <Navbar.Brand href="/" column="center" aria-label={`DBM System v${version}, home`} className={styles.brand}>
          <Wordmark className={styles.logo} />
          <Badge tone="brand" variant="subtle" className={styles.version}>{`v${version}`}</Badge>
        </Navbar.Brand>
        <Navbar.Links aria-label="Main" className={styles.links}>
          <NavigationMenu viewport={false} panelAlign="center">
            <NavigationMenu.List>
              <NavigationMenu.Item className={styles.panelOnly}>
                <ModeChoice />
              </NavigationMenu.Item>
              <NavigationMenu.Item className={`${styles.panelOnly} ${styles.panelDivider}`}>
                <Divider />
              </NavigationMenu.Item>
              <NavigationMenu.Item value="docs">
                <NavigationMenu.Trigger>Docs</NavigationMenu.Trigger>
                <NavigationMenu.Content layout="columns" className={`${styles.menuPanel} ${styles.docsPanel}`}>
                  {docsGroups.map((group) => (
                    <NavigationMenu.Group key={group.label} label={group.label} className={styles.group}>
                      {group.links.map((link) => (
                        <NavigationMenu.Link key={link.href} href={link.href} external={false}>
                          {link.label}
                        </NavigationMenu.Link>
                      ))}
                    </NavigationMenu.Group>
                  ))}
                </NavigationMenu.Content>
              </NavigationMenu.Item>
              <NavigationMenu.Item value="foundations">
                <NavigationMenu.Trigger>Foundations</NavigationMenu.Trigger>
                <NavigationMenu.Content className={styles.menuPanel}>
                  <NavigationMenu.Group label="Design tokens" className={styles.group}>
                    {foundationsLinks.map((link) => (
                      <NavigationMenu.Link key={link.href} href={link.href} external={false}>
                        {link.label}
                      </NavigationMenu.Link>
                    ))}
                  </NavigationMenu.Group>
                </NavigationMenu.Content>
              </NavigationMenu.Item>
              <NavigationMenu.Item>
                <NavigationMenu.Link href={allComponents.href} external={false}>Components</NavigationMenu.Link>
              </NavigationMenu.Item>
              <NavigationMenu.Item className={`${styles.panelOnly} ${styles.panelDivider}`}>
                <Divider />
              </NavigationMenu.Item>
              <NavigationMenu.Item className={styles.panelOnly}>
                <NavigationMenu.Link href={docsPage("getting-started-introduction")} icon={BookOpenTextIcon} external={false}>Storybook</NavigationMenu.Link>
              </NavigationMenu.Item>
              <NavigationMenu.Item className={styles.panelOnly}>
                <NavigationMenu.Link href={githubHref} icon={GithubLogoIcon} external>GitHub</NavigationMenu.Link>
              </NavigationMenu.Item>
              <NavigationMenu.Item className={styles.panelOnly}>
                <NavigationMenu.Link href={figmaCommunityHref} icon={FigmaLogoIcon} external>Figma library</NavigationMenu.Link>
              </NavigationMenu.Item>
            </NavigationMenu.List>
          </NavigationMenu>
        </Navbar.Links>
        <Navbar.Actions column="end" className={styles.actions}>
          <Navbar.Action hideBelow="lg">
            <SiteSearch placements={placements} controllerRef={search} />
          </Navbar.Action>
          <Navbar.Action hideBelow="lg">
            <ModeToggle />
          </Navbar.Action>
          <Navbar.Action>
            <FigmaLink />
          </Navbar.Action>
          <Navbar.Action>
            <GithubLink />
          </Navbar.Action>
        </Navbar.Actions>
      </Navbar.Row>
    </Navbar>
  );
}
