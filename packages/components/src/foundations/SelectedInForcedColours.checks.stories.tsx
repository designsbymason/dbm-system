import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { expect } from "storybook/test";
import { Checkbox } from "../atoms/Checkbox";
import { Indicators } from "../atoms/Indicators";
import { Radio } from "../atoms/Radio";
import { Switch } from "../atoms/Switch";
import { Calendar } from "../molecules/Calendar";
import { send } from "../molecules/CodeBlock/browserProtocol";
import { Pagination } from "../molecules/Pagination";
import { RadioGroup } from "../molecules/RadioGroup";
import { Tabs } from "../molecules/Tabs";
import type { TabsVariant } from "../molecules/Tabs";
import { ToggleGroup } from "../molecules/ToggleGroup";
import { EditorTabs } from "../organisms/EditorTabs";
import type { EditorTab } from "../organisms/EditorTabs";
import { Navbar } from "../organisms/Navbar";
import { Sidebar } from "../organisms/Sidebar";
import { Stepper } from "../organisms/Stepper";
import { Tree } from "../organisms/Tree";

// The selected one of a set is told from the rest in forced colours (Windows high contrast), where fills, shadows and brand colours are gone.
// Every component with a selected or current state belongs in this list. Font weight does not count: it is not a difference a person can be
// asked to see. Hidden from the sidebar and the Docs page, and still run as tests (07 §4.2, guidelines/adr/0013).
const meta: Meta = {
  title: "Foundations/Checks/Selected in forced colours",
  tags: ["!dev"],
  parameters: { layout: "padded" },
};

export default meta;

type Story = StoryObj;

interface Case {
  name: string;
  element: ReactNode;
  /** The selected part, and one like it that is not selected. */
  on: string;
  off: string;
  /** It holds no words, so the two are compared pixel by pixel. */
  wordless?: boolean;
}

const tabs = (variant: TabsVariant) => (
  <Tabs variant={variant} defaultValue="b">
    <Tabs.List aria-label={variant}>
      <Tabs.Trigger value="a">One</Tabs.Trigger>
      <Tabs.Trigger value="b">Two</Tabs.Trigger>
    </Tabs.List>
    <Tabs.Content value="a">One</Tabs.Content>
    <Tabs.Content value="b">Two</Tabs.Content>
  </Tabs>
);
const editorTabs: EditorTab[] = [
  { id: "a", label: "a.ts" },
  { id: "b", label: "b.ts" },
];
const variants: TabsVariant[] = ["underline", "subtle", "solid", "outlined"];
const TAB = { on: '[role="tab"][aria-selected="true"]', off: '[role="tab"][aria-selected="false"]' };

const cases: Case[] = [
  {
    name: "Radio",
    element: (
      <RadioGroup aria-label="Plan" defaultValue="b">
        <Radio value="a">One</Radio>
        <Radio value="b">Two</Radio>
      </RadioGroup>
    ),
    on: '[role="radio"][aria-checked="true"]',
    off: '[role="radio"][aria-checked="false"]',
    wordless: true,
  },
  {
    name: "Checkbox",
    element: (
      <>
        <Checkbox>One</Checkbox>
        <Checkbox defaultChecked>Two</Checkbox>
      </>
    ),
    on: '[role="checkbox"][aria-checked="true"]',
    off: '[role="checkbox"][aria-checked="false"]',
    wordless: true,
  },
  {
    name: "Switch",
    element: (
      <>
        <Switch aria-label="One" />
        <Switch aria-label="Two" defaultChecked />
      </>
    ),
    on: '[role="switch"][aria-checked="true"]',
    off: '[role="switch"][aria-checked="false"]',
    wordless: true,
  },
  ...variants.map((variant) => ({ name: `Tabs ${variant}`, element: tabs(variant), ...TAB })),
  ...variants.map((variant) => ({
    name: `EditorTabs ${variant}`,
    element: <EditorTabs aria-label={variant} variant={variant} tabs={editorTabs} defaultValue="b" onClose={() => undefined} />,
    ...TAB,
  })),
  {
    name: "ToggleGroup",
    element: (
      <ToggleGroup aria-label="Align" defaultValue="b">
        <ToggleGroup.Item value="a">One</ToggleGroup.Item>
        <ToggleGroup.Item value="b">Two</ToggleGroup.Item>
      </ToggleGroup>
    ),
    on: 'button[aria-checked="true"]',
    off: 'button[aria-checked="false"]',
  },
  {
    name: "Pagination",
    element: <Pagination pageCount={3} defaultValue={2} compact="never" />,
    on: 'button[aria-current="page"]',
    off: 'li button:not([aria-current]):not([aria-label*="revious"])',
  },
  {
    name: "Calendar",
    element: <Calendar aria-label="Date" defaultValue="2026-10-06" today="2026-10-20" />,
    on: '[data-date="2026-10-06"]',
    off: '[data-date="2026-10-07"]',
  },
  {
    name: "Navbar",
    element: (
      <Navbar collapseBelow="never">
        <Navbar.Links aria-label="Pages">
          <Navbar.Link href="#a">One</Navbar.Link>
          <Navbar.Link href="#b" current>
            Two
          </Navbar.Link>
        </Navbar.Links>
      </Navbar>
    ),
    on: 'a[aria-current="page"]',
    off: "a:not([aria-current])",
  },
  {
    name: "Sidebar",
    element: (
      <Sidebar collapseBelow="never">
        <Sidebar.Content>
          <Sidebar.Nav aria-label="Sections">
            <Sidebar.Item href="#a">One</Sidebar.Item>
            <Sidebar.Item href="#b" current>
              Two
            </Sidebar.Item>
          </Sidebar.Nav>
        </Sidebar.Content>
      </Sidebar>
    ),
    on: 'a[aria-current="page"]',
    off: "a:not([aria-current])",
  },
  {
    name: "Tree",
    element: (
      <Tree
        aria-label="Files"
        nodes={[
          { id: "a", label: "One" },
          { id: "b", label: "Two" },
        ]}
        selectionMode="single"
        defaultValue={["b"]}
      />
    ),
    on: '[role="treeitem"][aria-selected="true"]',
    off: '[role="treeitem"][aria-selected="false"]',
  },
  { name: "Indicators", element: <Indicators count={3} activeIndex={1} onIndexChange={() => undefined} />, on: "[aria-current]", off: "button:not([aria-current])", wordless: true },
  {
    name: "Stepper",
    element: (
      <Stepper defaultValue="b">
        <Stepper.Step value="a" title="One" />
        <Stepper.Step value="b" title="Two" />
        <Stepper.Step value="c" title="Three" />
      </Stepper>
    ),
    on: '[aria-current="step"]',
    off: "li:last-child",
  },
];

/** What is painted where an element is, as pixels. A computed style can't answer this: it still says the colour forced colours replaced. */
async function paint(element: Element): Promise<ImageData> {
  element.scrollIntoView({ block: "center" });
  const box = element.getBoundingClientRect();
  // The page is drawn in a frame, which may be scaled to fit, and a picture is taken from the top of the document around it, which may be scrolled.
  const frame = window.frameElement as HTMLElement | null;
  const outer = frame?.getBoundingClientRect();
  const scale = frame && outer ? outer.width / frame.offsetWidth : 1;
  const left = (outer?.left ?? 0) + window.parent.scrollX;
  const top = (outer?.top ?? 0) + window.parent.scrollY;
  const clip = { x: left + box.left * scale, y: top + box.top * scale, width: box.width * scale, height: box.height * scale, scale: 1 / scale };
  const { data } = (await send("Page.captureScreenshot", { format: "png", clip })) as { data: string };
  const image = new Image();
  image.src = `data:image/png;base64,${data}`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const pen = canvas.getContext("2d")!;
  pen.drawImage(image, 0, 0);
  return pen.getImageData(0, 0, canvas.width, canvas.height);
}

/** How many pixels of each colour the picture has. */
function colours({ data }: ImageData): Map<string, number> {
  const found = new Map<string, number>();
  for (let i = 0; i < data.length; i += 4) {
    const colour = `${data[i]},${data[i + 1]},${data[i + 2]}`;
    found.set(colour, (found.get(colour) ?? 0) + 1);
  }
  return found;
}

const STRAY = 10;

/**
 * How far two pictures differ beyond the words in them: the most pixels of one colour that only one of them has to speak of (a line, a dot, a fill). The
 * softened edges of letters give a handful of pixels of a colour, a line at least as many as it is long. With no words in them, the pixels that
 * changed.
 */
function difference(on: ImageData, off: ImageData, wordless = false): number {
  if (wordless && on.width === off.width && on.height === off.height) {
    let changed = 0;
    for (let i = 0; i < on.data.length; i += 4) {
      if ([0, 1, 2].some((channel) => Math.abs(on.data[i + channel]! - off.data[i + channel]!) > 64)) changed += 1;
    }
    return changed;
  }
  const [a, b] = [colours(on), colours(off)];
  const counts = [...new Set([...a.keys(), ...b.keys()])].map((colour) => [a.get(colour) ?? 0, b.get(colour) ?? 0].sort((x, y) => x - y));
  // A few stray pixels may come from a neighbour that touches it.
  return Math.max(...counts.map(([less, more]) => (less! < STRAY ? more! - less! : 0)));
}

// Words alone give up to 12 pixels, and the smallest mark beside words (the line under a link) about 60. Where there are no words the pictures
// match exactly, and the smallest mark is a checkbox's tick, 19.
const enough = (item: Case) => (item.wordless ? 14 : 30);

export const SelectedIsToldApart: Story = {
  name: "The selected one is drawn differently from the rest in forced colours, in every component — layout test",
  render: () => (
    <div style={{ display: "grid", gap: "var(--dbm-space-4)" }}>
      {cases.map((item) => (
        <div key={item.name} data-case={item.name}>
          {item.element}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value: "active" }] });
    try {
      await new Promise((resolve) => setTimeout(resolve, 500));
      await expect(window.matchMedia("(forced-colors: active)").matches).toBe(true);
      const same: string[] = [];
      for (const item of cases) {
        const box = canvasElement.querySelector(`[data-case="${item.name}"]`)!;
        const on = box.querySelector(item.on);
        const off = box.querySelector(item.off);
        if (!on || !off) same.push(`${item.name}: ${on ? "no unselected part" : "no selected part"} found`);
        else {
          const pixels = difference(await paint(on), await paint(off), item.wordless);
          if (pixels < enough(item)) same.push(`${item.name}: looks the same selected and not (${pixels}px differ)`);
        }
      }
      await expect(same).toEqual([]);
    } finally {
      await send("Emulation.setEmulatedMedia", { features: [] });
    }
  },
};
