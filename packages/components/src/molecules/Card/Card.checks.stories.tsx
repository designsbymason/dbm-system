import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent } from "storybook/test";
import { Button } from "../../atoms/Button";
import { Heading } from "../../atoms/Heading";
import { Link } from "../../atoms/Link";
import { Card } from "./Card";

// Hidden real-browser checks (guidelines/adr/0013): what jsdom can't do, which is real layout and computed colour.
const meta: Meta = {
  title: "Components/Card/Checks",
  id: "molecules-data-display-card-checks",
  tags: ["!dev"],
};

export default meta;

type Story = StoryObj;

export const NarrowCardKeepsEverythingInView: Story = {
  name: "A media link's focus ring is inside it, header actions drop under the title, and tinted header links are readable",
  render: () => (
    <div style={{ inlineSize: "15rem" }}>
      <Card>
        <Card.Media>
          <a href="#media" aria-label="View the retreat">
            <div style={{ blockSize: "6rem" }} />
          </a>
        </Card.Media>
      </Card>
      <Card tone="brand">
        <Card.Header data-testid="header">
          <Heading level={3} size="sm">
            Quarterly infrastructure report
          </Heading>
          <Button size="sm">Download report</Button>
        </Card.Header>
      </Card>
      <Card tone="danger">
        <Card.Header data-testid="linked">
          <Link href="#retry">Retry the payment</Link>
        </Card.Header>
      </Card>
    </div>
  ),
  play: async ({ canvas }) => {
    await userEvent.tab();
    const link = canvas.getByRole("link", { name: "View the retreat" });
    await expect(link).toHaveFocus();
    const ring = getComputedStyle(link);
    await expect(ring.outlineStyle).toBe("solid");
    await expect(parseFloat(ring.outlineOffset)).toBeLessThanOrEqual(-parseFloat(ring.outlineWidth));

    const header = canvas.getByTestId("header");
    const title = canvas.getByRole("heading").getBoundingClientRect();
    const action = canvas.getByRole("button").getBoundingClientRect();
    await expect(action.top).toBeGreaterThanOrEqual(title.bottom);
    await expect(action.right).toBeLessThanOrEqual(header.getBoundingClientRect().right);
    await expect(title.width).toBeGreaterThan(header.clientWidth / 2);

    const toned = canvas.getByRole("link", { name: "Retry the payment" });
    const expected = document.createElement("span");
    expected.style.color = "var(--dbm-text-link-strong)";
    canvas.getByTestId("linked").append(expected);
    await expect(getComputedStyle(toned).color).toBe(getComputedStyle(expected).color);
    expected.remove();
  },
};
