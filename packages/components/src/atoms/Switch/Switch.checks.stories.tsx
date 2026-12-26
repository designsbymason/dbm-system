import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, waitFor, within } from "storybook/test";
import { send } from "../../molecules/CodeBlock/browserProtocol";
import { Switch } from "./Switch";
import { Tooltip } from "../Tooltip";

// Hidden real-browser checks (guidelines/adr/0013): forced colours, real keys, hit areas and reflow, which jsdom can't see.
const meta: Meta = {
  title: "Components/Switch/Checks",
  id: "atoms-inputs-switch-checks",
  tags: ["!dev"],
};

export default meta;

type Story = StoryObj;

async function press(key: " " | "Enter") {
  const code = key === " " ? "Space" : "Enter";
  const windowsVirtualKeyCode = key === " " ? 32 : 13;
  const text = key === " " ? " " : "\r";
  await send("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode, text });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode });
}

export const RealKeys: Story = {
  name: "Space and Enter both toggle — keyboard test",
  render: () => <Switch>Email notifications</Switch>,
  play: async ({ canvasElement }) => {
    const toggle = within(canvasElement).getByRole("switch");
    toggle.focus();
    await press(" ");
    await waitFor(() => expect(toggle).toHaveAttribute("aria-checked", "true"));
    await press("Enter");
    await waitFor(() => expect(toggle).toHaveAttribute("aria-checked", "false"));
  },
};

function Saving() {
  const [loading, setLoading] = useState(false);
  return (
    <Switch isLoading={loading} onCheckedChange={() => setLoading(true)}>
      Sync
    </Switch>
  );
}

export const LoadingKeepsFocus: Story = {
  name: "Turning isLoading on under the keyboard keeps focus and ignores presses — keyboard test",
  render: () => <Saving />,
  play: async ({ canvasElement }) => {
    const toggle = within(canvasElement).getByRole("switch");
    toggle.focus();
    await press(" ");
    await waitFor(() => expect(toggle).toHaveAttribute("aria-busy", "true"));
    await expect(toggle).toHaveFocus();
    await press(" ");
    await press("Enter");
    await expect(toggle).toHaveAttribute("aria-checked", "true");
    await expect(toggle).toHaveFocus();
  },
};

export const ForcedColors: Story = {
  name: "The track, thumb and state still show in forced colours — layout test",
  render: () => (
    <div style={{ display: "flex", gap: "var(--dbm-space-4)", background: "Canvas" }}>
      <Switch aria-label="Off" />
      <Switch aria-label="On" defaultChecked />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const emulate = (value: "active" | "none") =>
      send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value }] });
    await emulate("active");
    try {
      await new Promise((resolve) => setTimeout(resolve, 400));
      await expect(window.matchMedia("(forced-colors: active)").matches).toBe(true);
      const [off, on] = within(canvasElement).getAllByRole("switch") as [HTMLElement, HTMLElement];
      const page = getComputedStyle(off.parentElement!).backgroundColor;
      const thumb = (element: HTMLElement) => getComputedStyle(element.firstElementChild!).backgroundColor;
      // The off track is an edge with a solid thumb; the on track is a solid fill.
      await expect(getComputedStyle(off).boxShadow).not.toBe("none");
      await expect(getComputedStyle(off).forcedColorAdjust).toBe("none");
      await expect(thumb(off)).not.toBe(page);
      await expect(getComputedStyle(on).backgroundColor).not.toBe(page);
      await expect(getComputedStyle(on).backgroundColor).not.toBe(getComputedStyle(off).backgroundColor);
      await expect(thumb(on)).not.toBe(getComputedStyle(on).backgroundColor);
    } finally {
      await send("Emulation.setEmulatedMedia", { features: [] });
    }
  },
};

export const SmallTarget: Story = {
  name: "The smallest switch is still 24px tall to press — layout test",
  render: () => (
    <div style={{ padding: "var(--dbm-space-6)" }}>
      <Switch size="xs" aria-label="Wifi" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const toggle = within(canvasElement).getByRole("switch");
    const box = toggle.getBoundingClientRect();
    await expect(box.height).toBeLessThan(24);
    for (const offset of [-11.5, 11.5]) {
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2 + offset);
      await expect(toggle.contains(hit)).toBe(true);
    }
  },
};

export const LongLabel: Story = {
  name: "A long unbroken label wraps instead of widening the page — layout test",
  render: () => (
    <div style={{ width: "200px" }}>
      <Switch>{"notifications".repeat(8)}</Switch>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = within(canvasElement).getByRole("switch").closest("div")!;
    await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth);
  },
};

// A `Tooltip` puts its own `data-state` on the element it wraps. The chosen look is read from ARIA, so it survives.
export const WrappedInTooltip: Story = {
  name: "Wrapped in a tooltip, a switch stays on — interaction test",
  tags: ["!dev"],
  render: () => (
    <div style={{ display: "flex", gap: "var(--dbm-space-8)", padding: "var(--dbm-space-8)" }}>
      <Tooltip content="Tip">
        <Switch aria-label="Wrapped" defaultChecked />
      </Tooltip>
      <Switch aria-label="Plain" defaultChecked />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const look = (element: Element) => {
      const style = getComputedStyle(element);
      return [style.backgroundColor, style.borderTopColor, style.color];
    };
    const canvas = within(canvasElement);
    await expect(look(canvas.getByRole("switch", { name: "Wrapped" }))).toEqual(look(canvas.getByRole("switch", { name: "Plain" })));
  },
};
