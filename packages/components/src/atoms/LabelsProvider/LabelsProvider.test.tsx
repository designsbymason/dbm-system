import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "jest-axe";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { Alert } from "../../molecules/Alert";
import { Pagination } from "../../molecules/Pagination";
import { RangeSlider } from "../../molecules/RangeSlider";
import { SearchInput } from "../../molecules/SearchInput";
import { Slider } from "../../molecules/Slider";
import { Stat } from "../../molecules/Stat";
import { TableToolbar } from "../../molecules/TableToolbar";
import { DataTable, useDataTable } from "../../organisms/DataTable";
import type { DataTableColumn } from "../../organisms/DataTable";
import { DatePicker } from "../../organisms/DatePicker";
import { DateRangePicker } from "../../organisms/DateRangePicker";
import { Dialog } from "../../organisms/Dialog";
import { Sidebar } from "../../organisms/Sidebar";
import { AppShell } from "../../templates/AppShell";
import { ProgressBar } from "../ProgressBar";
import { LabelsProvider } from "./LabelsProvider";
import type { ComponentLabels } from "./LabelsProvider.types";

const arabic = new Intl.NumberFormat("ar-EG", { useGrouping: false }).format;

describe("LabelsProvider", () => {
  it("gives a component its words, and leaves in English what it does not name", () => {
    render(
      <LabelsProvider labels={{ Pagination: { previous: "Page précédente" } }}>
        <Pagination pageCount={3} compact="never" />
      </LabelsProvider>,
    );
    expect(screen.getByRole("button", { name: "Page précédente" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next page" })).toBeInTheDocument();
  });

  it("gives way to the component's own labels, label by label, and an undefined one does not count", () => {
    render(
      <LabelsProvider labels={{ Pagination: { previous: "Page précédente", next: "Page suivante" } }}>
        <Pagination pageCount={3} labels={{ previous: "Avant", next: undefined }} />
      </LabelsProvider>,
    );
    expect(screen.getByRole("button", { name: "Avant" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page suivante" })).toBeInTheDocument();
  });

  it("writes numbers its way, on screen and in the default names, unless the component has its own", () => {
    const { rerender } = render(
      <LabelsProvider formatNumber={arabic}>
        <Pagination pageCount={3} compact="never" />
      </LabelsProvider>,
    );
    expect(screen.getByRole("button", { name: "Page ٢" })).toHaveTextContent("٢");
    rerender(
      <LabelsProvider formatNumber={arabic}>
        <Pagination pageCount={3} compact="never" formatNumber={(n) => `#${n}`} />
      </LabelsProvider>,
    );
    expect(screen.getByRole("button", { name: "Page #2" })).toHaveTextContent("#2");
  });

  it("reaches the components that write a sign or a percent, and what a slider announces", () => {
    render(
      <LabelsProvider formatNumber={arabic}>
        <ProgressBar value={40} showValueLabel aria-label="Upload" />
        <Stat>
          <Stat.Label>Revenue</Stat.Label>
          <Stat.Value>1</Stat.Value>
          <Stat.Trend value={12} />
        </Stat>
        <Slider aria-label="Volume" defaultValue={30} />
        <RangeSlider aria-label="Price" defaultValue={[10, 20]} />
      </LabelsProvider>,
    );
    expect(screen.getByText("٤٠%")).toBeInTheDocument();
    expect(screen.getByText("+١٢")).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Volume" })).toHaveAttribute("aria-valuetext", "٣٠");
    expect(screen.getByRole("slider", { name: "Price Minimum" })).toHaveAttribute("aria-valuetext", "١٠");
  });

  it("changes nothing without a provider: a slider has no spoken text of its own", () => {
    render(<Slider aria-label="Volume" defaultValue={30} />);
    expect(screen.getByRole("slider")).not.toHaveAttribute("aria-valuetext");
  });

  it("is replaced by a provider inside it, so part of a page can stay English", () => {
    render(
      <LabelsProvider labels={{ Pagination: { previous: "Page précédente", next: "Page suivante" } }} formatNumber={arabic}>
        <LabelsProvider>
          <Pagination pageCount={3} compact="never" />
        </LabelsProvider>
      </LabelsProvider>,
    );
    expect(screen.getByRole("button", { name: "Previous page" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 2" })).toBeInTheDocument();
  });

  it("keeps a Sidebar.Provider's own words over the provider's", () => {
    render(
      <LabelsProvider labels={{ Sidebar: { collapse: "Réduire" } }}>
        <Sidebar.Provider labels={{ collapse: "Replier" }}>
          <Sidebar aria-label="Sections">
            <Sidebar.Toggle />
          </Sidebar>
        </Sidebar.Provider>
      </LabelsProvider>,
    );
    expect(screen.getByRole("button", { name: "Replier" })).toBeInTheDocument();
  });

  it("names a shell's parts by the shell they are in", () => {
    render(
      <LabelsProvider labels={{ SkipLink: { skipToContent: "Aller au contenu" }, AppShellMain: { loading: "Chargement" } }}>
        <AppShell>
          <AppShell.SkipLink />
          <AppShell.Main busy>…</AppShell.Main>
        </AppShell>
      </LabelsProvider>,
    );
    expect(screen.getByRole("link", { name: "Aller au contenu" })).toBeInTheDocument();
    expect(screen.getByText("Chargement")).toBeInTheDocument();
  });

  it("reaches a filter's Clear button in the toolbar's sheet", async () => {
    render(
      <LabelsProvider labels={{ TableToolbarFilter: { clear: "Effacer" }, TableToolbarFilters: { button: "Filtres" } }}>
        <TableToolbar aria-label="Outils">
          <TableToolbar.Filters>
            <TableToolbar.Filter label="Statut" count={1} onClear={() => undefined}>
              <button type="button">Actif</button>
            </TableToolbar.Filter>
            <TableToolbar.Filter label="Service" count={1} onClear={() => undefined} labels={{ clear: "Vider" }}>
              <button type="button">Ventes</button>
            </TableToolbar.Filter>
          </TableToolbar.Filters>
        </TableToolbar>
      </LabelsProvider>,
    );
    // Hidden while the bar is wide, and jsdom sizes nothing, so it is found by its attribute.
    fireEvent.click(document.querySelector('[aria-label^="Filtres"]') as HTMLElement);
    const sheet = await screen.findByRole("dialog");
    expect(within(sheet).getByRole("button", { name: "Effacer Statut" })).toBeInTheDocument();
    expect(within(sheet).getByRole("button", { name: "Vider Service" })).toBeInTheDocument();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <LabelsProvider labels={{ Pagination: { previous: "Page précédente", next: "Page suivante" } }}>
        <Pagination pageCount={3} compact="never" />
      </LabelsProvider>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });

  it("is in the server's HTML", () => {
    const html = renderToString(
      <LabelsProvider labels={{ Pagination: { next: "Page suivante" } }}>
        <Pagination pageCount={3} compact="never" />
      </LabelsProvider>,
    );
    expect(html).toContain("Page suivante");
    expect(html).not.toContain("Next page");
  });

  // A made-up language in which every word is one token starting with ¤, so an English word left over is anything else with a letter in it.
  describe("a page translated from one file, with no labels props", () => {
    const list = (name: string, length: number) => Array.from({ length }, (_, index) => `¤${name}${index}`);
    const translation: ComponentLabels = {
      Alert: { dismiss: "¤dismiss" },
      Calendar: {
        calendar: "¤calendar", previousMonth: "¤previousMonth", nextMonth: "¤nextMonth",
        months: list("month", 12), monthsShort: list("monthShort", 12), weekdays: list("weekday", 7), weekdaysShort: list("weekdayShort", 7),
        today: "¤today", todayButton: "¤todayButton", clearButton: "¤clearButton", rangeStart: "¤rangeStart", rangeEnd: "¤rangeEnd",
        previousYear: "¤previousYear", nextYear: "¤nextYear", monthSelect: "¤monthSelect", yearSelect: "¤yearSelect",
        openMonths: (heading) => `${heading} ¤openMonths`, openYears: (year) => `${year} ¤openYears`,
      },
      DataTable: {
        selectAll: "¤selectAll", selectColumn: "¤selectColumn", selectRow: (row) => `¤selectRow ${row}`, row: (n) => `¤row ${arabic(n)}`,
        sorted: (column, direction) => `¤sorted ${column} ${direction === "ascending" ? "¤up" : "¤down"}`,
        rowsShown: (count, total) => `¤rowsShown ${arabic(count)} ${arabic(total)}`,
      },
      DataTableColumnMenu: { trigger: "¤columns", lastColumn: "¤lastColumn" },
      DataTablePagination: { pageSize: "¤pageSize", summary: (first, last, total) => `${arabic(first)}–${arabic(last)} ¤of ${arabic(total)}` },
      DatePicker: { day: "¤day", month: "¤month", year: "¤year", empty: "¤empty", openPicker: "¤openPicker", pickerName: "¤pickerName", clear: "¤clear", chosen: (date) => `¤chosen ${date}` },
      DateRangePicker: { start: "¤start", end: "¤end", day: "¤day", month: "¤month", year: "¤year", empty: "¤empty", openPicker: "¤openRange", pickerName: "¤rangeName", clear: "¤clearRange" },
      Dialog: { close: "¤close" },
      Input: { clear: "¤clear" },
      Pagination: {
        navigation: "¤navigation", previous: "¤previous", previousText: "¤previous", next: "¤next", nextText: "¤next",
        page: (page) => `¤page ${arabic(page)}`, summary: (page, count) => `¤page ${arabic(page)} ¤of ${arabic(count)}`,
      },
      TableToolbarActiveFilters: { list: "¤filters", clearAll: "¤clearAll", remove: (label) => `¤remove ${label}`, applied: (count) => `¤applied ${arabic(count)}` },
      TableToolbarSelection: { group: "¤selection", selected: (count) => `¤selected ${arabic(count)}`, clear: "¤clear", cleared: "¤cleared" },
      TableToolbarSummary: { loading: "¤loading", results: (count) => `¤results ${arabic(count)}` },
    };

    /** Every text and spoken name on the page that still has a letter once the translated words are taken out. */
    function untranslated(): string[] {
      const texts: string[] = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        if (!walker.currentNode.parentElement?.closest("style, script")) texts.push(walker.currentNode.textContent ?? "");
      }
      for (const element of document.body.querySelectorAll("*")) {
        for (const name of ["aria-label", "aria-valuetext", "aria-roledescription", "aria-placeholder", "title", "placeholder", "alt"]) {
          const text = element.getAttribute(name);
          if (text) texts.push(text);
        }
      }
      return texts.filter((text) => /\p{L}/u.test(text.replace(/¤\w+/g, "")));
    }

    interface Row {
      id: string;
      name: string;
    }
    const rows: Row[] = Array.from({ length: 25 }, (_, index) => ({ id: String(index), name: `¤name${index}` }));
    const columns: DataTableColumn<Row>[] = [
      { id: "name", header: "¤name", accessor: (row) => row.name, sortable: true, rowHeader: true },
      { id: "size", header: "¤size", accessor: (row) => row.id.length },
    ];

    function Selection() {
      const { selectedCount } = useDataTable();
      return <TableToolbar.Selection count={selectedCount} onClear={() => undefined} />;
    }

    function Page() {
      return (
        <>
          <Alert onOpenChange={() => undefined} dismissible>
            ¤saved
          </Alert>
          <SearchInput aria-label="¤search" defaultValue="¤text" onClear={() => undefined} />
          <DatePicker aria-label="¤due" defaultValue="2026-10-14" today="2026-10-14" clearable />
          <DateRangePicker aria-label="¤trip" defaultValue={["2026-10-05", "2026-10-09"]} today="2026-10-14" clearable />
          <DataTable columns={columns} data={rows} getRowId={(row) => row.id} aria-label="¤people" selectionMode="multiple" defaultSort={[{ columnId: "name", direction: "ascending" }]}>
            <TableToolbar aria-label="¤tools">
              <TableToolbar.ActiveFilters items={[{ id: "a", label: "¤filter" }, { id: "b", label: "¤other" }]} onRemove={() => undefined} onClearAll={() => undefined} />
              <TableToolbar.Summary count={25} />
              <Selection />
              <DataTable.ColumnMenu />
            </TableToolbar>
            <DataTable.Pagination compact="never" />
          </DataTable>
          <Dialog>
            <Dialog.Trigger>¤open</Dialog.Trigger>
            <Dialog.Content>
              <Dialog.Header>
                <Dialog.Title>¤title</Dialog.Title>
              </Dialog.Header>
            </Dialog.Content>
          </Dialog>
        </>
      );
    }

    it("has no English left, at rest or with its panels open", async () => {
      const user = userEvent.setup();
      render(
        <LabelsProvider labels={translation} formatNumber={arabic}>
          <Page />
        </LabelsProvider>,
      );
      expect(screen.getByRole("navigation", { name: "¤navigation" })).toBeInTheDocument();
      expect(untranslated()).toEqual([]);

      await user.click(screen.getAllByRole("checkbox")[1] as HTMLElement);
      expect(untranslated()).toEqual([]);

      await user.click(screen.getByRole("button", { name: /¤openPicker/ }));
      const calendar = await screen.findByRole("dialog");
      expect(within(calendar).getAllByText("¤weekdayShort1").length).toBeGreaterThan(0);
      expect(within(calendar).getByRole("button", { name: /¤month9 ١٤, ٢٠٢٦/ })).toBeInTheDocument();
      expect(untranslated()).toEqual([]);
      await user.keyboard("{Escape}");

      await user.click(screen.getByRole("button", { name: /¤openRange/ }));
      await screen.findByRole("dialog");
      expect(untranslated()).toEqual([]);
      await user.keyboard("{Escape}");

      await user.click(screen.getByRole("button", { name: "¤open" }));
      await screen.findByRole("button", { name: "¤close" });
      expect(untranslated()).toEqual([]);
    });

    it("would be found out without the provider", () => {
      vi.spyOn(console, "warn").mockImplementation(() => undefined);
      render(<Page />);
      expect(untranslated().length).toBeGreaterThan(20);
    });
  });
});
