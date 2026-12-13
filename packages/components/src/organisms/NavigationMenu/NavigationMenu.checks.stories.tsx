import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { send } from "../../molecules/CodeBlock/browserProtocol";
import { Navbar } from "../Navbar";
import { NavigationMenu } from "./NavigationMenu";
import { Aligned, DemoItems, DemoMenu, DemoNavigation, MenuStage, RichItems, TallItems } from "./NavigationMenuStoryKit";

// Hidden real-browser checks (guidelines/adr/0013): what jsdom can't do (layout, the cascade, a real pointer, forced colours,
// direction). They run in the `storybook` (Chromium) project; the test window is 1200px wide unless a story pins another.
const meta: Meta = {
  title: "Components/NavigationMenu/Checks",
  id: "organisms-navigation-navigationmenu-checks",
  tags: ["!dev"],
  parameters: { layout: "padded" },
};

export default meta;

type Story = StoryObj;

const tokenPx = (name: string) => Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
/** A length token in pixels, whatever unit it is written in (the measure tokens are in rem). */
function tokenLength(name: string): number {
  const probe = document.createElement("div");
  probe.style.cssText = `position:absolute;visibility:hidden;inline-size:var(${name})`;
  document.body.append(probe);
  const width = probe.getBoundingClientRect().width;
  probe.remove();
  return width;
}

const wait = (milliseconds: number) => new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

// A real pointer, through the Chrome DevTools Protocol: Storybook's `userEvent` sends synthetic events, which never set `:hover` and
// never start the primitive's hover-intent timers. The test page scales its iframe, so a point is mapped to the page it is drawn on.
async function moveTo(x: number, y: number) {
  const frame = window.frameElement?.getBoundingClientRect();
  const scale = frame ? frame.width / window.innerWidth : 1;
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: (frame?.left ?? 0) + x * scale, y: (frame?.top ?? 0) + y * scale });
}

async function pointAt(element: Element) {
  const rect = element.getBoundingClientRect();
  await moveTo(rect.left + rect.width / 2, rect.top + rect.height / 2);
}

/** Puts the real pointer somewhere neutral, so a pointer left by an earlier check can't open or hold a panel. */
async function parkPointer() {
  await moveTo(2, 2);
  await wait(400);
}

async function settled(element: Element) {
  await waitFor(() => expect(element.getAnimations().length).toBe(0), { timeout: 3000 });
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
}

/**
 * A press on a trigger. A synthetic click also moves the pointer over the trigger first, which starts the primitive's hover timer
 * (200ms), and a panel closed before that timer fires is opened again by it: a person can't hover and press Escape that fast,
 * so the check waits it out.
 */
async function press(trigger: HTMLElement) {
  await userEvent.click(trigger);
  await wait(300);
}

/** The panel that holds a link, once the primitive has worked out which way it came from (it does so just after mounting it). */
async function motionOf(link: Element): Promise<HTMLElement> {
  await waitFor(() => expect(link.closest("[data-motion]")).not.toBeNull(), { timeout: 3000 });
  return link.closest<HTMLElement>("[data-motion]")!;
}

/**
 * Closes whatever panel is open and waits for it to be gone: the accessibility run that follows every story sees a panel still easing
 * out with the primitive's hidden focus proxy beside its trigger, and fails `aria-hidden-focus`.
 */
async function closeAndWait(canvasElement: HTMLElement) {
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(canvasElement.querySelector("[data-radix-collection-item][href]:not([class*='_link_'])")).toBeNull(), { timeout: 4000 });
  await waitFor(() => expect(canvasElement.querySelector('button[aria-expanded="true"]')).toBeNull(), { timeout: 4000 });
  await waitFor(() => expect(canvasElement.querySelector('span[aria-hidden="true"][tabindex="0"]')).toBeNull(), { timeout: 4000 });
}

const panelFor = (canvasElement: HTMLElement) => canvasElement.querySelector<HTMLElement>('[data-radix-navigation-menu-viewport], [class*="_viewport_"]');

export const HoverOpensAndTheGapIsCrossable: Story = {
  name: "A resting pointer opens the panel, crossing to it keeps it open, and a link in it is the top element at its centre",
  render: () => (
    <MenuStage>
      <DemoMenu />
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Products" });
    await pointAt(trigger);
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "true"), { timeout: 2000 });
    const link = await canvas.findByRole("link", { name: /Analytics/ });
    await settled(link.closest("[data-state]")!);
    // across the gap between the trigger and the panel to a link, without the panel closing
    const rect = link.getBoundingClientRect();
    await moveTo(rect.left + rect.width / 2, trigger.getBoundingClientRect().bottom + 2);
    await moveTo(rect.left + rect.width / 2, rect.top + rect.height / 2);
    await wait(500);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    const centre = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    expect(link.contains(centre)).toBe(true);
    expect(rect.height).toBeGreaterThanOrEqual(24);
    // and leaving the whole menu closes it
    await moveTo(canvasElement.getBoundingClientRect().right - 4, canvasElement.getBoundingClientRect().bottom - 4);
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"), { timeout: 2000 });
    await parkPointer();
  },
};

export const PanelsResizeBetweenItems: Story = {
  name: "Moving to another trigger swaps the panel in the same area, which resizes to hold it, with a slide direction",
  render: () => (
    <MenuStage>
      <DemoMenu />
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    const products = canvas.getByRole("button", { name: "Products" });
    const solutions = canvas.getByRole("button", { name: "Solutions" });
    await press(products);
    const first = await canvas.findByRole("link", { name: /Analytics/ });
    const area = first.closest<HTMLElement>('[class*="_viewport_"]')!;
    await settled(area);
    const wide = area.getBoundingClientRect();
    // a key, not a click: a real click also moves the pointer over the trigger, which the primitive reads as a hover
    solutions.focus();
    await userEvent.keyboard("{Enter}");
    const second = await canvas.findByRole("link", { name: /Engineering/ });
    // the second panel is drawn in the same area, which is resized to it once the primitive has measured it
    await waitFor(() => expect(second.closest('[class*="_viewport_"]')).toBe(area), { timeout: 3000 });
    expect((await motionOf(second)).dataset.motion).toBe("from-end");
    await settled(area);
    // the panel is as wide as its content wants, inside the two measure tokens, and the area has the size of what it holds
    await waitFor(() => expect(area.getBoundingClientRect().width).toBeLessThan(wide.width), { timeout: 5000 });
    const width = area.getBoundingClientRect().width;
    expect(width).toBeGreaterThanOrEqual(Math.min(tokenLength("--dbm-navigation-menu-panel-min-width"), window.innerWidth) - 1);
    expect(width).toBeLessThanOrEqual(tokenLength("--dbm-navigation-menu-panel-max-width") + 1);
    const panel = second.closest<HTMLElement>("[data-motion]")!;
    await waitFor(() => expect(Math.abs(area.getBoundingClientRect().width - panel.getBoundingClientRect().width)).toBeLessThanOrEqual(2 * tokenPx("--dbm-border-width-1") + 1), { timeout: 5000 });
    expect(area.getBoundingClientRect().width).toBeLessThan(wide.width);
    await closeAndWait(canvasElement);
  },
};

/** A real key press through the Chrome DevTools Protocol: Storybook's `userEvent` types synthetic keys, which skip what a real press does. */
async function pressRealKey(name: "Enter" | "Space" | "ArrowDown") {
  const keys = {
    Enter: { key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, text: "\r" },
    Space: { key: " ", code: "Space", windowsVirtualKeyCode: 32, text: " " },
    ArrowDown: { key: "ArrowDown", code: "ArrowDown", windowsVirtualKeyCode: 40 },
  };
  const { text, ...key } = keys[name] as { key: string; code: string; windowsVirtualKeyCode: number; text?: string };
  await send("Input.dispatchKeyEvent", { type: "keyDown", ...key, ...(text ? { text } : {}) });
  await send("Input.dispatchKeyEvent", { type: "keyUp", ...key });
}

export const EnterAndSpaceOpenAPanelAndDownEntersItButDoesNotOpenOne: Story = {
  name: "With real keys, Enter and Space open a panel, the Down arrow then moves into it, and on a closed trigger the Down arrow does not open it but moves to the next trigger",
  render: () => (
    <MenuStage>
      <DemoMenu />
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const products = canvas.getByRole("button", { name: "Products" });
    const solutions = canvas.getByRole("button", { name: "Solutions" });
    await parkPointer();
    // A closed trigger: the Down arrow is not an opening key. The primitive treats it as it treats Right and moves focus to the next trigger.
    products.focus();
    await pressRealKey("ArrowDown");
    await waitFor(() => expect(solutions).toHaveFocus(), { timeout: 3000 });
    await expect(products).toHaveAttribute("aria-expanded", "false");
    await expect(solutions).toHaveAttribute("aria-expanded", "false");
    // Enter and Space open the panel; with it open the Down arrow moves into it, onto its first link; Escape closes it and hands focus back.
    for (const key of ["Enter", "Space"] as const) {
      products.focus();
      await pressRealKey(key);
      await waitFor(() => expect(products).toHaveAttribute("aria-expanded", "true"), { timeout: 3000 });
      await pressRealKey("ArrowDown");
      await waitFor(() => expect(document.activeElement?.tagName === "A" && canvasElement.contains(document.activeElement)).toBe(true), { timeout: 3000 });
      await expect(document.activeElement?.textContent).toContain("Analytics");
      await closeAndWait(canvasElement);
      await waitFor(() => expect(products).toHaveFocus(), { timeout: 3000 });
      await waitFor(() => expect(products).toHaveAttribute("aria-expanded", "false"), { timeout: 3000 });
    }
  },
};

export const KeyboardLeavesAndEntersThePanel: Story = {
  name: "Tab goes into the open panel, Escape returns to the trigger, and once closed the triggers are ordinary tab stops",
  render: () => (
    <MenuStage>
      <DemoMenu />
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const products = canvas.getByRole("button", { name: "Products" });
    const solutions = canvas.getByRole("button", { name: "Solutions" });
    const user = userEvent.setup();
    products.focus();
    await user.keyboard("{Enter}");
    await waitFor(() => expect(products).toHaveAttribute("aria-expanded", "true"));
    await user.tab();
    await waitFor(() => expect(canvasElement.contains(document.activeElement) && document.activeElement?.tagName === "A").toBe(true));
    expect(document.activeElement?.textContent).toContain("Analytics");
    // Escape in the panel closes it and returns focus to the trigger (Shift+Tab back was checked with real keys in the preview:
    // the primitive hands focus through a hidden proxy that a synthetic key doesn't reproduce)
    await user.keyboard("{Escape}");
    await waitFor(() => expect(products).toHaveFocus());
    await waitFor(() => expect(products).toHaveAttribute("aria-expanded", "false"));
    // a panel easing out is still in the page, so wait for it to be gone before tabbing on
    await waitFor(() => expect(canvas.queryByRole("link", { name: /Analytics/ })).not.toBeInTheDocument(), { timeout: 3000 });
    // closed, the triggers are ordinary tab stops
    await user.tab();
    await waitFor(() => expect(solutions).toHaveFocus());
  },
};

export const TargetsAreAtLeast24Pixels: Story = {
  name: "Every trigger and link in the bar is at least 24 × 24 CSS pixels at every size",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--dbm-space-3)" }}>
      {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
        <DemoMenu key={size} size={size} aria-label={`Primary ${size}`} />
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const controls = [...canvasElement.querySelectorAll<HTMLElement>("nav button, nav a")];
    expect(controls.length).toBeGreaterThanOrEqual(20);
    for (const control of controls) {
      const rect = control.getBoundingClientRect();
      expect(rect.width, control.textContent ?? "").toBeGreaterThanOrEqual(24);
      expect(rect.height, control.textContent ?? "").toBeGreaterThanOrEqual(24);
    }
  },
};

export const RightToLeftPanelStartsAtTheRight: Story = {
  name: "In right-to-left text the panel lines up with the menu's right edge and slides in from the mirrored side",
  render: () => (
    <MenuStage>
      <DemoMenu dir="rtl" />
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    const root = canvas.getByRole("navigation", { name: "Primary" });
    expect(root).toHaveAttribute("dir", "rtl");
    await press(canvas.getByRole("button", { name: "Products" }));
    const link = await canvas.findByRole("link", { name: /Analytics/ });
    const area = link.closest<HTMLElement>('[class*="_viewport_"]')!;
    await settled(area);
    expect(Math.abs(area.getBoundingClientRect().right - root.getBoundingClientRect().right)).toBeLessThan(2);
    // the second panel comes from the side its trigger is on, which is the mirrored one
    canvas.getByRole("button", { name: "Solutions" }).focus();
    await userEvent.keyboard("{Enter}");
    const second = await canvas.findByRole("link", { name: /Engineering/ });
    const content = await motionOf(second);
    const animation = content.getAnimations()[0];
    // the first trigger is on the right in right-to-left text, so the later one's panel comes in from the left, which the
    // primitive calls the start and the keyframes move by a negative distance
    expect(content.dataset.motion).toBe("from-start");
    if (animation) {
      const start = (animation.effect as KeyframeEffect).getKeyframes()[0]!.transform as string;
      expect(Number.parseFloat(/translateX\((-?[\d.]+)px\)/.exec(start)?.[1] ?? "0")).toBeLessThan(0);
    }
    await closeAndWait(canvasElement);
  },
};

export const OwnPanelsHangFromTheirItems: Story = {
  name: "Without a shared area each panel hangs from its own item, centred under it when asked",
  render: () => (
    <MenuStage>
      <NavigationMenu aria-label="Primary" viewport={false} panelAlign="center">
        <DemoItems />
      </NavigationMenu>
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Solutions" });
    await press(trigger);
    const link = await canvas.findByRole("link", { name: /Engineering/ });
    const panel = link.closest<HTMLElement>('[class*="_content_"]')!;
    await settled(panel);
    const item = trigger.closest("li")!.getBoundingClientRect();
    const rect = panel.getBoundingClientRect();
    expect(Math.abs(rect.left + rect.width / 2 - (item.left + item.width / 2))).toBeLessThan(2);
    expect(rect.top).toBeGreaterThan(item.bottom);
    await closeAndWait(canvasElement);
  },
};

export const UnderAStickyBar: Story = {
  name: "Opened from a bar, a panel sits above the page and a real click chooses a link in it",
  render: () => (
    <MenuStage height="30rem">
      <Navbar sticky aria-label="Site">
        <Navbar.Brand>dbM</Navbar.Brand>
        <Navbar.Links aria-label="Primary">
          <NavigationMenu>
            <DemoItems />
          </NavigationMenu>
        </Navbar.Links>
      </Navbar>
      <p>Page content under the bar.</p>
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    expect(window.innerWidth).toBeGreaterThanOrEqual(768);
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Products" });
    await press(trigger);
    const link = await canvas.findByRole("link", { name: /Security/ });
    await settled(link.closest("[data-state]")!);
    const rect = link.getBoundingClientRect();
    expect(link.contains(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2))).toBe(true);
    const bar = canvasElement.querySelector("header")!.getBoundingClientRect();
    expect(rect.top).toBeGreaterThanOrEqual(bar.bottom - 1);
    await closeAndWait(canvasElement);
  },
};

export const StackedBelowTheWidthMap: Story = {
  name: "A width map draws the stacked form on a phone and the panels from a tablet up",
  parameters: { viewport: { defaultViewport: "mobile1" } },
  globals: { viewport: { value: "mobile1", isRotated: false } },
  render: () => (
    <NavigationMenu aria-label="Primary" presentation={{ base: "stacked", md: "mega" }}>
      <DemoItems />
    </NavigationMenu>
  ),
  play: async ({ canvasElement }) => {
    expect(window.innerWidth).toBeLessThan(768);
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Products" });
    expect(trigger).toHaveAttribute("aria-controls");
    await press(trigger);
    const link = await canvas.findByRole("link", { name: /Analytics/ });
    expect(link).toBeVisible();
    // nested beneath the trigger, in the list's own flow, not floating
    expect(getComputedStyle(link.closest("div[id]")!).position).toBe("static");
    expect(link.getBoundingClientRect().top).toBeGreaterThan(trigger.getBoundingClientRect().bottom);
    expect(link.getBoundingClientRect().right).toBeLessThanOrEqual(window.innerWidth);
  },
};

export const ForcedColoursKeepTheMarksAndEdges: Story = {
  name: "In forced colours the current link keeps a mark, and an open panel keeps its edge and loses its shadow",
  render: () => (
    <MenuStage>
      <DemoMenu />
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    const emulate = (value: "active" | null) =>
      send("Emulation.setEmulatedMedia", { features: value === null ? [] : [{ name: "forced-colors", value }] });
    await emulate("active");
    try {
      await wait(300);
      expect(window.matchMedia("(forced-colors: active)").matches).toBe(true);
      const current = canvas.getByRole("link", { name: "Pricing" });
      // the underline is a background, which forced colours replaces, so it names a system colour
      expect(getComputedStyle(current, "::after").backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
      await press(canvas.getByRole("button", { name: "Products" }));
      const link = await canvas.findByRole("link", { name: /Analytics/ });
      const area = link.closest<HTMLElement>('[class*="_viewport_"]')!;
      await settled(area);
      expect(getComputedStyle(area).boxShadow).toBe("none");
      expect(getComputedStyle(area).borderTopStyle).toBe("solid");
      expect(Number.parseFloat(getComputedStyle(area).borderTopWidth)).toBeGreaterThan(0);
      await closeAndWait(canvasElement);
    } finally {
      await emulate(null);
    }
  },
};

export const ReducedMotionFades: Story = {
  name: "With a reduced-motion preference the panels fade and do not slide",
  render: () => (
    <MenuStage>
      <DemoMenu />
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    const emulate = (on: boolean) =>
      send("Emulation.setEmulatedMedia", { features: on ? [{ name: "prefers-reduced-motion", value: "reduce" }] : [] });
    await emulate(true);
    try {
      await wait(300);
      await press(canvas.getByRole("button", { name: "Products" }));
      await canvas.findByRole("link", { name: /Analytics/ });
      canvas.getByRole("button", { name: "Solutions" }).focus();
      await userEvent.keyboard("{Enter}");
      const second = await canvas.findByRole("link", { name: /Engineering/ });
      const content = await motionOf(second);
      expect(getComputedStyle(content).animationName).toMatch(/fadeOnly/);
      await closeAndWait(canvasElement);
    } finally {
      await emulate(false);
    }
  },
};

export const ClosedAtTheEnd: Story = {
  name: "Closing leaves nothing of the panel in the page",
  render: () => (
    <MenuStage>
      <DemoMenu />
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    await press(canvas.getByRole("button", { name: "Products" }));
    await canvas.findByRole("link", { name: /Analytics/ });
    await closeAndWait(canvasElement);
    expect(canvas.queryByRole("link", { name: /Analytics/ })).not.toBeInTheDocument();
    expect(panelFor(canvasElement)).toBeNull();
  },
};

export const PanelHoldsItsContentInABar: Story = {
  name: "In a bar the panel is as wide as the links in it: none is cut off at its edge",
  render: () => (
    <MenuStage>
      <Navbar aria-label="Site">
        <Navbar.Brand>dbM</Navbar.Brand>
        <Navbar.Links aria-label="Primary">
          <NavigationMenu>
            <DemoItems />
          </NavigationMenu>
        </Navbar.Links>
      </Navbar>
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    expect(window.innerWidth).toBeGreaterThanOrEqual(768);
    const canvas = within(canvasElement);
    await press(canvas.getByRole("button", { name: "Products" }));
    const link = await canvas.findByRole("link", { name: /Integrations/ });
    const area = link.closest<HTMLElement>('[class*="_viewport_"]')!;
    await settled(area);
    // the bar's links are narrower than the panel, which must not shrink to them
    await waitFor(() => {
      const edge = area.getBoundingClientRect().right;
      for (const each of area.querySelectorAll("a")) expect(each.getBoundingClientRect().right).toBeLessThanOrEqual(edge + 1);
      expect(area.scrollWidth).toBeLessThanOrEqual(Math.ceil(area.getBoundingClientRect().width));
    }, { timeout: 5000 });
    await closeAndWait(canvasElement);
  },
};

export const NarrowRoomWrapsTheLinks: Story = {
  name: "In a narrow window the panel stays on the screen, its links in one column and wrapped, none cut off",
  parameters: { viewport: { defaultViewport: "mobile1" } },
  globals: { viewport: { value: "mobile1", isRotated: false } },
  render: () => (
    <NavigationMenu aria-label="Primary">
      <DemoItems />
    </NavigationMenu>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    expect(window.innerWidth).toBeLessThan(640);
    const canvas = within(canvasElement);
    await press(canvas.getByRole("button", { name: "Products" }));
    const link = await canvas.findByRole("link", { name: /Integrations/ });
    const area = link.closest<HTMLElement>('[class*="_viewport_"]')!;
    await settled(area);
    await waitFor(() => {
      const rect = area.getBoundingClientRect();
      expect(rect.right).toBeLessThanOrEqual(window.innerWidth + 1);
      for (const each of area.querySelectorAll("a")) expect(each.getBoundingClientRect().right).toBeLessThanOrEqual(rect.right + 1);
    }, { timeout: 5000 });
    // one column: the four links are stacked
    const tops = [...area.querySelectorAll("a")].map((each) => Math.round(each.getBoundingClientRect().top));
    expect(new Set(tops).size).toBe(tops.length);
    await closeAndWait(canvasElement);
  },
};

export const ADemoLinkStaysOnThePage: Story = {
  name: "A link in a demo keeps the page where it is and still closes the panel",
  render: () => (
    <MenuStage>
      <DemoMenu />
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    const before = window.location.href;
    const trigger = canvas.getByRole("button", { name: "Products" });
    await press(trigger);
    await userEvent.click(await canvas.findByRole("link", { name: /Analytics/ }));
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
    expect(window.location.href).toBe(before);
    await closeAndWait(canvasElement);
  },
};

export const ATallPanelScrolls: Story = {
  name: "A panel taller than the room scrolls inside itself and its last link can be reached",
  render: () => (
    <NavigationMenu aria-label="Primary">
      <TallItems />
    </NavigationMenu>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    await press(canvas.getByRole("button", { name: "Everything" }));
    const last = await canvas.findByRole("link", { name: "Page 40" });
    const area = last.closest<HTMLElement>('[class*="_viewport_"]')!;
    const panel = last.closest<HTMLElement>('[class*="_content_"]')!;
    await settled(area);
    await waitFor(() => expect(area.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight + 1), { timeout: 5000 });
    expect(getComputedStyle(panel).overflowY).toBe("auto");
    expect(panel.scrollHeight).toBeGreaterThan(panel.clientHeight);
    panel.scrollTop = panel.scrollHeight;
    await waitFor(() => {
      const rect = last.getBoundingClientRect();
      expect(last.contains(document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2))).toBe(true);
    });
    await closeAndWait(canvasElement);
  },
};

export const AutoAlignsToTheEndAtTheFarEdge: Story = {
  name: "With panelAlign auto, a menu at the far end of the window lines its panel up with its end edge, on the screen",
  render: () => (
    <MenuStage>
      <Aligned>
        <NavigationMenu aria-label="Primary" panelAlign="auto">
          <RichItems />
        </NavigationMenu>
      </Aligned>
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    const root = canvas.getByRole("navigation", { name: "Primary" });
    await press(canvas.getByRole("button", { name: /Products/ }));
    const link = await canvas.findByRole("link", { name: /Analytics/ });
    const area = link.closest<HTMLElement>('[class*="_viewport_"]')!;
    const frame = area.parentElement!;
    await waitFor(() => expect(frame.dataset.align).toBe("end"), { timeout: 3000 });
    await settled(area);
    await waitFor(() => {
      expect(Math.abs(area.getBoundingClientRect().right - root.getBoundingClientRect().right)).toBeLessThanOrEqual(3);
      expect(area.getBoundingClientRect().left).toBeGreaterThanOrEqual(-1);
    }, { timeout: 5000 });
    await closeAndWait(canvasElement);
  },
};

export const PanelSizesFollowTheTokens: Story = {
  name: "A fixed panel size is that many times the least width, and full spans the bar",
  render: () => (
    <MenuStage height="30rem">
      <Navbar sticky aria-label="Site">
        <Navbar.Brand>dbM</Navbar.Brand>
        <Navbar.Links aria-label="Primary">
          <NavigationMenu panelSize="full">
            <DemoItems />
          </NavigationMenu>
        </Navbar.Links>
      </Navbar>
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    expect(window.innerWidth).toBeGreaterThanOrEqual(768);
    const canvas = within(canvasElement);
    await press(canvas.getByRole("button", { name: "Products" }));
    const link = await canvas.findByRole("link", { name: /Analytics/ });
    const area = link.closest<HTMLElement>('[class*="_viewport_"]')!;
    const header = canvasElement.querySelector("header")!;
    await settled(area);
    await waitFor(() => expect(Math.abs(area.getBoundingClientRect().width - header.getBoundingClientRect().width)).toBeLessThanOrEqual(3), { timeout: 5000 });
    expect(Math.abs(area.getBoundingClientRect().left - header.getBoundingClientRect().left)).toBeLessThanOrEqual(3);
    await closeAndWait(canvasElement);
  },
};

export const AMediumPanelIsTwiceTheLeastWidth: Story = {
  name: "panelSize md is twice the least width",
  render: () => (
    <MenuStage>
      <DemoMenu panelSize="md" />
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    await press(canvas.getByRole("button", { name: "Products" }));
    const link = await canvas.findByRole("link", { name: /Analytics/ });
    const area = link.closest<HTMLElement>('[class*="_viewport_"]')!;
    await settled(area);
    const expected = 2 * tokenLength("--dbm-navigation-menu-panel-min-width") + 2 * tokenPx("--dbm-border-width-1");
    await waitFor(() => expect(Math.abs(area.getBoundingClientRect().width - expected)).toBeLessThanOrEqual(2), { timeout: 5000 });
    await closeAndWait(canvasElement);
  },
};

export const VerticalOpensBesideAndArrowsMoveDown: Story = {
  name: "A vertical menu opens its panel beside the column and ArrowDown moves to the next trigger",
  render: () => (
    <MenuStage height="30rem">
      <div style={{ inlineSize: "14rem" }}>
        <DemoMenu orientation="vertical" />
      </div>
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    const root = canvas.getByRole("navigation", { name: "Primary" });
    const products = canvas.getByRole("button", { name: "Products" });
    await press(products);
    const link = await canvas.findByRole("link", { name: /Analytics/ });
    const area = link.closest<HTMLElement>('[class*="_viewport_"]')!;
    await settled(area);
    expect(area.getBoundingClientRect().left).toBeGreaterThanOrEqual(root.getBoundingClientRect().right - 1);
    await closeAndWait(canvasElement);
    products.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(canvas.getByRole("button", { name: "Solutions" })).toHaveFocus();
  },
};

export const IndicatorSitsOverTheOpenTrigger: Story = {
  name: "The indicator's arrow is centred over the open trigger",
  render: () => (
    <MenuStage>
      <DemoMenu indicator />
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Solutions" });
    await press(trigger);
    await canvas.findByRole("link", { name: /Engineering/ });
    await waitFor(() => {
      const arrow = canvasElement.querySelector<HTMLElement>('[class*="_arrow_"]');
      expect(arrow).not.toBeNull();
      const middle = (rect: DOMRect) => rect.left + rect.width / 2;
      expect(Math.abs(middle(arrow!.getBoundingClientRect()) - middle(trigger.getBoundingClientRect()))).toBeLessThanOrEqual(3);
    }, { timeout: 5000 });
    await closeAndWait(canvasElement);
  },
};

export const ASplitTriggerOpensOnTheLinkAndTheCaret: Story = {
  name: "A split trigger: the link opens the panel when the pointer rests on it, and leaving closes it",
  render: () => (
    <MenuStage>
      <NavigationMenu aria-label="Primary">
        <RichItems splitProducts />
      </NavigationMenu>
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: /Products/ });
    const caret = canvas.getByRole("button", { name: "Products menu" });
    await pointAt(link);
    await waitFor(() => expect(caret).toHaveAttribute("aria-expanded", "true"), { timeout: 3000 });
    // across to the panel, which stays open
    const panelLink = await canvas.findByRole("link", { name: /Analytics/ });
    await settled(panelLink.closest("[data-state]")!);
    await pointAt(panelLink);
    await wait(600);
    expect(caret).toHaveAttribute("aria-expanded", "true");
    await parkPointer();
    await waitFor(() => expect(caret).toHaveAttribute("aria-expanded", "false"), { timeout: 3000 });
    // and the caret is a button of its own
    await press(caret);
    await canvas.findByRole("link", { name: /Analytics/ });
    await closeAndWait(canvasElement);
  },
};

/** The colour a token paints, as the browser computes it. */
function tokenFill(name: string): string {
  const probe = document.createElement("div");
  probe.style.cssText = `position:absolute;visibility:hidden;background-color:var(${name})`;
  document.body.append(probe);
  const color = getComputedStyle(probe).backgroundColor;
  probe.remove();
  return color;
}

export const VerticalMarksTheCurrentPageOnTheStartEdge: Story = {
  name: "In a vertical menu the current page is a bar on the start edge, left to right and right to left",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--dbm-space-6)", inlineSize: "14rem" }}>
      <DemoMenu orientation="vertical" aria-label="Column, left to right" />
      <DemoMenu orientation="vertical" dir="rtl" aria-label="Column, right to left" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const edge = tokenPx("--dbm-border-width-2");
    for (const [name, rtl] of [["Column, left to right", false], ["Column, right to left", true]] as const) {
      const menu = within(canvasElement).getByRole("navigation", { name });
      const current = within(menu).getByRole("link", { name: "Pricing" });
      const link = current.getBoundingClientRect();
      const after = getComputedStyle(current, "::after");
      // a vertical bar, as wide as the line and as tall as the link less its padding
      expect(Number.parseFloat(after.width)).toBeCloseTo(edge, 0);
      expect(Number.parseFloat(after.height)).toBeGreaterThan(edge * 4);
      // on the left in left-to-right text and the right in right-to-left
      expect(Number.parseFloat(rtl ? after.right : after.left)).toBeLessThanOrEqual(1);
      expect(after.bottom === "auto" || Number.parseFloat(after.bottom) > 0).toBe(true);
      expect(link.width).toBeGreaterThan(0);
    }
  },
};

export const AClippingBoxEndsThePanelsRoom: Story = {
  name: "Inside a box narrower than the window the panel ends at the box's edge, its groups wrapping and nothing cut off",
  render: () => (
    <div style={{ inlineSize: "36rem", overflow: "hidden", position: "relative", blockSize: "32rem" }} data-testid="box">
      <DemoNavigation>
        <RichItems />
      </DemoNavigation>
    </div>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    expect(window.innerWidth).toBeGreaterThanOrEqual(768);
    const canvas = within(canvasElement);
    const box = canvas.getByTestId("box");
    await press(canvas.getByRole("button", { name: /Products/ }));
    const link = await canvas.findByRole("link", { name: /Analytics/ });
    const area = link.closest<HTMLElement>('[class*="_viewport_"]')!;
    await settled(area);
    await waitFor(() => {
      expect(area.getBoundingClientRect().right).toBeLessThanOrEqual(box.getBoundingClientRect().right + 1);
      // the footer's text and the feature are inside the panel and the box, whole
      for (const part of [...area.querySelectorAll<HTMLElement>('[class*="_footer_"] span, [class*="_featureBody_"]')]) {
        expect(part.getBoundingClientRect().right).toBeLessThanOrEqual(area.getBoundingClientRect().right + 1);
      }
    }, { timeout: 5000 });
    await closeAndWait(canvasElement);
  },
};

export const ASplitTriggerIsOneSurface: Story = {
  name: "A split trigger's two halves are one surface: the same height as it, and a hover or an open panel tints the whole",
  render: () => (
    <MenuStage>
      <DemoNavigation>
        <RichItems splitProducts />
      </DemoNavigation>
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: /Products/ });
    const caret = canvas.getByRole("button", { name: "Products menu" });
    const wrapper = link.parentElement!;
    const height = Math.round(wrapper.getBoundingClientRect().height);
    // the badge makes the label taller than the caret's own content, and the caret still fills the surface
    expect(Math.round(link.getBoundingClientRect().height)).toBe(height);
    expect(Math.round(caret.getBoundingClientRect().height)).toBe(height);
    const tint = tokenFill("--dbm-bg-brand-subtle");
    expect(getComputedStyle(wrapper).backgroundColor).not.toBe(tint);
    await pointAt(caret);
    await waitFor(() => expect(getComputedStyle(wrapper).backgroundColor).toBe(tint));
    // only the surface is filled: neither half paints a fill of its own
    expect(getComputedStyle(link).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(getComputedStyle(caret).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    await parkPointer();
    await waitFor(() => expect(canvas.queryByRole("link", { name: /Analytics/ })).not.toBeInTheDocument(), { timeout: 4000 });
  },
};

export const AChosenLinkBecomesTheCurrentPage: Story = {
  name: "In a demo, choosing a link makes it the current page and its section's trigger too",
  render: () => (
    <MenuStage>
      <DemoMenu />
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    const before = window.location.href;
    expect(canvas.getByRole("link", { name: "Pricing" })).toHaveAttribute("aria-current", "page");
    const trigger = canvas.getByRole("button", { name: "Products" });
    await press(trigger);
    await userEvent.click(await canvas.findByRole("link", { name: /Security/ }));
    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
    expect(canvas.getByRole("link", { name: "Pricing" })).not.toHaveAttribute("aria-current");
    expect(trigger.className).toMatch(/currentUnderline/);
    await press(trigger);
    expect(await canvas.findByRole("link", { name: /Security/ })).toHaveAttribute("aria-current", "page");
    expect(window.location.href).toBe(before);
    await closeAndWait(canvasElement);
  },
};

export const APanelLinkFillsItsColumn: Story = {
  name: "A link in a panel is the whole width of its column, so a hover tints the row and not only the text",
  render: () => (
    <MenuStage>
      <DemoMenu />
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    await press(canvas.getByRole("button", { name: "Solutions" }));
    // the shorter of the two links is as wide as the cell it is in
    const short = await canvas.findByRole("link", { name: /Support/ });
    const area = short.closest<HTMLElement>('[class*="_viewport_"]')!;
    await settled(area);
    await waitFor(() => expect(Math.abs(short.getBoundingClientRect().width - short.parentElement!.getBoundingClientRect().width)).toBeLessThanOrEqual(1), { timeout: 5000 });
    const longer = canvas.getByRole("link", { name: /Engineering/ });
    expect(Math.abs(short.getBoundingClientRect().width - longer.getBoundingClientRect().width)).toBeLessThanOrEqual(1);
    await closeAndWait(canvasElement);
  },
};

export const ASplitTriggersLineIsUnderBothHalves: Story = {
  name: "A split trigger's current-page line is drawn under the whole surface, the label and the caret",
  render: () => (
    <MenuStage>
      <DemoNavigation currentPath="/products">
        <RichItems splitProducts />
      </DemoNavigation>
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    const link = canvas.getByRole("link", { name: /Products/ });
    const caret = canvas.getByRole("button", { name: "Products menu" });
    const wrapper = link.parentElement!;
    expect(link).toHaveAttribute("aria-current", "page");
    // the line belongs to the wrapper, which is as wide as both halves; the link draws none of its own
    expect(getComputedStyle(link, "::after").content).toBe("none");
    const line = getComputedStyle(wrapper, "::after");
    expect(line.content).not.toBe("none");
    const inset = 2 * tokenLength("--dbm-space-3");
    expect(Math.abs(Number.parseFloat(line.width) - (wrapper.getBoundingClientRect().width - inset))).toBeLessThanOrEqual(1);
    expect(wrapper.getBoundingClientRect().width).toBeGreaterThanOrEqual(link.getBoundingClientRect().width + caret.getBoundingClientRect().width - 1);
  },
};

// --- Review round: targets, badges, right-to-left and a swap of forms ------------------------------------------------------------

export const EveryPanelTargetIsAtLeast24Pixels: Story = {
  name: "Every target in an open panel, a group heading link, a feature, a footer link and a split caret included, is at least 24 × 24 CSS pixels at the smallest and largest size",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--dbm-space-6)" }}>
      {(["xs", "xl"] as const).map((size) => (
        <MenuStage key={size} height="30rem">
          <DemoNavigation size={size} aria-label={`Primary ${size}`}>
            <RichItems splitProducts />
          </DemoNavigation>
        </MenuStage>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    for (const size of ["xs", "xl"] as const) {
      const menu = canvas.getByRole("navigation", { name: `Primary ${size}` });
      const caret = within(menu).getByRole("button", { name: "Products menu" });
      await press(caret);
      await within(menu).findByRole("link", { name: /Analytics/ });
      await settled(menu.querySelector('[class*="_viewport_"]')!);
      for (const target of menu.querySelectorAll<HTMLElement>("a, button")) {
        const rect = target.getBoundingClientRect();
        expect(rect.height, `${size}: ${target.textContent}`).toBeGreaterThanOrEqual(24);
        expect(rect.width, `${size}: ${target.textContent}`).toBeGreaterThanOrEqual(24);
      }
      await closeAndWait(menu);
    }
  },
};

export const ABadgeIsSeenOnTheSolidCurrentLook: Story = {
  name: "On the solid current-page look a badge still reads as a badge: it is not the colour of the fill under it",
  render: () => (
    <MenuStage>
      <DemoNavigation currentVariant="solid" currentPath="/analytics">
        <RichItems />
      </DemoNavigation>
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole("button", { name: /Products/ });
    expect(trigger.className).toMatch(/currentSolid/);
    const badge = trigger.querySelector<HTMLElement>('[class*="_root_"]:not(svg)')!;
    expect(badge).not.toBeNull();
    expect(getComputedStyle(badge).backgroundColor).not.toBe(getComputedStyle(trigger).backgroundColor);
  },
};

export const RightToLeftIndicatorIsOverTheTrigger: Story = {
  name: "In right-to-left text the indicator's arrow is centred over the open trigger",
  render: () => (
    <MenuStage>
      <DemoMenu indicator dir="rtl" />
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole("button", { name: "Solutions" });
    await press(trigger);
    await canvas.findByRole("link", { name: /Engineering/ });
    await waitFor(() => {
      const arrow = canvasElement.querySelector<HTMLElement>('[class*="_arrow_"]');
      expect(arrow).not.toBeNull();
      const middle = (rect: DOMRect) => rect.left + rect.width / 2;
      expect(Math.abs(middle(arrow!.getBoundingClientRect()) - middle(trigger.getBoundingClientRect()))).toBeLessThanOrEqual(3);
    }, { timeout: 5000 });
    await closeAndWait(canvasElement);
  },
};

export const RightToLeftEndAlignmentAndSplitOrder: Story = {
  name: "In right-to-left text an end-aligned panel lines up with the menu's left edge, a split trigger's link is right of its caret, and ArrowLeft moves to the next trigger",
  render: () => (
    <MenuStage>
      <DemoNavigation dir="rtl" panelAlign="end">
        <RichItems splitProducts />
      </DemoNavigation>
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    const root = canvas.getByRole("navigation", { name: "Primary" });
    const link = canvas.getByRole("link", { name: /Products/ });
    const caret = canvas.getByRole("button", { name: "Products menu" });
    expect(link.getBoundingClientRect().left).toBeGreaterThan(caret.getBoundingClientRect().left);
    await press(caret);
    const first = await canvas.findByRole("link", { name: /Analytics/ });
    const area = first.closest<HTMLElement>('[class*="_viewport_"]')!;
    await settled(area);
    await waitFor(() => expect(Math.abs(area.getBoundingClientRect().left - root.getBoundingClientRect().left)).toBeLessThanOrEqual(3), { timeout: 5000 });
    await closeAndWait(canvasElement);
    caret.focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(canvas.getByRole("button", { name: "Solutions" })).toHaveFocus();
  },
};

export const RightToLeftVerticalOpensToTheLeft: Story = {
  name: "In right-to-left text a vertical menu opens its panel to the left of the column",
  render: () => (
    <MenuStage height="30rem">
      <div style={{ inlineSize: "14rem", marginInlineStart: "auto" }}>
        <DemoMenu orientation="vertical" dir="rtl" />
      </div>
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    const root = canvas.getByRole("navigation", { name: "Primary" });
    await press(canvas.getByRole("button", { name: "Products" }));
    const link = await canvas.findByRole("link", { name: /Analytics/ });
    const area = link.closest<HTMLElement>('[class*="_viewport_"]')!;
    await settled(area);
    await waitFor(() => expect(area.getBoundingClientRect().right).toBeLessThanOrEqual(root.getBoundingClientRect().left + 1), { timeout: 5000 });
    await closeAndWait(canvasElement);
  },
};

/** A menu whose form the page swaps, as a width map does when the window crosses its step. */
function SwapDemo() {
  const [presentation, setPresentation] = useState<"mega" | "stacked">("mega");
  useEffect(() => {
    const swap = () => setPresentation((current) => (current === "mega" ? "stacked" : "mega"));
    document.addEventListener("navigation-menu-demo-swap", swap);
    return () => document.removeEventListener("navigation-menu-demo-swap", swap);
  }, []);
  return <DemoMenu presentation={presentation} />;
}

export const FocusSurvivesASwapOfForms: Story = {
  name: "A trigger or link that has keyboard focus keeps it when the menu swaps between the mega and the stacked form",
  render: () => (
    <MenuStage>
      <SwapDemo />
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const swap = () => document.dispatchEvent(new Event("navigation-menu-demo-swap"));
    // a trigger, mega to stacked and back
    canvas.getByRole("button", { name: "Solutions" }).focus();
    swap();
    await waitFor(() => expect(canvasElement.querySelector('[class*="_stackedRoot_"]')).not.toBeNull());
    await waitFor(() => expect(canvas.getByRole("button", { name: "Solutions" })).toHaveFocus());
    swap();
    await waitFor(() => expect(canvasElement.querySelector('[class*="_stackedRoot_"]')).toBeNull());
    await waitFor(() => expect(canvas.getByRole("button", { name: "Solutions" })).toHaveFocus());
    // a top-level link
    canvas.getByRole("link", { name: "Pricing" }).focus();
    swap();
    await waitFor(() => expect(canvas.getByRole("link", { name: "Pricing" })).toHaveFocus());
    swap();
    await waitFor(() => expect(canvas.getByRole("link", { name: "Pricing" })).toHaveFocus());
    // and focus that was somewhere else is left alone
    (document.activeElement as HTMLElement).blur();
    swap();
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(document.activeElement).toBe(document.body);
  },
};

/** The list's direction tells the two forms apart: a row is `mega`, a column is `stacked`. */
const formOf = (canvasElement: HTMLElement, testId: string) =>
  getComputedStyle(canvasElement.querySelector(`[data-testid="${testId}"] ul`)!).flexDirection === "column" ? "stacked" : "mega";
const resizeTo = async (canvasElement: HTMLElement, testId: string, width: number) => {
  canvasElement.querySelector<HTMLElement>(`[data-testid="${testId}"]`)!.style.inlineSize = `${width}px`;
  // the observer reports after layout
  await wait(100);
};

export const AutoFollowsItsRoom: Story = {
  name: "presentation=auto is a row while the items fit and stacked when they do not, both ways, keeping focus",
  render: () => (
    <div data-testid="box" style={{ inlineSize: 900 }}>
      <DemoMenu presentation="auto" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = () => canvasElement.querySelector("nav")!;
    expect(formOf(canvasElement, "box")).toBe("mega");
    canvas.getByRole("button", { name: "Solutions" }).focus();
    await resizeTo(canvasElement, "box", 240);
    await waitFor(() => expect(formOf(canvasElement, "box")).toBe("stacked"));
    await waitFor(() => expect(canvas.getByRole("button", { name: "Solutions" })).toHaveFocus());
    expect(nav().scrollWidth).toBeLessThanOrEqual(240);
    // opening a section of the stacked form leaves it stacked
    await userEvent.click(canvas.getByRole("button", { name: "Products" }));
    await wait(200);
    expect(formOf(canvasElement, "box")).toBe("stacked");
    await userEvent.click(canvas.getByRole("button", { name: "Products" }));
    await resizeTo(canvasElement, "box", 900);
    await waitFor(() => expect(formOf(canvasElement, "box")).toBe("mega"));
  },
};

export const AutoInAFlexHeader: Story = {
  name: "presentation=auto takes only its share of a flex row, so a narrow header stacks it and a wide one does not",
  render: () => (
    <div data-testid="header" style={{ display: "flex", alignItems: "flex-start", gap: 8, inlineSize: 900 }}>
      <span>Brand</span>
      <DemoMenu presentation="auto" />
      <button type="button">Sign in</button>
    </div>
  ),
  play: async ({ canvasElement }) => {
    expect(formOf(canvasElement, "header")).toBe("mega");
    await resizeTo(canvasElement, "header", 320);
    await waitFor(() => expect(formOf(canvasElement, "header")).toBe("stacked"));
    const header = canvasElement.querySelector<HTMLElement>('[data-testid="header"]')!;
    expect(header.scrollWidth).toBeLessThanOrEqual(320);
    await resizeTo(canvasElement, "header", 900);
    await waitFor(() => expect(formOf(canvasElement, "header")).toBe("mega"));
  },
};

function FewerItems() {
  const [all, setAll] = useState(true);
  return (
    <div data-testid="box" style={{ inlineSize: 260 }} dir="rtl">
      <button type="button" onClick={() => setAll(false)}>
        Fewer
      </button>
      <NavigationMenu aria-label="Primary" presentation="auto" dir="rtl">
        <NavigationMenu.List>
          {(all ? ["Overview", "Documentation", "Integrations", "Pricing"] : ["Overview"]).map((label) => (
            <NavigationMenu.Item key={label}>
              <NavigationMenu.Link href={`/${label}`}>{label}</NavigationMenu.Link>
            </NavigationMenu.Item>
          ))}
        </NavigationMenu.List>
      </NavigationMenu>
    </div>
  );
}

export const AutoMeasuresAgainWhenItemsChange: Story = {
  name: "presentation=auto measures again when the items change, right to left as well",
  render: () => <FewerItems />,
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(formOf(canvasElement, "box")).toBe("stacked"));
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Fewer" }));
    await waitFor(() => expect(formOf(canvasElement, "box")).toBe("mega"));
  },
};

export const ACurrentPlaceInAPanelIsMarked: Story = {
  name: "With currentType=location the current link in a panel, a group heading and a featured block are all drawn as current",
  render: () => (
    <MenuStage height="30rem">
      {["/analytics", "/platform", "/launch"].map((path, index) => (
        <NavigationMenu key={path} aria-label={`Sections ${index}`} currentPath={path} currentType="location">
          <RichItems />
        </NavigationMenu>
      ))}
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    const expected = [/Analytics/, /^Platform/, /Launch week/];
    for (const [index, name] of expected.entries()) {
      const menu = within(canvas.getByRole("navigation", { name: `Sections ${index}` }));
      await press(menu.getByRole("button", { name: /^Products/ }));
      const link = await menu.findByRole("link", { name });
      await settled(link.closest("[data-state]")!);
      expect(link).toHaveAttribute("aria-current", "location");
      const drawn = getComputedStyle(link);
      const other = getComputedStyle(menu.getByRole("link", { name: /Automation/ }));
      if (index === 2) expect(getComputedStyle(within(link).getByText("Launch week")).color).not.toBe(other.color);
      else expect(drawn.backgroundColor).not.toBe(other.backgroundColor);
      await closeAndWait(canvasElement);
    }
    await parkPointer();
  },
};

export const AFullPanelUnderItsItemStaysInTheBox: Story = {
  name: "viewport=false with panelSize=full spans the positioned box, not past it",
  render: () => (
    <MenuStage>
      <div data-testid="box" style={{ position: "relative" }}>
        <DemoMenu viewport={false} panelSize="full" panelAlign="center" />
      </div>
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    const box = canvas.getByTestId("box").getBoundingClientRect();
    await press(canvas.getByRole("button", { name: "Solutions" }));
    const link = await canvas.findByRole("link", { name: /Engineering/ });
    const panel = link.closest<HTMLElement>('[class*="_contentOwn_"]')!;
    await settled(panel);
    const rect = panel.getBoundingClientRect();
    expect(rect.left).toBeCloseTo(box.left, 0);
    expect(rect.right).toBeCloseTo(box.right, 0);
    expect(rect.top).toBeGreaterThanOrEqual(box.bottom);
    await closeAndWait(canvasElement);
    await parkPointer();
  },
};

export const AVerticalOwnPanelSitsBesideItsTrigger: Story = {
  name: "Vertical with viewport=false, a centred or end panel stays beside the triggers and not over them",
  render: () => (
    <MenuStage height="30rem">
      {(["center", "end"] as const).map((align) => (
        <div key={align} style={{ inlineSize: "14rem" }}>
          <DemoMenu aria-label={align} orientation="vertical" viewport={false} panelAlign={align} />
        </div>
      ))}
    </MenuStage>
  ),
  play: async ({ canvasElement }) => {
    await parkPointer();
    const canvas = within(canvasElement);
    for (const align of ["center", "end"]) {
      const trigger = within(canvas.getByRole("navigation", { name: align })).getByRole("button", { name: "Solutions" });
      await press(trigger);
      const link = await within(canvas.getByRole("navigation", { name: align })).findByRole("link", { name: /Engineering/ });
      const panel = link.closest<HTMLElement>('[class*="_contentOwn_"]')!;
      await settled(panel);
      expect(panel.getBoundingClientRect().left).toBeGreaterThanOrEqual(trigger.getBoundingClientRect().right);
      await closeAndWait(canvasElement);
    }
    await parkPointer();
  },
};
