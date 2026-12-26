import { render } from "@testing-library/react";
import type { ComponentType } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Combobox, CommandPalette, createToaster, DataTable, MultiSelect, Switch, Table, TableToolbar, Timeline, Toast, Tree } from "./index";

/** A component as plain JavaScript sees it, with nothing to refuse a prop it no longer has. */
const untyped = (component: unknown) => component as ComponentType<Record<string, unknown>>;
const JsTableBody = untyped(Table.Body);
const cases: [name: string, component: unknown, props: Record<string, unknown>, old: string, current: string][] = [
  ["Switch", Switch, { "aria-label": "x" }, "loading", "isLoading"],
  ["Combobox", Combobox, { "aria-label": "x", options: [] }, "loading", "isLoading"],
  ["Combobox", Combobox, { "aria-label": "x", options: [] }, "error", "hasLoadError"],
  ["MultiSelect", MultiSelect, { "aria-label": "x", options: [] }, "loading", "isLoading"],
  ["MultiSelect", MultiSelect, { "aria-label": "x", options: [] }, "error", "hasLoadError"],
  ["CommandPalette", CommandPalette, { commands: [] }, "loading", "isLoading"],
  ["CommandPalette", CommandPalette, { commands: [] }, "error", "hasLoadError"],
  ["DataTable", DataTable, { "aria-label": "x", columns: [], data: [] }, "loading", "isLoading"],
  ["Table.Body", (props: object) => <Table aria-label="x"><JsTableBody {...props} /></Table>, {}, "loading", "isLoading"],
  ["TableToolbar.Summary", TableToolbar.Summary, {}, "loading", "isLoading"],
  ["Timeline", Timeline, { "aria-label": "x", children: [] }, "loading", "isLoading"],
  ["Tree", Tree, { "aria-label": "x", nodes: [] }, "loading", "isLoading"],
  ["Toast", (props: object) => { const JsToast = untyped(Toast); return <Toast.Provider><ol><JsToast {...props} /></ol></Toast.Provider>; }, {}, "loading", "isLoading"],
];

describe("a prop given by its old name (ADR-0293)", () => {
  let warn: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });
  afterEach(() => vi.restoreAllMocks());

  it.each(cases)("%s says `%s` has a new name", (name, component, props, old, current) => {
    const Js = untyped(component);
    render(<Js {...props} {...{ [current]: true }} />).unmount();
    expect(warn).not.toHaveBeenCalledWith(expect.stringContaining("the old name does nothing"));
    render(<Js {...props} {...{ [old]: true }} />);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(`${name}: \`${old}\` is now \`${current}\``));
  });

  it("a toast raised or updated with `loading` says so too, once", () => {
    const { toast, update } = createToaster();
    const id = toast({ title: "Saving", loading: true } as never);
    update(id, { loading: false } as never);
    expect(warn.mock.calls.filter(([message]: unknown[]) => String(message).startsWith("toast(): `loading` is now `isLoading`"))).toHaveLength(1);
  });
});
