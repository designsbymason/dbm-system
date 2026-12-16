import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { ToggleGroup } from "./ToggleGroup";

// Hidden, real-browser checks (`!dev`): where words wrap in a narrow group.
const meta: Meta = {
  title: "Components/ToggleGroup/Checks",
  id: "molecules-inputs-togglegroup-checks",
  tags: ["!dev"],
  parameters: { layout: "padded" },
};

export default meta;

type Story = StoryObj;

const names = ["Overview", "Permissions", "Integrations", "Notifications"];
const items = names.map((name) => (
  <ToggleGroup.Item key={name} value={name}>
    {name}
  </ToggleGroup.Item>
));

export const NarrowGroupsKeepWordsWhole: Story = {
  name: "A narrow spaced row takes more lines, and a column gives the label its padding, before a word breaks",
  render: () => (
    <div style={{ display: "grid", gap: "var(--dbm-space-4)" }}>
      <div style={{ inlineSize: "15rem" }}>
        <ToggleGroup aria-label="Spaced" fullWidth attached={false}>
          {items}
        </ToggleGroup>
      </div>
      <div style={{ inlineSize: "7.5rem" }}>
        <ToggleGroup aria-label="Column" fullWidth orientation="vertical">
          {items}
        </ToggleGroup>
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const item of canvasElement.querySelectorAll("button")) {
      const range = document.createRange();
      range.selectNodeContents(item.querySelector("span") as HTMLElement);
      expect(range.getClientRects().length, item.textContent ?? "").toBe(1);
    }
    for (const group of canvasElement.querySelectorAll('[role="group"], [role="radiogroup"]')) {
      expect(group.scrollWidth).toBeLessThanOrEqual(group.clientWidth);
    }
  },
};
