import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor, within } from "storybook/test";
import { Link } from "../../atoms/Link";
import { Text } from "../../atoms/Text";
import { Navbar } from "../../organisms/Navbar";
import { Table } from "./Table";

// Hidden real-browser checks (guidelines/adr/0013): what jsdom can't do, which is real layout and hit-testing across a scrolled page.
const meta: Meta = {
  title: "Components/Table/Checks",
  id: "molecules-data-display-table-checks",
  tags: ["!dev"],
  parameters: { layout: "fullscreen" },
};

export default meta;

type Story = StoryObj;

const rows = Array.from({ length: 40 }, (_, index) => index + 1);

export const PinnedPartsStayUnderAStickyBar: Story = {
  name: "A pinned header and column stay under a sticky bar the page scrolls them beneath",
  render: () => (
    <div>
      <Navbar sticky aria-label="Site">
        <span>Site header</span>
      </Navbar>
      <div style={{ height: "20rem" }}>Content above the table</div>
      <Table stickyHeader stickyFirstColumn maxHeight="20rem" aria-label="People">
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>Name</Table.HeaderCell>
            <Table.HeaderCell>Role</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {rows.map((row) => (
            <Table.Row key={row}>
              <Table.Cell>Person {row}</Table.Cell>
              <Table.Cell>Role {row}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
      <div style={{ height: "90rem" }}>Content below the table</div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const bar = canvas.getByRole("banner");
    const table = canvas.getByRole("table", { name: "People" });
    const frame = table.parentElement as HTMLElement;
    // Scroll the page until the table's top edge is half way under the bar, so the pinned header cell and the bar overlap.
    const frameTop = frame.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, frameTop - bar.getBoundingClientRect().height / 2);
    const header = canvas.getByRole("columnheader", { name: "Name" });
    await waitFor(() => expect(header.getBoundingClientRect().top).toBeLessThan(bar.getBoundingClientRect().bottom));
    // The corner cell (header and first column pinned) is the table's topmost layer: if it is not above the bar, nothing of the table is.
    const cell = header.getBoundingClientRect();
    const barBox = bar.getBoundingClientRect();
    const x = cell.left + 8;
    const y = Math.max(cell.top, barBox.top) + 4;
    await expect(y).toBeLessThan(Math.min(cell.bottom, barBox.bottom));
    const hit = document.elementFromPoint(x, y);
    await expect(hit).not.toBeNull();
    await expect(bar.contains(hit)).toBe(true);
  },
};

const luminance = (color: string) => {
  const [r = 0, g = 0, b = 0] = (color.match(/[\d.]+/g) ?? []).map((part) => {
    const value = Number(part) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// A chosen row draws the same fill and takes the same stronger text steps as a hovered one, and needs no pointer to show.
export const ChosenRowKeepsTextContrast: Story = {
  name: "A link and dim text in a chosen row clear 4.5:1 on its fill",
  render: () => (
    <Table aria-label="Files">
      <Table.Body>
        <Table.Row selected>
          <Table.Cell>
            <Link href="#report">Report</Link> <Text as="span" color="tertiary">Draft</Text>
          </Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const row = canvas.getByRole("row");
    await waitFor(() => {
      const fill = luminance(getComputedStyle(row).backgroundColor);
      for (const text of [canvas.getByRole("link"), canvas.getByText("Draft")]) {
        const ink = luminance(getComputedStyle(text).color);
        expect((Math.max(ink, fill) + 0.05) / (Math.min(ink, fill) + 0.05)).toBeGreaterThanOrEqual(4.5);
      }
    });
  },
};

export const FocusIsNeverUnderThePinnedHeader: Story = {
  name: "A control focused under a pinned header is scrolled out from under it",
  render: () => (
    <div style={{ padding: "var(--dbm-space-4)" }}>
      <Table stickyHeader maxHeight="16rem" aria-label="Focus under the header">
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell>Name</Table.HeaderCell>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {rows.map((row) => (
            <Table.Row key={row}>
              <Table.Cell>
                <button type="button">Person {row}</button>
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const table = canvas.getByRole("table");
    const frame = table.parentElement!;
    const header = table.querySelector("th")!;
    const button = canvas.getByRole("button", { name: "Person 10" });
    // Put the button halfway under the header, where a browser counts it as in view and does not scroll.
    frame.scrollTop += button.getBoundingClientRect().top - header.getBoundingClientRect().top;
    button.focus({ focusVisible: true } as FocusOptions);
    await waitFor(() =>
      expect(button.getBoundingClientRect().top).toBeGreaterThanOrEqual(header.getBoundingClientRect().bottom),
    );

    // Focusing the scroll area itself leaves it where it was.
    frame.scrollTop = 120;
    const before = frame.scrollTop;
    frame.focus({ focusVisible: true } as FocusOptions);
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await expect(frame.scrollTop).toBe(before);
  },
};

export const PinnedColumnsNeverHideFocusOrContent: Story = {
  name: "Focus comes out from behind a pinned column, and columns too wide to pin are let go",
  render: () => (
    <div style={{ width: "30rem" }} data-testid="box">
      <Table stickyFirstColumn stickyLastColumn stickyHeader maxHeight="16rem" tone="brand" aria-label="Pinned and wide">
        <Table.Header>
          <Table.Row>
            <Table.HeaderCell colSpan={6}>Group</Table.HeaderCell>
          </Table.Row>
          <Table.Row>
            {[0, 1, 2, 3, 4, 5].map((column) => (
              <Table.HeaderCell key={column} style={{ minWidth: "7rem" }}>
                <Link href="#column">Column {column}</Link>
              </Table.HeaderCell>
            ))}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            {[0, 1, 2, 3, 4, 5].map((column) => (
              <Table.Cell key={column}>
                <button type="button">Button {column}</button>
              </Table.Cell>
            ))}
          </Table.Row>
        </Table.Body>
      </Table>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const table = canvas.getByRole("table");
    const frame = table.parentElement!;
    const frames = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));

    // The two header rows stay one under the other when pinned.
    const [group, names] = Array.from(table.querySelectorAll("thead tr"), (row) => row.firstElementChild!);
    await expect(names!.getBoundingClientRect().top).toBeGreaterThanOrEqual(group!.getBoundingClientRect().bottom - 1);

    // A link in the solid header takes the header's text colour.
    const link = canvas.getByRole("link", { name: "Column 0" });
    await expect(getComputedStyle(link).color).toBe(getComputedStyle(link.closest("th")!).color);

    frame.scrollLeft = frame.scrollWidth;
    await frames();
    const button = canvas.getByRole("button", { name: "Button 2" });
    button.focus({ focusVisible: true } as FocusOptions);
    const pinned = canvas.getByRole("button", { name: "Button 0" }).closest("td")!;
    await waitFor(() =>
      expect(button.getBoundingClientRect().left).toBeGreaterThanOrEqual(pinned.getBoundingClientRect().right),
    );

    // Too narrow for both pinned columns: they scroll with the rest.
    canvas.getByTestId("box").style.width = "15rem";
    await waitFor(() => expect(table.querySelector("tbody")!).toHaveAttribute("data-pins-released"));
    frame.scrollLeft = frame.scrollWidth;
    await waitFor(() => expect(pinned.getBoundingClientRect().right).toBeLessThan(frame.getBoundingClientRect().left));
  },
};
