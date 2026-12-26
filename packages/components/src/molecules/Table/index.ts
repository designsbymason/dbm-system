export { Table } from "./Table";
// Each part by its own name too, for a Next.js server file, where `Table.Body` can't be read (ADR-0292).
export { TableBody, TableCaption, TableCell, TableEmpty, TableFooter, TableHeader, TableHeaderCell, TableRow } from "./Table";
export type {
  TableBodyProps,
  TableCaptionProps,
  TableCellAlign,
  TableCellProps,
  TableEmptyProps,
  TableFooterProps,
  TableHeaderCellProps,
  TableHeaderProps,
  TableProps,
  TableRowProps,
  TableSize,
  TableTone,
  TableVariant,
} from "./Table.types";
