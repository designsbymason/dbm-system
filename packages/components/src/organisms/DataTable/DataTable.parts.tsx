import { ColumnsIcon } from "@dbm-system/icons";
import { cx, mergeDefined } from "@dbm-system/utils";
import { forwardRef, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { FocusEvent } from "react";
import { Button } from "../../atoms/Button";
import { Pagination } from "../../molecules/Pagination";
import { Select } from "../../molecules/Select";
import { TableToolbar } from "../../molecules/TableToolbar";
import { Menu } from "../Menu";
import { DataTableContext, useDataTable } from "./DataTable.context";
import styles from "./DataTable.module.css";
import type {
  DataTableColumnMenuLabels,
  DataTableColumnMenuProps,
  DataTablePaginationLabels,
  DataTablePaginationProps,
  DataTableSelectionProps,
  DataTableToolbarProps,
} from "./DataTable.types";
import { rangeOf } from "./DataTable.page";
import { useDirection } from "../../atoms/DirectionProvider";
import { warnOnce } from "../../internal/warnOnce";
import { useFormatNumber, useProvidedLabels } from "../../internal/useProvidedLabels";

// Each number is wrapped in a bidirectional isolate (U+2068 … U+2069): in a script with right-to-left digits the dash between two
// numbers joins their run and a left-to-right page reads "1–10" as "10-1" (`05-component-api-conventions.md` §3).
const isolate = (text: string) => `\u2068${text}\u2069`;

const collapseClass = { sm: styles.collapseSm, md: styles.collapseMd, lg: styles.collapseLg, xl: styles.collapseXl, never: undefined } as const;
const compactClass = { sm: styles.compactSm, md: styles.compactMd, lg: styles.compactLg, xl: styles.compactXl, never: undefined } as const;

/** The widths the compact step names, in rem (the breakpoint tokens `sm` to `xl`; a container query cannot read a custom property, so the stylesheet writes them out too). */
const compactStepRem = { sm: 40, md: 48, lg: 64, xl: 80 } as const;

/**
 * Keeps keyboard focus in the footer when it crosses the compact step. The numbered pager and the compact one are both in the page, one hidden by CSS, so a
 * control that has focus in the one being hidden would drop focus to the top of the document. The box's focus events say which control had it (not read at
 * the moment of the change, when the browser may already have dropped it), and once the width has crossed the step and focus has gone, it moves to the
 * control with the same name in the other pager (Previous, Next, First, Last), or to the last control (Next) for one that has no counterpart (a page number).
 */
function useCompactFocusHand(box: HTMLElement | null, step: keyof typeof compactStepRem | "never") {
  const lastFocus = useRef<HTMLElement | null>(null);
  const narrow = useRef<boolean | null>(null);
  const onFocus = useCallback((event: FocusEvent<HTMLElement>) => {
    lastFocus.current = event.target;
  }, []);
  const onBlur = useCallback((event: FocusEvent<HTMLElement>) => {
    // Focus going somewhere outside the footer ends the memory; focus dropped by something being hidden (no related target) does not.
    if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) lastFocus.current = null;
  }, []);
  useEffect(() => {
    if (!box || step === "never" || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(() => {
      const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const nowNarrow = box.getBoundingClientRect().width < compactStepRem[step] * rem;
      const before = narrow.current;
      narrow.current = nowNarrow;
      if (before === null || before === nowNarrow) return;
      requestAnimationFrame(() => {
        const from = lastFocus.current;
        if (!from || !box.contains(from) || from.checkVisibility()) return;
        // Focus is still on the hidden control or has been dropped to the page (the browser drops it at its next style pass, which may not have run yet);
        // anywhere else means the reader moved it on purpose.
        const active = document.activeElement;
        if (active && active !== document.body && active !== from) return;
        const buttons = [...box.querySelectorAll<HTMLElement>("button")].filter((button) => button.checkVisibility() && !button.hasAttribute("disabled"));
        const name = from.getAttribute("aria-label");
        const target = (name ? buttons.find((button) => button.getAttribute("aria-label") === name) : undefined) ?? buttons.filter((button) => button.closest("nav")).at(-1);
        if (target) {
          target.focus();
          lastFocus.current = target;
        }
      });
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, [box, step]);
  return { onFocus, onBlur };
}

const makePaginationLabels = (formatNumber: (value: number) => string): DataTablePaginationLabels => ({
  summary: (first, last, total) => `${isolate(formatNumber(first))}–${isolate(formatNumber(last))} of ${isolate(formatNumber(total))}`,
  pageSize: "Rows per page",
});

/**
 * The bar above a `DataTable`: a `TableToolbar`, so it takes the same parts (`TableToolbar.Search`, `.Filter`,
 * `.ActiveFilters`, `.Summary`, `.Filters`) and `DataTable.Selection`. Place it as a direct child of the `DataTable`; it is drawn
 * above the table.
 *
 * @example
 * ```tsx
 * <DataTable aria-label="Team" columns={columns} data={rows}>
 *   <DataTable.Toolbar aria-label="Team table tools">
 *     <TableToolbar.Row>
 *       <TableToolbar.Search>
 *         <SearchInput aria-label="Search the team" onSearch={setQuery} />
 *       </TableToolbar.Search>
 *     </TableToolbar.Row>
 *   </DataTable.Toolbar>
 * </DataTable>
 * ```
 */
const DataTableToolbar = forwardRef<HTMLDivElement, DataTableToolbarProps>((props, ref) => <TableToolbar {...props} ref={ref} />);
DataTableToolbar.displayName = "DataTable.Toolbar";

/**
 * The bulk-action row of a `DataTable.Toolbar`: it appears when rows are chosen, says how many, offers "clear" (and
 * "select all N" when it can), and holds your bulk actions as its children. A `TableToolbar.Selection` read from the
 * table's own selection.
 *
 * @example
 * ```tsx
 * <DataTable.Toolbar aria-label="Team table tools">
 *   <DataTable.Selection>
 *     <Toolbar aria-label="Bulk actions" variant="secondary">
 *       <Toolbar.Button>Delete</Toolbar.Button>
 *     </Toolbar>
 *   </DataTable.Selection>
 * </DataTable.Toolbar>
 * ```
 */
const DataTableSelection = forwardRef<HTMLDivElement, DataTableSelectionProps>(({ onSelectAll, ...props }, ref) => {
  const table = useDataTable();
  return (
    <TableToolbar.Selection
      {...props}
      ref={ref}
      count={table.selectedCount}
      totalCount={table.selectableCount}
      onClear={table.clearSelection}
      onSelectAll={onSelectAll ?? table.selectAllRows}
    />
  );
});
DataTableSelection.displayName = "DataTable.Selection";

/**
 * The footer of a `DataTable`: the page controls, "1–10 of 47" and a page size select, all read from the table's own
 * page. Place it as a direct child of the `DataTable`; it is drawn below the table, and its presence turns paging on.
 *
 * `layout` arranges it: `"split"` (the default) puts the range and the page size at the start and the controls at the end;
 * `"centered"` puts the page size at the start, the controls in the middle and the range at the end, and stacks them below
 * `collapseBelow` (a width of the footer itself, not the window's). A change of page size is announced by the table in
 * either layout.
 *
 * @example
 * ```tsx
 * <DataTable aria-label="Team" columns={columns} data={rows} defaultPageSize={10} pageSizeOptions={[5, 10, 25]}>
 *   <DataTable.Pagination />
 * </DataTable>
 *
 * // the centred layout
 * <DataTable.Pagination layout="centered" collapseBelow="md" />
 * ```
 */
const DataTablePagination = forwardRef<HTMLDivElement, DataTablePaginationProps>(
  (
    {
      layout = "split",
      collapseBelow: collapseBelowProp,
      compactBelow = "sm",
      showSummary = true,
      showPageSize = true,
      labels: ownLabels,
      paginationLabels,
      formatNumber: ownFormatNumber,
      dir: dirProp,
      size = "sm",
      className,
      style,
      "data-testid": dataTestId,
      id,
      ...paginationProps
    },
    ref,
  ) => {
    const labelOverrides = useProvidedLabels("DataTablePagination", ownLabels);
    const formatNumber = useFormatNumber(ownFormatNumber);
    const dir = useDirection(dirProp);
    // The footer's own box, held in state so the focus handoff can watch it, and handed on to the forwarded ref.
    const [box, setBox] = useState<HTMLDivElement | null>(null);
    const setBoxRef = useCallback(
      (node: HTMLDivElement | null) => {
        setBox(node);
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );
    const collapseBelow = collapseBelowProp ?? "md";
    if (collapseBelowProp !== undefined && layout !== "centered") {
      warnOnce('DataTable.Pagination: `collapseBelow` has no effect with `layout="split"`; the split footer wraps by itself. Set `layout="centered"` to use it.');
    }
    const table = useContext(DataTableContext);
    if (!table) throw new Error("DataTable.Pagination must be used inside a DataTable, as one of its children.");
    const labels = mergeDefined(makePaginationLabels(formatNumber), labelOverrides);
    const { first, last } = rangeOf(table.page, table.pageSize, table.total);
    const summary = labels.summary(first, last, table.total);
    // The widest the summary can be, so the controls beside it stay put as the numbers change (a fixed width in digits).
    const widest = labels.summary(table.total, table.total, table.total).length;
    const options = table.pageSizeOptions.includes(table.pageSize)
      ? table.pageSizeOptions
      : [...table.pageSizeOptions, table.pageSize].sort((a, b) => a - b);

    const pageSizeSelect = (
      <span className={styles.pageSize}>
        <Select
          size={size}
          value={String(table.pageSize)}
          onValueChange={(next) => table.setPageSize(Number(next))}
          dir={dir}
          aria-label={labels.pageSize}
          className={styles.pageSizeSelect}
        >
          {options.map((option) => (
            <Select.Option key={option} value={String(option)}>
              {formatNumber(option)}
            </Select.Option>
          ))}
        </Select>
      </span>
    );
    const pages = (
      <Pagination
        {...paginationProps}
        size={size}
        pageCount={table.pageCount}
        value={table.page}
        onValueChange={table.setPage}
        labels={paginationLabels}
        formatNumber={formatNumber}
      />
    );
    // Below `compactBelow` the footer is one row: the page size, then the page controls with the range between the arrows (a second pager, always compact,
    // whose summary is the range, and which also says it when the page changes). A container query cannot change what is drawn, so both are in the page: the
    // numbered one shows from the step up, and this one is hidden by an inline style (so a render without the stylesheet, a server render and a print show
    // only the first) that the stylesheet overrides below the step. Left out entirely with `compactBelow="never"`.
    const compactPages =
      compactBelow === "never" ? null : (
        <Pagination
          {...paginationProps}
          compact="always"
          size={size}
          pageCount={table.pageCount}
          value={table.page}
          onValueChange={table.setPage}
          labels={{ ...paginationLabels, ...(showSummary ? { summary: () => summary } : undefined) }}
          formatNumber={formatNumber}
        />
      );
    const compactClassName = compactClass[compactBelow];
    const handoff = useCompactFocusHand(box, compactBelow);

    if (layout === "centered") {
      // The box around the footer is the container the narrow layout asks about (an element cannot query itself); the grid inside is the footer.
      return (
        <div ref={setBoxRef} id={id} data-testid={dataTestId} className={cx(styles.paginationBox, className)} style={style} onFocus={handoff.onFocus} onBlur={handoff.onBlur}>
          <div className={cx(styles.paginationCentered, collapseClass[collapseBelow], compactClassName)}>
            <div className={styles.paginationSize}>{showPageSize && pageSizeSelect}</div>
            <div className={styles.paginationPages}>{pages}</div>
            {compactPages && (
              <div className={styles.paginationPagesCompact} style={{ display: "none" }}>
                {compactPages}
              </div>
            )}
            <span className={styles.paginationRange}>{showSummary && summary}</span>
          </div>
        </div>
      );
    }

    // The box around the footer is the container the compact form asks about (an element cannot query itself), as in `centered`.
    return (
      <div ref={setBoxRef} id={id} data-testid={dataTestId} className={cx(styles.paginationBox, className)} style={style} onFocus={handoff.onFocus} onBlur={handoff.onBlur}>
        <div className={cx(styles.pagination, compactClassName)}>
          <div className={styles.paginationMeta}>
            {showSummary && (
              <span className={styles.summary} style={{ minInlineSize: `${widest}ch` }}>
                {summary}
              </span>
            )}
            {showPageSize && pageSizeSelect}
          </div>
          <div className={styles.pagerWide}>{pages}</div>
          {compactPages && (
            <div className={styles.pagerCompact} style={{ display: "none" }}>
              {compactPages}
            </div>
          )}
        </div>
      </div>
    );
  },
);
DataTablePagination.displayName = "DataTable.Pagination";

const columnMenuLabels: DataTableColumnMenuLabels = {
  trigger: "Columns",
  lastColumn: "At least one column stays",
};

/**
 * A button that opens a menu of the table's columns, each a checkbox item that shows or hides it. It reads and sets the table's
 * hidden columns (`hiddenColumns`, controlled or not), and the last column still drawn can't be turned off. Place it anywhere in
 * the table's children, usually in the toolbar.
 *
 * @example
 * ```tsx
 * <DataTable aria-label="Team" columns={columns} data={rows}>
 *   <DataTable.Toolbar aria-label="Team table tools">
 *     <TableToolbar.Row>
 *       <Spacer />
 *       <DataTable.ColumnMenu />
 *     </TableToolbar.Row>
 *   </DataTable.Toolbar>
 * </DataTable>
 * ```
 */
const DataTableColumnMenu = forwardRef<HTMLButtonElement, DataTableColumnMenuProps>(
  (
    { variant = "secondary", size = "md", icon = ColumnsIcon, align = "end", dir: dirProp, labels: ownLabels, className, style, id, "data-testid": dataTestId },
    ref,
  ) => {
    const labelOverrides = useProvidedLabels("DataTableColumnMenu", ownLabels);
    const dir = useDirection(dirProp);
    const table = useDataTable();
    const labels = mergeDefined(columnMenuLabels, labelOverrides);
    const shown = table.columns.filter((column) => !table.hiddenColumns.includes(column.id));
    return (
      <Menu dir={dir}>
        <Menu.Trigger asChild>
          <Button
            ref={ref}
            id={id}
            data-testid={dataTestId}
            className={className}
            style={style}
            variant={variant}
            size={size}
            leadingIcon={icon ?? undefined}
          >
            {labels.trigger}
          </Button>
        </Menu.Trigger>
        <Menu.Content align={align} size={size} aria-label={labels.trigger}>
          {table.columns.map((column) => {
            const checked = !table.hiddenColumns.includes(column.id);
            const last = checked && shown.length === 1;
            return (
              <Menu.CheckboxItem
                key={column.id}
                checked={checked}
                disabled={last}
                disabledReason={last ? labels.lastColumn : undefined}
                onCheckedChange={(next) =>
                  table.setHiddenColumns(next ? table.hiddenColumns.filter((id) => id !== column.id) : [...table.hiddenColumns, column.id])
                }
              >
                {column.label}
              </Menu.CheckboxItem>
            );
          })}
        </Menu.Content>
      </Menu>
    );
  },
);
DataTableColumnMenu.displayName = "DataTable.ColumnMenu";

export { DataTableColumnMenu, DataTablePagination, DataTableSelection, DataTableToolbar };
