import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { expect } from "storybook/test";
import { Blockquote } from "../atoms/Blockquote";
import { Checkbox } from "../atoms/Checkbox";
import { Code } from "../atoms/Code";
import { FieldError } from "../atoms/FieldError";
import { FieldHelperText } from "../atoms/FieldHelperText";
import { FieldLabel } from "../atoms/FieldLabel";
import { Heading } from "../atoms/Heading";
import { Input } from "../atoms/Input";
import { Link } from "../atoms/Link";
import { ListItem } from "../atoms/ListItem";
import { Radio } from "../atoms/Radio";
import { Switch } from "../atoms/Switch";
import { Text } from "../atoms/Text";
import { Tooltip } from "../atoms/Tooltip";
import { Accordion } from "../molecules/Accordion";
import { Alert } from "../molecules/Alert";
import { Card } from "../molecules/Card";
import { DescriptionList } from "../molecules/DescriptionList";
import { EmptyState } from "../molecules/EmptyState";
import { FieldGroup } from "../molecules/FieldGroup";
import { FormField } from "../molecules/FormField";
import { List } from "../molecules/List";
import { PageHeader } from "../molecules/PageHeader";
import { Popover } from "../molecules/Popover";
import { Stat } from "../molecules/Stat";
import { Tabs } from "../molecules/Tabs";
import { Dialog } from "../organisms/Dialog";
import { Drawer } from "../organisms/Drawer";
import { Navbar } from "../organisms/Navbar";
import { Sidebar } from "../organisms/Sidebar";
import { Timeline } from "../organisms/Timeline";

// A word longer than a phone's line (an email address, a file name) breaks rather than running off the screen or being cut (WCAG 1.4.10), in
// every component that shows text it is given. `Badge`, `Tag` and `Button` stay on one line on purpose, and `Stack`, `Grid` and `GridItem`
// draw no text of their own. Hidden from the sidebar and the Docs page, and still run as tests (07 §4.2, guidelines/adr/0013).
const meta: Meta = {
  title: "Foundations/Checks/Long words",
  tags: ["!dev"],
  parameters: { layout: "fullscreen", viewport: { defaultViewport: "mobile1" } },
};

export default meta;

type Story = StoryObj;

const WORD = "christopher.featherstonehaugh@international.example.com";
const WIDTH = 320;

const inline: Record<string, ReactNode> = {
  Accordion: (
    <Accordion type="single" defaultValue="a">
      <Accordion.Item value="a">
        <Accordion.Trigger>{WORD}</Accordion.Trigger>
        <Accordion.Content>{WORD}</Accordion.Content>
      </Accordion.Item>
    </Accordion>
  ),
  Alert: <Alert title={WORD}>{WORD}</Alert>,
  Blockquote: <Blockquote attribution={WORD}>{WORD}</Blockquote>,
  Card: (
    <Card>
      <Card.Body>{WORD}</Card.Body>
      <Card.Footer>{WORD}</Card.Footer>
    </Card>
  ),
  Checkbox: <Checkbox>{WORD}</Checkbox>,
  Code: <Code>{WORD}</Code>,
  DescriptionList: (
    <DescriptionList>
      <DescriptionList.Item>
        <DescriptionList.Term>{WORD}</DescriptionList.Term>
        <DescriptionList.Details>{WORD}</DescriptionList.Details>
      </DescriptionList.Item>
    </DescriptionList>
  ),
  EmptyState: (
    <EmptyState>
      <EmptyState.Title>{WORD}</EmptyState.Title>
    </EmptyState>
  ),
  FieldError: <FieldError>{WORD}</FieldError>,
  FieldGroup: (
    <FieldGroup legend={WORD} description={WORD}>
      <Input aria-label="Name" />
    </FieldGroup>
  ),
  FieldHelperText: <FieldHelperText>{WORD}</FieldHelperText>,
  FieldLabel: <FieldLabel>{WORD}</FieldLabel>,
  FormField: (
    <FormField label={WORD} helperText={WORD} error={WORD}>
      {(field) => <Input {...field} />}
    </FormField>
  ),
  Heading: <Heading level={2}>{WORD}</Heading>,
  Link: <Link href="#a">{WORD}</Link>,
  List: (
    <List>
      <ListItem>{WORD}</ListItem>
      <ListItem trailing="2">{WORD}</ListItem>
    </List>
  ),
  "Navbar.Brand": (
    <Navbar>
      <Navbar.Brand>{WORD}</Navbar.Brand>
      <Navbar.Links aria-label="Pages">
        <Navbar.Link href="#a">Docs</Navbar.Link>
      </Navbar.Links>
    </Navbar>
  ),
  PageHeader: (
    <PageHeader>
      <PageHeader.Title>{WORD}</PageHeader.Title>
      <PageHeader.Description>{WORD}</PageHeader.Description>
    </PageHeader>
  ),
  Radio: <Radio value="a">{WORD}</Radio>,
  Stat: (
    <Stat>
      <Stat.Label>{WORD}</Stat.Label>
      <Stat.Value>12</Stat.Value>
    </Stat>
  ),
  Switch: <Switch>{WORD}</Switch>,
  Tabs: (
    <Tabs defaultValue="a">
      <Tabs.List aria-label="Tabs">
        <Tabs.Trigger value="a">One</Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="a">{WORD}</Tabs.Content>
    </Tabs>
  ),
  Text: <Text>{WORD}</Text>,
  Timeline: (
    <Timeline aria-label="Events">
      <Timeline.Item title={WORD} time={WORD}>
        {WORD}
      </Timeline.Item>
    </Timeline>
  ),
};

/** What of a text is drawn outside `box`, or cut by an ancestor before it: how many pixels past the nearer edge. */
function overrun(text: Text, box: DOMRect): number {
  const range = document.createRange();
  range.selectNodeContents(text);
  const drawn = range.getBoundingClientRect();
  let edge = box.right;
  for (let element = text.parentElement; element && element !== document.body; element = element.parentElement) {
    const style = getComputedStyle(element);
    if (style.overflowX !== "visible" && drawn.width > 2) edge = Math.min(edge, element.getBoundingClientRect().right);
  }
  return drawn.width > 2 ? Math.round(drawn.right - edge) : 0;
}

function overruns(root: Element, box: DOMRect): number {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let worst = 0;
  let found = false;
  while (walker.nextNode()) {
    const text = walker.currentNode as Text;
    if (!text.data.includes("featherstonehaugh") || getComputedStyle(text.parentElement!).position === "absolute") continue;
    found = true;
    worst = Math.max(worst, overrun(text, box));
  }
  if (!found) throw new Error(`the word was not found in ${root.textContent}`);
  return worst;
}

export const InThePage: Story = {
  name: "A long word breaks inside a 320px column, in every component that shows text — layout test",
  render: () => (
    <div style={{ inlineSize: WIDTH, boxSizing: "border-box" }}>
      {Object.entries(inline).map(([name, element]) => (
        <div key={name} data-case={name} style={{ paddingBlock: "var(--dbm-space-2)" }}>
          {element}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const wide: string[] = [];
    for (const name of Object.keys(inline)) {
      const box = canvasElement.querySelector(`[data-case="${name}"]`)!;
      if (!box.textContent?.includes(WORD)) {
        wide.push(`${name}: draws no text`);
        continue;
      }
      const past = overruns(box, box.getBoundingClientRect());
      if (past > 0) wide.push(`${name}: ${past}px past the edge`);
    }
    await expect(wide).toEqual([]);
  },
};

const floating: Record<string, { element: ReactNode; panel: string }> = {
  Popover: {
    panel: '[role="dialog"]',
    element: (
      <Popover defaultOpen>
        <Popover.Trigger>Open</Popover.Trigger>
        <Popover.Content aria-label="Details">{WORD}</Popover.Content>
      </Popover>
    ),
  },
  Tooltip: {
    panel: "[data-radix-popper-content-wrapper]",
    element: (
      <Tooltip defaultOpen content={WORD}>
        <button type="button">Hover</button>
      </Tooltip>
    ),
  },
  Dialog: {
    panel: '[role="dialog"]',
    element: (
      <Dialog defaultOpen>
        <Dialog.Content style={{ inlineSize: WIDTH - 32 }}>
          <Dialog.Header>
            <Dialog.Title>{WORD}</Dialog.Title>
          </Dialog.Header>
          <Dialog.Body>
            {WORD}
            <FieldLabel>{WORD}</FieldLabel>
            <Text>{WORD}</Text>
          </Dialog.Body>
        </Dialog.Content>
      </Dialog>
    ),
  },
  Drawer: {
    panel: '[role="dialog"]',
    element: (
      <Drawer defaultOpen>
        <Drawer.Content size="20rem">
          <Drawer.Header>
            <Drawer.Title>{WORD}</Drawer.Title>
          </Drawer.Header>
          <Drawer.Body>
            {WORD}
            <FieldLabel>{WORD}</FieldLabel>
            <Text>{WORD}</Text>
          </Drawer.Body>
        </Drawer.Content>
      </Drawer>
    ),
  },
};

const floats = (name: string): Story => ({
  name: `A long word breaks inside a ${name} — layout test`,
  render: () => <>{floating[name]!.element}</>,
  play: async () => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const panel = document.querySelector(floating[name]!.panel)!;
    await expect(overruns(panel, panel.getBoundingClientRect())).toBeLessThanOrEqual(0);
  },
});

export const InAPopover = floats("Popover");
export const InATooltip = floats("Tooltip");
export const InADialog = floats("Dialog");
export const InADrawer = floats("Drawer");

export const SidebarAtTwiceTheText: Story = {
  name: "A sidebar's labels are not cut when text is enlarged to 200%, and rows keep their height at 100% — layout test",
  render: () => (
    <>
      {(["xs", "sm", "md", "lg"] as const).map((size) => (
        <Sidebar key={size} size={size} collapseBelow="never" data-size={size}>
          <Sidebar.Content>
            <Sidebar.Nav aria-label={size}>
              <Sidebar.Item href="#a">Typography</Sidebar.Item>
            </Sidebar.Nav>
          </Sidebar.Content>
        </Sidebar>
      ))}
    </>
  ),
  play: async ({ canvasElement }) => {
    const root = document.documentElement;
    const rows = [...canvasElement.querySelectorAll<HTMLElement>('a[href="#a"]')];
    const measure = () =>
      rows.map((row) => {
        const label = [...row.querySelectorAll("span")].find((span) => span.children.length === 0 && span.textContent === "Typography")!;
        const style = getComputedStyle(label);
        const pen = document.createElement("canvas").getContext("2d")!;
        pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const text = pen.measureText("Typography");
        const line = parseFloat(style.lineHeight);
        // The line's leading is shared above and below the font's own box; what is left under the baseline is the room for a "y" or a "p".
        const below = (line - text.fontBoundingBoxAscent - text.fontBoundingBoxDescent) / 2 + text.fontBoundingBoxDescent + parseFloat(style.paddingBlockEnd);
        return { size: row.closest("[data-size]")!.getAttribute("data-size"), line, cut: Math.round((text.actualBoundingBoxDescent - below) * 10) / 10 };
      });
    const icon = (name: string) => parseFloat(getComputedStyle(root).getPropertyValue(`--dbm-icon-size-${name}`));
    // The line is the icon's height, as it was, at the default text size.
    await expect(measure().map(({ line }) => Math.round(line))).toEqual([icon("sm"), icon("sm"), icon("md"), icon("md")]);
    const before = root.style.fontSize;
    try {
      root.style.fontSize = "200%";
      await expect(measure().filter(({ cut }) => cut > 0)).toEqual([]);
    } finally {
      root.style.fontSize = before;
    }
  },
};
