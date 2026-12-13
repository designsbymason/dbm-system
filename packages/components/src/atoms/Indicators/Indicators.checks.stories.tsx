import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, userEvent, within } from "storybook/test";
import { send } from "../../molecules/CodeBlock/browserProtocol";
import { Indicators } from "./Indicators";
import type { IndicatorsProps } from "./Indicators.types";

// Hidden real-browser checks (guidelines/adr/0013): forced colours and a right-to-left row, which jsdom can't draw.
const meta: Meta = {
  title: "Components/Indicators/Checks",
  id: "atoms-media-indicators-checks",
  tags: ["!dev"],
};

export default meta;

type Story = StoryObj;

function Demo(props: Partial<IndicatorsProps>) {
  const [index, setIndex] = useState(0);
  return <Indicators count={4} {...props} activeIndex={index} onIndexChange={setIndex} />;
}

export const ForcedColors: Story = {
  name: "Every step still shows, and the active one differs, in forced colours — layout test",
  render: () => (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--dbm-space-4)", background: "Canvas" }}>
      <Demo variant="dots" />
      <Demo variant="outlined" />
      <Demo variant="bars" />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const emulate = (value: "active" | "none") =>
      send("Emulation.setEmulatedMedia", { features: [{ name: "forced-colors", value }] });
    await emulate("active");
    try {
      await new Promise((resolve) => setTimeout(resolve, 200));
      await expect(window.matchMedia("(forced-colors: active)").matches).toBe(true);
      const groups = within(canvasElement).getAllByRole("group");
      const page = getComputedStyle(groups[0]!.parentElement!.parentElement!).backgroundColor;
      for (const [row, group] of groups.entries()) {
        const [active, inactive] = within(group).getAllByRole("button").map((dot) => getComputedStyle(dot));
        const outlined = row === 1;
        const mark = outlined ? inactive!.borderTopColor : inactive!.backgroundColor;
        await expect(mark).not.toBe(page);
        await expect(active!.backgroundColor).not.toBe(page);
        await expect(active!.backgroundColor).not.toBe(inactive!.backgroundColor);
      }
    } finally {
      await send("Emulation.setEmulatedMedia", { features: [] });
    }
  },
};

export const RightToLeft: Story = {
  name: "Right to left the row runs from the right and ArrowLeft goes to the dot on the left — keyboard test",
  render: () => (
    <div lang="fa">
      <Demo
        dir="rtl"
        aria-label="اسلایدها"
        getLabel={(index) => `رفتن به اسلاید ${(index + 1).toLocaleString("fa")}`}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const dots = within(canvasElement).getAllByRole("button");
    const left = (index: number) => dots[index]!.getBoundingClientRect().left;
    await expect(left(1)).toBeLessThan(left(0));
    dots[0]!.focus();
    await userEvent.keyboard("{ArrowLeft}");
    await expect(dots[1]).toHaveAttribute("aria-current", "true");
    await expect(dots[1]).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(dots[0]).toHaveAttribute("aria-current", "true");
  },
};
