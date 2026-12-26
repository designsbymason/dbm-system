import type { Meta, StoryObj } from "@storybook/react-vite";
import customBase from "@dbm-system/tokens/css/custom-theme.css?raw";
import purpleDark from "@dbm-system/tokens/css/purple-dark.css?raw";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../atoms/Button";
import { Code } from "../atoms/Code";
import { Kbd } from "../atoms/Kbd";
import { Link } from "../atoms/Link";
import { ThemeProvider } from "../atoms/ThemeProvider";
import { Card } from "../molecules/Card";
import { CodeBlock } from "../molecules/CodeBlock";
import { Popover } from "../molecules/Popover";
import { Slider } from "../molecules/Slider";
import { Table } from "../molecules/Table";
import { Dialog } from "../organisms/Dialog";
import baseline from "../../../tokens/scripts/theme-baseline.json";
import pageStyles from "../base.css?raw";

// A theme that is not one of ours: any name, an older copy that lacks newer tokens, and a brand on the shipped base (ADR-0287,
// ADR-0288). What each draws is the cascade's doing, so it is read in a real browser. Hidden from the sidebar and the Docs page,
// and still run as tests (07 §4.2).
const meta: Meta = {
  title: "Foundations/Checks/Custom theme",
  tags: ["!dev"],
  parameters: { layout: "padded" },
};

export default meta;

type Story = StoryObj;

/** Runs `check` with a stylesheet added and puts the page back after. */
async function withStyles(css: string, check: () => Promise<void> | void) {
  const root = document.documentElement;
  const before = root.dataset.theme;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.append(style);
  try {
    await check();
  } finally {
    style.remove();
    if (before === undefined) delete root.dataset.theme;
    else root.dataset.theme = before;
  }
}

const show = (theme: string) => {
  document.documentElement.dataset.theme = theme;
};

const Surfaces = () => (
  <div style={{ display: "grid", gap: "var(--dbm-space-4)" }}>
    <Card variant="elevated" data-testid="card">
      <Card.Body>Card</Card.Body>
    </Card>
    <Slider aria-label="Volume" defaultValue={25} />
    <Popover open modal={false}>
      <Popover.Trigger asChild>
        <Button>Open</Button>
      </Popover.Trigger>
      <Popover.Content aria-label="Details">Popover</Popover.Content>
    </Popover>
    <Dialog defaultOpen modal={false}>
      <Dialog.Content>
        <Dialog.Header>
          <Dialog.Title>Dialog</Dialog.Title>
        </Dialog.Header>
      </Dialog.Content>
    </Dialog>
  </div>
);

/** The shadow and the edge of each raised surface, and the browser's own colour scheme. */
function elevation() {
  const read = (element: Element | null | undefined) => {
    const { boxShadow, borderTopColor } = getComputedStyle(element!);
    return `${boxShadow} / ${borderTopColor}`;
  };
  const dialogs = [...document.querySelectorAll('[role="dialog"]')];
  return {
    card: read(document.querySelector('[data-testid="card"]')),
    thumb: read(document.querySelector('[role="slider"]')),
    popover: read(dialogs.find((element) => element.textContent?.includes("Popover"))),
    dialog: read(dialogs.find((element) => element.textContent?.includes("Dialog"))),
    scheme: getComputedStyle(document.documentElement).colorScheme,
  };
}

const still = "*,*::before,*::after{transition:none!important;animation:none!important}";

export const AnyNameGetsTheDarkElevation: Story = {
  render: () => <Surfaces />,
  play: async () => {
    await withStyles(`${still}${pageStyles}${purpleDark.replace("purple-dark", "forge")}`, async () => {
      await waitFor(() => expect(document.querySelectorAll('[role="dialog"]').length).toBe(2));
      show("purple-light");
      const light = elevation();
      show("purple-dark");
      const dark = elevation();
      show("forge");
      await expect(elevation()).toEqual(dark);
      await expect(dark.scheme).toBe("dark");
      await expect(light.scheme).toBe("light");
      for (const part of ["card", "thumb", "popover", "dialog"] as const) await expect(dark[part]).not.toBe(light[part]);
    });
  },
};

const Row = () => (
  <Table aria-label="Plans">
    <Table.Body>
      <Table.Row selected>
        <Table.Cell>
          <Link href="#plan">Plan</Link>
        </Table.Cell>
      </Table.Row>
    </Table.Body>
  </Table>
);

/** `purple-dark` as someone copied it before the newer tokens existed. */
const older = purpleDark
  .replace("purple-dark", "older-dark")
  .split("\n")
  .filter((line) => {
    const name = /^\s*(--dbm-[a-z0-9-]+):/.exec(line)?.[1];
    return name === undefined || baseline.includes(name);
  })
  .join("\n");

export const AnOlderCopyKeepsItsLinkAndElevation: Story = {
  render: () => (
    <>
      <Row />
      <Surfaces />
    </>
  ),
  play: async ({ canvasElement }) => {
    await expect(older).not.toContain("--dbm-text-link-strong");
    await expect(older).not.toContain("--dbm-shadow-md");
    await withStyles(`${still}${pageStyles}${older}`, async () => {
      await waitFor(() => expect(document.querySelectorAll('[role="dialog"]').length).toBe(2));
      show("purple-dark");
      const dark = elevation();
      const surface = getComputedStyle(document.documentElement).getPropertyValue("--dbm-text-link");
      show("older-dark");
      await expect(elevation()).toEqual(dark);
      const link = canvasElement.querySelector('a[href="#plan"]')!;
      const probe = document.createElement("span");
      probe.style.color = surface;
      canvasElement.append(probe);
      await expect(getComputedStyle(link).color).toBe(getComputedStyle(probe).color);
      probe.remove();
    });
  },
};

export const ABrandOnTheBaseWinsInAnyImportOrder: Story = {
  render: () => <Button>Save</Button>,
  play: async ({ canvasElement }) => {
    const button = within(canvasElement).getByRole("button");
    const brand = ':root[data-theme="harbor-light"]{--dbm-bg-brand:rgb(1, 2, 3)}:root[data-theme="harbor-dark"]{--dbm-bg-brand:rgb(200, 210, 220)}';
    for (const css of [`${customBase}${brand}`, `${brand}${customBase}`]) {
      await withStyles(`${still}${css}`, async () => {
        show("purple-dark");
        const surface = getComputedStyle(document.documentElement).getPropertyValue("--dbm-bg-surface");
        const shipped = getComputedStyle(button).backgroundColor;
        show("harbor-light");
        await expect(getComputedStyle(button).backgroundColor).toBe("rgb(1, 2, 3)");
        show("harbor-dark");
        await expect(getComputedStyle(button).backgroundColor).toBe("rgb(200, 210, 220)");
        await expect(getComputedStyle(document.documentElement).getPropertyValue("--dbm-bg-surface")).toBe(surface);
        // A shipped theme beside it is untouched.
        show("emerald-dark");
        await expect(getComputedStyle(button).backgroundColor).not.toBe(shipped);
        await expect(getComputedStyle(button).backgroundColor).not.toBe("rgb(200, 210, 220)");
      });
    }
  },
};

export const MonospaceFontReachesEveryCodePart: Story = {
  render: () => (
    <>
      <Code>npm</Code>
      <Kbd>K</Kbd>
      <CodeBlock code={"const a = 1;\nconst b = 2;"} language="ts" showLineNumbers aria-label="Sample" />
    </>
  ),
  play: async ({ canvasElement }) => {
    await withStyles(':root{--dbm-font-family-mono:"Courier New"!important}', async () => {
      const parts = [...canvasElement.querySelectorAll("code, kbd, pre")];
      await expect(parts.length).toBeGreaterThan(3);
      for (const part of parts) await expect(getComputedStyle(part).fontFamily.replace(/"/g, "")).toBe("Courier New");
    });
  },
};

const Nested = () => (
  <ThemeProvider brand="purple" mode="dark">
    <ThemeProvider brand="emerald" mode="light">
      <Card variant="elevated" data-testid="card">
        <Card.Body>Inner</Card.Body>
      </Card>
    </ThemeProvider>
  </ThemeProvider>
);

export const ALightProviderInADarkOneDrawsLightElevation: Story = {
  render: () => <Nested />,
  play: async ({ canvasElement }) => {
    await expect(document.documentElement.dataset.theme).toBe("emerald-light");
    const card = within(canvasElement).getByTestId("card");
    await userEvent.hover(document.body);
    const probe = document.createElement("span");
    probe.style.boxShadow = "var(--dbm-shadow-light-sm)";
    canvasElement.append(probe);
    await waitFor(() => expect(getComputedStyle(card).boxShadow).toBe(getComputedStyle(probe).boxShadow));
    probe.remove();
  },
};
