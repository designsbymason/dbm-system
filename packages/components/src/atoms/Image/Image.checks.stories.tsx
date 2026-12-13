import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Image } from "./Image";

// Hidden real-browser checks (guidelines/adr/0013): what jsdom can't do, which is real layout.
const meta: Meta = {
  title: "Components/Image/Checks",
  id: "atoms-media-image-checks",
  tags: ["!dev"],
  parameters: { layout: "padded" },
};

export default meta;

type Story = StoryObj;

const picture = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="gray"/></svg>')}`;

export const AWidthGivesWayToANarrowContainer: Story = {
  name: "An Image wider than its container shrinks to it, keeping its ratio; one that fits keeps its width",
  render: () => (
    <div style={{ inlineSize: 200 }}>
      <Image data-testid="wide" src={picture} alt="Wide" width={320} aspectRatio={16 / 9} />
      <Image data-testid="small" src={picture} alt="Small" width={120} aspectRatio={16 / 9} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const box = (id: string) => canvasElement.querySelector(`[data-testid="${id}"]`)!.getBoundingClientRect();
    expect(box("wide").width).toBe(200);
    expect(box("wide").height).toBeCloseTo(112.5, 0);
    expect(box("small").width).toBe(120);
  },
};
