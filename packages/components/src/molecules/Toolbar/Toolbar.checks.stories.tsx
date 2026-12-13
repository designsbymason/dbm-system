import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { Navbar } from "../../organisms/Navbar";
import { Toolbar } from "./Toolbar";

// Hidden real-browser checks (guidelines/adr/0013): what jsdom can't do, which is real layout and hit-testing across a scrolled page.
const meta: Meta = {
  title: "Components/Toolbar/Checks",
  id: "molecules-inputs-toolbar-checks",
  tags: ["!dev"],
  parameters: { layout: "fullscreen" },
};

export default meta;

type Story = StoryObj;

const actions = Array.from({ length: 14 }, (_, index) => `Action ${index + 1}`);

export const ScrollButtonStaysUnderAStickyBar: Story = {
  name: "A scroll button stays under a sticky bar the page scrolls it beneath",
  render: () => (
    <div>
      <Navbar sticky aria-label="Site">
        <span>Site header</span>
      </Navbar>
      <div style={{ height: "20rem" }}>Content above the toolbar</div>
      <div style={{ inlineSize: "22rem" }}>
        <Toolbar aria-label="Actions">
          {actions.map((action) => (
            <Toolbar.Button key={action}>{action}</Toolbar.Button>
          ))}
        </Toolbar>
      </div>
      <div style={{ height: "90rem" }}>Content below the toolbar</div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bar = canvas.getByRole("banner");
    const toolbar = canvas.getByRole("toolbar", { name: "Actions" });
    // The scroll buttons are for a pointer and hidden from assistive technology, so they are found by their place: the last one is the end button.
    const buttons = Array.from(canvasElement.querySelectorAll<HTMLElement>('button[aria-hidden="true"]'));
    const button = buttons[buttons.length - 1] as HTMLElement;
    await waitFor(() => expect(getComputedStyle(button).pointerEvents).not.toBe("none"));
    // Scroll the page until the toolbar's top edge is 20px under the bar's bottom edge, so the button and the bar overlap. The bar changes height
    // once it sticks, so measure again after each scroll until the edge has settled.
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const wanted = bar.getBoundingClientRect().bottom - 20;
      const gap = toolbar.getBoundingClientRect().top - wanted;
      if (Math.abs(gap) < 2) break;
      window.scrollTo(0, window.scrollY + gap);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    await waitFor(() => expect(button.getBoundingClientRect().top).toBeLessThan(bar.getBoundingClientRect().bottom - 14));
    // A point inside the button and inside the bar, above the arrow itself: whatever is drawn there is what a click would reach.
    const box = button.getBoundingClientRect();
    const hit = document.elementFromPoint(box.left + box.width / 2, bar.getBoundingClientRect().bottom - 14);
    await expect(hit).not.toBeNull();
    await expect(bar.contains(hit)).toBe(true);
  },
};

export const DisabledScrollingBarTakesFocus: Story = {
  name: "A scrolling bar with every item disabled is focusable; one with an item to focus, or that fits, is not",
  render: () => (
    <div style={{ inlineSize: 240 }}>
      <Toolbar aria-label="All disabled" disabled>
        {actions.map((action) => (
          <Toolbar.Button key={action}>{action}</Toolbar.Button>
        ))}
      </Toolbar>
      <Toolbar aria-label="Usable">
        {actions.map((action) => (
          <Toolbar.Button key={action}>{action}</Toolbar.Button>
        ))}
      </Toolbar>
      <Toolbar aria-label="Fits" disabled>
        <Toolbar.Button>One</Toolbar.Button>
      </Toolbar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const bar = (name: string) => within(canvasElement).getByRole("toolbar", { name });
    await waitFor(() => expect(bar("All disabled")).toHaveAttribute("tabindex", "0"));
    bar("All disabled").focus();
    expect(bar("All disabled")).toHaveFocus();
    // The primitive's own tab stop stands on a bar with items, and a bar that fits has none.
    expect(bar("Fits").getAttribute("tabindex")).toBe("-1");
    expect(bar("Usable").scrollWidth).toBeGreaterThan(bar("Usable").clientWidth);
    expect(bar("Fits").scrollWidth).toBeLessThanOrEqual(bar("Fits").clientWidth);
  },
};

export const AlignedScrollingBarReachesEveryItem: Story = {
  name: "An aligned bar that scrolls can still be scrolled to its first item",
  render: () => (
    <div style={{ inlineSize: 200 }}>
      {(["center", "end"] as const).map((align) => (
        <Toolbar key={align} aria-label={align} align={align} fullWidth>
          {actions.map((action) => (
            <Toolbar.Button key={action}>{action}</Toolbar.Button>
          ))}
        </Toolbar>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const align of ["center", "end"]) {
      const bar = within(canvasElement).getByRole("toolbar", { name: align });
      bar.scrollLeft = 0;
      const first = within(bar).getByRole("button", { name: "Action 1" });
      await expect(first.getBoundingClientRect().left).toBeGreaterThanOrEqual(bar.getBoundingClientRect().left - 0.5);
    }
  },
};

export const WrappingGroupStaysInside: Story = {
  name: "A group in a wrapping bar wraps its own items",
  render: () => (
    <div data-testid="box" style={{ inlineSize: 200 }}>
      <Toolbar aria-label="Actions" overflow="wrap">
        <Toolbar.Group aria-label="Group">
          {actions.map((action) => (
            <Toolbar.Button key={action}>{action}</Toolbar.Button>
          ))}
        </Toolbar.Group>
      </Toolbar>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const right = within(canvasElement).getByTestId("box").getBoundingClientRect().right;
    for (const button of within(canvasElement).getAllByRole("button")) {
      await expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(right + 0.5);
    }
  },
};
