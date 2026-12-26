import type { Meta, StoryObj } from "@storybook/react-vite";
import { DotsThreeIcon } from "@dbm-system/icons";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { IconButton } from "../../atoms/IconButton";
import { send } from "../../molecules/CodeBlock/browserProtocol";
import { Dialog } from "../Dialog";
import { Menu } from "../Menu";
import { countries } from "../Menu/MenuStoryKit";
import { useRef } from "react";
import { ContextMenu } from "./ContextMenu";
import type { ContextMenuController } from "./ContextMenu.types";
import type { ContextMenuSize } from "./ContextMenu.types";

// Real-browser checks for what jsdom can't evaluate: where the panel is placed, the stacking above a dialog, a real
// right-click and a real touch, layout, computed style from the cascade and forced colours. Hidden from the sidebar
// and the Docs page, and still run as tests (07 §4.2, guidelines/adr/0013).
const meta: Meta = {
  title: "Components/ContextMenu/Checks",
  id: "organisms-overlay-contextmenu-checks",
  tags: ["!dev"],
  // A modal menu hides the page behind it from assistive technology while the area stays focusable but unreachable
  // (focus is trapped in the panel and Tab does nothing), which axe's `aria-hidden-focus` reports for every story that
  // holds one open. The same markup is axe-checked open, with every kind of part, in the unit tests.
  parameters: { layout: "fullscreen", a11y: { test: "todo" } },
};

export default meta;

type Story = StoryObj;

const body = within(document.body);
const nextFrame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
// A measurement taken while the entrance is still easing is wrong by the easing's distance (the panel scales from
// 0.96), so wait for every animation on the panel to finish first.
const settled = async (element: HTMLElement) => {
  await nextFrame();
  await Promise.all(element.getAnimations().map((animation) => animation.finished.catch(() => undefined)));
  await nextFrame();
};
const openMenu = async () => {
  const menu = await body.findByRole("menu");
  await settled(menu);
  return menu;
};

// A sheet slides in from the bottom edge, and `getAnimations()` is empty until the browser has started the animation, so a
// rectangle read right after `settled` can still be mid-slide on a busy machine. Wait until it has stopped moving.
const stillRect = async (element: HTMLElement) => {
  let last = element.getBoundingClientRect();
  for (let stable = 0; stable < 5; ) {
    await nextFrame();
    const next = element.getBoundingClientRect();
    stable = next.top === last.top && next.bottom === last.bottom ? stable + 1 : 0;
    last = next;
  }
  return last;
};

// A sheet is pinned to the bottom edge. Wait for it to be there (a slow runner can take many frames to start the entrance, so "has stopped
// moving" alone can be true while it is still where it begins, or before it is placed at all), then for it to stop moving. The rectangle is in
// the failure message, so a failure says where the sheet was.
// Pass a function to look the sheet up again on every poll: a submenu can be replaced after it is first found, and a node held from before
// stays at 0x0 for the whole wait (CI, 2026-11-14), so the check would fail on a sheet that is where it should be.
const sheetAtTheBottom = async (sheet: HTMLElement | (() => HTMLElement)) => {
  const current = () => (typeof sheet === "function" ? sheet() : sheet);
  await waitFor(
    () => {
      const rect = current().getBoundingClientRect();
      expect(Math.abs(rect.bottom - window.innerHeight), `the sheet is at ${JSON.stringify(rect)} in a ${window.innerWidth}x${window.innerHeight} window`).toBeLessThan(1);
    },
    { timeout: 8000 },
  );
  return stillRect(current());
};
// The submenu is the menu that holds the Back row: not "the second menu in the document", which a slow runner can order or fill differently.
// Found again each time it is called, so a re-rendered submenu is followed.
const submenuUnderBack = () => {
  const back = body.queryByRole("menuitem", { name: "Back" });
  const sub = back?.closest<HTMLElement>('[role="menu"]');
  if (!sub) throw new Error("no submenu with a Back row is open");
  return sub;
};
const waitClosed = () => waitFor(() => expect(body.queryByRole("menu")).toBeNull());

// A real mouse, through the Chrome DevTools Protocol: Storybook's `userEvent` sends synthetic events. The test page
// scales its iframe, so a point inside the story is mapped to the page it is drawn on.
function pagePoint(x: number, y: number) {
  const frame = window.frameElement?.getBoundingClientRect();
  const scale = frame ? frame.width / window.innerWidth : 1;
  return { x: (frame?.left ?? 0) + x * scale, y: (frame?.top ?? 0) + y * scale };
}
const centreOf = (element: Element) => {
  const rect = element.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
};
async function click(x: number, y: number, button: "left" | "right") {
  const point = pagePoint(x, y);
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", ...point });
  await send("Input.dispatchMouseEvent", { type: "mousePressed", ...point, button, clickCount: 1 });
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", ...point, button, clickCount: 1 });
}
const leftClick = (element: Element) => click(centreOf(element).x, centreOf(element).y, "left");
const realClick = leftClick;

const Page = ({ children }: { children: React.ReactNode }) => (
  <div style={{ blockSize: "100vh", position: "relative" }}>{children}</div>
);
const Fill = ({ label = "Area", children }: { label?: string; children?: React.ReactNode }) => (
  <ContextMenu.Trigger
    tabIndex={0}
    aria-label={label}
    style={{ blockSize: "100vh", display: "block", inlineSize: "100%" }}
    data-testid="area"
  >
    {children}
  </ContextMenu.Trigger>
);
const items = (
  <>
    <ContextMenu.Item>Rename</ContextMenu.Item>
    <ContextMenu.Item>Duplicate</ContextMenu.Item>
    <ContextMenu.Item>Archive</ContextMenu.Item>
  </>
);

export const OpensWhereThePointerIs: Story = {
  name: "A real right-click opens the panel at the pointer",
  render: () => (
    <Page>
      <ContextMenu>
        <Fill />
        <ContextMenu.Content>{items}</ContextMenu.Content>
      </ContextMenu>
    </Page>
  ),
  play: async () => {
    await click(220, 140, "right");
    const menu = await openMenu();
    const rect = menu.getBoundingClientRect();
    // Radix puts the panel's start corner at the point, with the panel's own border outside it.
    await expect(Math.abs(rect.left - 220)).toBeLessThan(4);
    await expect(Math.abs(rect.top - 140)).toBeLessThan(4);
    await expect(within(menu).getAllByRole("menuitem")).toHaveLength(3);
    // the area is marked open, for the thing under the pointer to show it
    await expect(document.querySelector('[data-testid="area"]')).toHaveAttribute("data-state", "open");
    await userEvent.keyboard("{Escape}");
    await waitClosed();
  },
};

export const StaysOnScreenAtTheEdges: Story = {
  name: "A menu opened in the far corner flips and stays inside the viewport",
  render: () => (
    <Page>
      <ContextMenu>
        <Fill />
        <ContextMenu.Content>{items}</ContextMenu.Content>
      </ContextMenu>
    </Page>
  ),
  play: async () => {
    // The area stops short of the page's edge by the body's margin, so aim at its own corner (inside the viewport).
    const corner = (document.querySelector('[data-testid="area"]') as HTMLElement).getBoundingClientRect();
    await click(Math.min(corner.right, window.innerWidth) - 6, Math.min(corner.bottom, window.innerHeight) - 6, "right");
    const menu = await openMenu();
    const rect = menu.getBoundingClientRect();
    await expect(rect.left).toBeGreaterThanOrEqual(0);
    await expect(rect.top).toBeGreaterThanOrEqual(0);
    await expect(rect.right).toBeLessThanOrEqual(window.innerWidth);
    await expect(rect.bottom).toBeLessThanOrEqual(window.innerHeight);
    await userEvent.keyboard("{Escape}");
    await waitClosed();
  },
};

export const UsableInsideADialog: Story = {
  name: "Opened from inside a Dialog: above its scrim, chosen with a real mouse, the dialog stays open",
  render: () => (
    <Dialog defaultOpen>
      <Dialog.Content aria-label="Files">
        <Dialog.Body>
          <ContextMenu>
            <ContextMenu.Trigger data-testid="area" style={{ display: "block", padding: "var(--dbm-space-8)" }}>
              Right-click me
            </ContextMenu.Trigger>
            <ContextMenu.Content>{items}</ContextMenu.Content>
          </ContextMenu>
        </Dialog.Body>
      </Dialog.Content>
    </Dialog>
  ),
  play: async () => {
    const dialog = await body.findByRole("dialog");
    await settled(dialog);
    const target = document.querySelector('[data-testid="area"]') as HTMLElement;
    const { x, y } = centreOf(target);
    await click(x, y, "right");
    const menu = await openMenu();
    const edit = within(menu).getByRole("menuitem", { name: "Rename" });
    const at = centreOf(edit);
    const top = document.elementFromPoint(at.x, at.y);
    await expect(edit.contains(top)).toBe(true);
    await leftClick(edit);
    await waitClosed();
    await expect(body.getByRole("dialog")).toBeInTheDocument();
  },
};

export const ScrollsWhenTallerThanTheRoom: Story = {
  name: "A long menu is capped to the viewport, scrolls, and keeps the focused item in view",
  render: () => (
    <Page>
      <ContextMenu>
        <Fill />
        <ContextMenu.Content>
          {countries.map((country) => (
            <ContextMenu.Item key={country}>{country}</ContextMenu.Item>
          ))}
        </ContextMenu.Content>
      </ContextMenu>
    </Page>
  ),
  play: async () => {
    await click(60, 60, "right");
    const menu = await openMenu();
    await expect(menu.getBoundingClientRect().height).toBeLessThanOrEqual(window.innerHeight);
    const port = menu.querySelector("[data-scrollport]") as HTMLElement;
    await expect(port.scrollHeight).toBeGreaterThan(port.clientHeight);
    await userEvent.keyboard("{End}");
    const last = within(menu).getByRole("menuitem", { name: countries[countries.length - 1] as string });
    await waitFor(() => expect(last).toHaveFocus());
    const portRect = port.getBoundingClientRect();
    const lastRect = last.getBoundingClientRect();
    await expect(lastRect.bottom).toBeLessThanOrEqual(portRect.bottom + 0.5);
    await expect(lastRect.top).toBeGreaterThanOrEqual(portRect.top - 0.5);
    await userEvent.keyboard("{Escape}");
    await waitClosed();
  },
};

const sizes: ContextMenuSize[] = ["xs", "sm", "md", "lg", "xl"];

export const EveryItemIsAtLeast24px: Story = {
  name: "Every size keeps each item at least 24px tall and inside the panel",
  render: () => (
    <div style={{ display: "grid", gap: "var(--dbm-space-3)", padding: "var(--dbm-space-4)" }}>
      {sizes.map((size) => (
        <ContextMenu key={size}>
          <ContextMenu.Trigger data-testid={`area-${size}`} style={{ display: "block", padding: "var(--dbm-space-3)" }}>
            {size}
          </ContextMenu.Trigger>
          <ContextMenu.Content size={size}>
            <ContextMenu.Item>Rename</ContextMenu.Item>
            <ContextMenu.CheckboxItem defaultChecked>Pinned</ContextMenu.CheckboxItem>
          </ContextMenu.Content>
        </ContextMenu>
      ))}
    </div>
  ),
  play: async () => {
    for (const size of sizes) {
      const target = document.querySelector(`[data-testid="area-${size}"]`) as HTMLElement;
      const { x, y } = centreOf(target);
      await click(x, y, "right");
      const menu = await openMenu();
      const panel = menu.getBoundingClientRect();
      for (const item of menu.querySelectorAll<HTMLElement>('[role^="menuitem"]')) {
        const rect = item.getBoundingClientRect();
        await expect(rect.height, `${size} item height`).toBeGreaterThanOrEqual(24);
        await expect(rect.right, `${size} item inside the panel`).toBeLessThanOrEqual(panel.right + 0.5);
      }
      await userEvent.keyboard("{Escape}");
      await waitClosed();
    }
  },
};

export const FocusReturnsWithoutARingAfterAPointer: Story = {
  name: "Closing with a real mouse puts focus back on the row without a focus ring",
  render: () => (
    <div style={{ padding: "var(--dbm-space-4)" }}>
      <ContextMenu>
        <ContextMenu.Trigger asChild tabIndex={0}>
          <div
            data-testid="row"
            style={{ padding: "var(--dbm-space-4)", border: "var(--dbm-border-width-1) solid var(--dbm-border-default)" }}
          >
            quarterly-report.pdf
          </div>
        </ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Item>Rename</ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu>
    </div>
  ),
  play: async () => {
    const row = document.querySelector('[data-testid="row"]') as HTMLElement;
    const { x, y } = centreOf(row);
    await click(x, y, "right");
    const menu = await openMenu();
    await leftClick(within(menu).getByRole("menuitem", { name: "Rename" }));
    await waitClosed();
    await waitFor(() => expect(row).toHaveFocus());
    await expect(row.matches(":focus-visible")).toBe(false);
  },
};

export const OpensOnALongPress: Story = {
  name: "A real touch held for 700ms opens the panel, and a short touch does not",
  render: () => (
    <Page>
      <ContextMenu>
        <Fill />
        <ContextMenu.Content>{items}</ContextMenu.Content>
      </ContextMenu>
    </Page>
  ),
  play: async () => {
    const point = pagePoint(200, 160);
    const touch = [{ x: point.x, y: point.y }];
    await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: touch });
    await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await new Promise((resolve) => setTimeout(resolve, 900));
    await expect(body.queryByRole("menu")).toBeNull();
    await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: touch });
    await new Promise((resolve) => setTimeout(resolve, 900));
    await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await openMenu();
    await userEvent.keyboard("{Escape}");
    await waitClosed();
  },
};

export const RightToLeftSubmenu: Story = {
  name: "Right to left: a submenu opens to the left of its trigger and its caret is mirrored",
  render: () => (
    <div dir="rtl">
      <Page>
        <ContextMenu dir="rtl">
          <Fill />
          <ContextMenu.Content>
            <ContextMenu.Sub>
              <ContextMenu.SubTrigger>Share</ContextMenu.SubTrigger>
              <ContextMenu.SubContent>
                <ContextMenu.Item>Email</ContextMenu.Item>
              </ContextMenu.SubContent>
            </ContextMenu.Sub>
          </ContextMenu.Content>
        </ContextMenu>
      </Page>
    </div>
  ),
  play: async () => {
    await click(window.innerWidth - 300, 120, "right");
    const menu = await openMenu();
    const trigger = within(menu).getByRole("menuitem", { name: "Share" });
    menu.focus();
    await userEvent.keyboard("{ArrowDown}{ArrowLeft}");
    const sub = (await body.findAllByRole("menu"))[1] as HTMLElement;
    await settled(sub);
    await expect(sub.getBoundingClientRect().right).toBeLessThanOrEqual(trigger.getBoundingClientRect().left + 2);
    const caret = trigger.querySelector("svg") as SVGElement;
    await expect(getComputedStyle(caret).transform).not.toBe("none");
    await userEvent.keyboard("{Escape}{Escape}");
    await waitClosed();
  },
};

export const ForcedColoursDrawAnOutline: Story = {
  name: "Forced colours: the highlighted item is drawn with an outline",
  render: () => (
    <Page>
      <ContextMenu>
        <Fill />
        <ContextMenu.Content>{items}</ContextMenu.Content>
      </ContextMenu>
    </Page>
  ),
  play: async () => {
    await click(160, 120, "right");
    const menu = await openMenu();
    const emulate = (value: "active" | "none") =>
      send("Emulation.setEmulatedMedia", { features: value === "none" ? [] : [{ name: "forced-colors", value }] });
    await emulate("active");
    try {
      await new Promise((resolve) => setTimeout(resolve, 300));
      await expect(window.matchMedia("(forced-colors: active)").matches).toBe(true);
      menu.focus();
      await userEvent.keyboard("{ArrowDown}");
      const first = within(menu).getByRole("menuitem", { name: "Rename" });
      await waitFor(() => expect(first).toHaveAttribute("data-highlighted"));
      const style = getComputedStyle(first);
      await expect(style.outlineStyle).toBe("solid");
      await expect(style.outlineWidth).toBe("2px");
    } finally {
      await emulate("none");
    }
    await userEvent.keyboard("{Escape}");
    await waitClosed();
  },
};

export const RowWithBothMenus: Story = {
  name: "A row with a right-click menu and a button menu: each opens only its own",
  render: () => (
    <div style={{ padding: "var(--dbm-space-4)" }}>
      <ContextMenu>
        <ContextMenu.Trigger asChild tabIndex={0}>
          <div
            data-testid="row"
            style={{ alignItems: "center", display: "flex", justifyContent: "space-between", padding: "var(--dbm-space-2)" }}
          >
            quarterly-report.pdf
            <Menu>
              <Menu.Trigger asChild>
                <IconButton icon={DotsThreeIcon} aria-label="Actions for quarterly-report.pdf" variant="ghost" />
              </Menu.Trigger>
              <Menu.Content align="end">
                <Menu.Item>From the button</Menu.Item>
                <Menu.CheckboxItem>Pinned</Menu.CheckboxItem>
              </Menu.Content>
            </Menu>
          </div>
        </ContextMenu.Trigger>
        <ContextMenu.Content>
          <ContextMenu.Item>From a right-click</ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu>
    </div>
  ),
  play: async () => {
    const button = body.getByRole("button", { name: "Actions for quarterly-report.pdf" });
    await leftClick(button);
    const menu = await openMenu();
    await expect(within(menu).getByRole("menuitem", { name: "From the button" })).toBeInTheDocument();
    await expect(within(menu).getByRole("menuitemcheckbox", { name: "Pinned" })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await waitClosed();
    const row = document.querySelector('[data-testid="row"]') as HTMLElement;
    const rect = row.getBoundingClientRect();
    await click(rect.left + 40, rect.top + rect.height / 2, "right");
    const second = await openMenu();
    await expect(within(second).getByRole("menuitem", { name: "From a right-click" })).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    await waitClosed();
  },
};

export const OpensAtAPointFromCode: Story = {
  name: "openAt places the panel at the point it is given, flipped inside the viewport",
  render: function Render() {
    const controller = useRef<ContextMenuController>(null);
    return (
      <Page>
        <ContextMenu controllerRef={controller}>
          <Fill />
          <ContextMenu.Content>{items}</ContextMenu.Content>
        </ContextMenu>
        <button type="button" data-testid="go" onClick={() => controller.current?.openAt({ x: 300, y: 200 })}>
          Open at 300, 200
        </button>
        <button
          type="button"
          data-testid="corner"
          onClick={() => controller.current?.openAt({ x: window.innerWidth - 4, y: window.innerHeight - 4 })}
        >
          Open in the corner
        </button>
      </Page>
    );
  },
  play: async () => {
    await body.findByTestId("go");
    (document.querySelector('[data-testid="go"]') as HTMLElement).click();
    const menu = await openMenu();
    const rect = menu.getBoundingClientRect();
    await expect(Math.abs(rect.left - 300)).toBeLessThan(4);
    await expect(Math.abs(rect.top - 200)).toBeLessThan(4);
    await userEvent.keyboard("{Escape}");
    await waitClosed();
    (document.querySelector('[data-testid="corner"]') as HTMLElement).click();
    const flipped = await openMenu();
    const box = flipped.getBoundingClientRect();
    await expect(box.right).toBeLessThanOrEqual(window.innerWidth);
    await expect(box.bottom).toBeLessThanOrEqual(window.innerHeight);
    await userEvent.keyboard("{Escape}");
    await waitClosed();
  },
};

export const OpensUnderTheFocusedElementOnAKey: Story = {
  name: "openOnKeys opens the panel under the focused element, and Escape puts focus back on it",
  render: () => (
    <div style={{ padding: "var(--dbm-space-8)" }}>
      <ContextMenu>
        <ContextMenu.Trigger asChild openOnKeys={["Alt+ArrowDown"]}>
          <div data-testid="area" style={{ padding: "var(--dbm-space-4)" }}>
            <button type="button" data-testid="cell">
              Cell with actions
            </button>
          </div>
        </ContextMenu.Trigger>
        <ContextMenu.Content>{items}</ContextMenu.Content>
      </ContextMenu>
    </div>
  ),
  play: async () => {
    const cell = (await body.findByTestId("cell")) as HTMLElement;
    cell.focus();
    await userEvent.keyboard("{Alt>}{ArrowDown}{/Alt}");
    const menu = await openMenu();
    const anchor = cell.getBoundingClientRect();
    const rect = menu.getBoundingClientRect();
    await expect(Math.abs(rect.left - anchor.left)).toBeLessThan(4);
    await expect(Math.abs(rect.top - anchor.bottom)).toBeLessThan(4);
    await userEvent.keyboard("{Escape}");
    await waitClosed();
    await waitFor(() => expect(cell).toHaveFocus());
  },
};

export const SheetIsPinnedToTheBottomEdge: Story = {
  name: "A sheet opened by a right-click fills the width at the bottom edge, whatever the pointer, and its scrim closes it",
  render: () => (
    <Page>
      <ContextMenu presentation="sheet">
        <Fill />
        <ContextMenu.Content>
          {items}
          <ContextMenu.Sub>
            <ContextMenu.SubTrigger>Share</ContextMenu.SubTrigger>
            <ContextMenu.SubContent>
              <ContextMenu.Item>Email</ContextMenu.Item>
            </ContextMenu.SubContent>
          </ContextMenu.Sub>
        </ContextMenu.Content>
      </ContextMenu>
    </Page>
  ),
  play: async () => {
    await click(220, 140, "right");
    const menu = await openMenu();
    const rect = await stillRect(menu);
    await expect(Math.abs(rect.left)).toBeLessThan(1);
    await expect(Math.abs(rect.right - window.innerWidth)).toBeLessThan(1);
    await expect(Math.abs(rect.bottom - window.innerHeight)).toBeLessThan(1);
    for (const item of menu.querySelectorAll<HTMLElement>('[role^="menuitem"]')) {
      await expect(item.getBoundingClientRect().height).toBeGreaterThanOrEqual(48);
    }
    // the submenu covers it under a Back row, and Back returns
    await leftClick(within(menu).getByRole("menuitem", { name: "Share" }));
    await body.findByRole("menuitem", { name: "Back" });
    await settled(submenuUnderBack());
    await sheetAtTheBottom(submenuUnderBack);
    const sub = submenuUnderBack();
    await expect(getComputedStyle(menu).opacity).toBe("0");
    await leftClick(within(sub).getByRole("menuitem", { name: "Back" }));
    await waitFor(() => expect(body.queryByRole("menuitem", { name: "Email" })).toBeNull());
    // Back stepped out of the submenu and left the menu open and showing
    await expect(body.getByRole("menuitem", { name: "Share" })).toBeInTheDocument();
    await expect(getComputedStyle(menu).opacity).toBe("1");
    // a real press on the scrim closes the menu
    await click(10, 10, "left");
    await waitClosed();
  },
};

export const SheetOnAPhoneFromALongPress: Story = {
  name: "On a phone, a long press opens the sheet when the presentation is responsive",
  globals: { viewport: { value: "mobile1", isRotated: false } },
  render: () => (
    <Page>
      <ContextMenu presentation={{ base: "sheet", md: "menu" }}>
        <Fill />
        <ContextMenu.Content>{items}</ContextMenu.Content>
      </ContextMenu>
    </Page>
  ),
  play: async () => {
    await expect(window.innerWidth).toBeLessThan(768);
    const point = pagePoint(120, 200);
    await send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: point.x, y: point.y }] });
    await new Promise((resolve) => setTimeout(resolve, 900));
    await send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    const menu = await openMenu();
    await expect(menu).toHaveAttribute("data-presentation", "sheet");
    await expect(Math.abs((await stillRect(menu)).bottom - window.innerHeight)).toBeLessThan(1);
    await userEvent.keyboard("{Escape}");
    await waitClosed();
  },
};

export const AreaShowsAFocusRingOnlyForTheKeyboard: Story = {
  name: "A focusable area is ringed when the keyboard reaches it, and not after a real press",
  render: () => (
    <div style={{ padding: "var(--dbm-space-8)" }}>
      <ContextMenu>
        <ContextMenu.Trigger tabIndex={0} aria-label="Project card" data-testid="area">
          Project card
        </ContextMenu.Trigger>
        <ContextMenu.Content>{items}</ContextMenu.Content>
      </ContextMenu>
    </div>
  ),
  play: async () => {
    const target = (await body.findByTestId("area")) as HTMLElement;
    // A real key, through the protocol: a synthetic one doesn't change what the browser counts as keyboard use.
    await send("Input.dispatchKeyEvent", { type: "rawKeyDown", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
    await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Tab", code: "Tab", windowsVirtualKeyCode: 9 });
    await waitFor(() => expect(target).toHaveFocus());
    await expect(target.matches(":focus-visible")).toBe(true);
    const ring = getComputedStyle(target);
    await expect(ring.outlineStyle).toBe("solid");
    await expect(ring.outlineWidth).toBe("2px");
    // a ring that follows the area's own corners: radius-sm, set explicitly
    await expect(Number.parseFloat(ring.borderTopLeftRadius)).toBeGreaterThan(0);
    target.blur();
    await realClick(target);
    await waitFor(() => expect(target).toHaveFocus());
    await expect(target.matches(":focus-visible")).toBe(false);
    await expect(getComputedStyle(target).outlineStyle).toBe("none");
  },
};
