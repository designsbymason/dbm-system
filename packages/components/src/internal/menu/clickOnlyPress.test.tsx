import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../../atoms/Button";
import { Menu } from "../../organisms/Menu";
import { Menubar } from "../../organisms/Menubar";
import { Navbar } from "../../organisms/Navbar";

// VoiceOver's VO+Space, a voice command and a script's `click()` send a click and nothing else. Radix opens a menu on the pointer going down.
type Options = { onOpen?: (open: boolean) => void; disabled?: boolean };
const cases: Record<string, (options: Options) => ReactElement> = {
  Menu: (options) => (
    <Menu onOpenChange={options.onOpen}>
      <Menu.Trigger asChild disabled={options.disabled}>
        <Button>File</Button>
      </Menu.Trigger>
      <Menu.Content>
        <Menu.Item>New</Menu.Item>
      </Menu.Content>
    </Menu>
  ),
  Menubar: (options) => (
    <Menubar aria-label="App" onValueChange={(value) => options.onOpen?.(value !== "")}>
      <Menubar.Menu value="file">
        <Menubar.Trigger disabled={options.disabled}>File</Menubar.Trigger>
        <Menubar.Content>
          <Menubar.Item>New</Menubar.Item>
        </Menubar.Content>
      </Menubar.Menu>
    </Menubar>
  ),
};
const trigger = () => screen.getByText("File").closest("button") as HTMLButtonElement;

afterEach(cleanup);

describe.each(Object.entries(cases))("%s, pressed by a click alone", (_name, element) => {
  it("opens, and reports it once", async () => {
    const onOpen = vi.fn();
    render(element({ onOpen }));
    act(() => trigger().click());
    expect(await screen.findByRole("menu")).toBeInTheDocument();
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onOpen.mock.calls[0]![0]).toBe(true);
  });

  it("opens once, not twice, for a real press or a key", async () => {
    const onOpen = vi.fn();
    render(element({ onOpen }));
    await userEvent.click(trigger());
    expect(await screen.findByRole("menu")).toBeInTheDocument();
    expect(onOpen).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    for (const key of ["{Enter}", " "]) {
      onOpen.mockClear();
      act(() => trigger().focus());
      await userEvent.keyboard(key);
      expect(await screen.findByRole("menu")).toBeInTheDocument();
      expect(onOpen).toHaveBeenCalledTimes(1);
      await userEvent.keyboard("{Escape}");
      await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    }
  });

  it("closes again on a second click", async () => {
    render(element({}));
    act(() => trigger().click());
    await screen.findByRole("menu");
    act(() => trigger().click());
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });

  it("does nothing while it is disabled", () => {
    render(element({ disabled: true }));
    fireEvent.click(trigger());
    expect(screen.queryByRole("menu")).toBeNull();
  });
});

it("a caller's onClick can stop it", () => {
  render(
    <Menu>
      <Menu.Trigger onClick={(event) => event.preventDefault()}>File</Menu.Trigger>
      <Menu.Content>
        <Menu.Item>New</Menu.Item>
      </Menu.Content>
    </Menu>,
  );
  act(() => trigger().click());
  expect(screen.queryByRole("menu")).toBeNull();
});

it("Navbar.Group opens too", async () => {
  render(
    <Navbar>
      <Navbar.Links aria-label="Main">
        <Navbar.Group label="File">
          <Navbar.Link href="#new">New</Navbar.Link>
        </Navbar.Group>
      </Navbar.Links>
    </Navbar>,
  );
  act(() => trigger().click());
  expect(await screen.findByRole("menu")).toBeInTheDocument();
});
