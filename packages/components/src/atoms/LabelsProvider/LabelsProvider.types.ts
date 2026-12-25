import type { ReactNode } from "react";
import type { InputLabels } from "../../atoms/Input/Input.types";
import type { SkipLinkLabels } from "../../atoms/SkipLink/SkipLink.types";
import type { TextareaLabels } from "../../atoms/Textarea/Textarea.types";
import type { AlertLabels } from "../../molecules/Alert/Alert.types";
import type { AvatarGroupLabels } from "../../molecules/AvatarGroup/AvatarGroup.types";
import type { BreadcrumbLabels } from "../../molecules/Breadcrumb/Breadcrumb.types";
import type { CalendarLabels } from "../../molecules/Calendar/Calendar.types";
import type { CodeBlockLabels } from "../../molecules/CodeBlock/CodeBlock.types";
import type { EditableTextLabels } from "../../molecules/EditableText/EditableText.types";
import type { NumberInputLabels } from "../../molecules/NumberInput/NumberInput.types";
import type { PaginationLabels } from "../../molecules/Pagination/Pagination.types";
import type { PasswordInputLabels } from "../../molecules/PasswordInput/PasswordInput.types";
import type { PinInputLabels } from "../../molecules/PinInput/PinInput.types";
import type { PopoverLabels } from "../../molecules/Popover/Popover.types";
import type { RangeSliderLabels } from "../../molecules/RangeSlider/RangeSlider.types";
import type { RatingInputLabels } from "../../molecules/RatingInput/RatingInput.types";
import type { SelectLabels } from "../../molecules/Select/Select.types";
import type { SplitterLabels } from "../../molecules/Splitter/Splitter.types";
import type { StatTrendLabels } from "../../molecules/Stat/Stat.types";
import type { TableOfContentsLabels } from "../../molecules/TableOfContents/TableOfContents.types";
import type { TableToolbarFilterLabels, TableToolbarActiveFiltersLabels, TableToolbarSummaryLabels, TableToolbarSelectionLabels, TableToolbarFiltersLabels } from "../../molecules/TableToolbar/TableToolbar.types";
import type { TabsListLabels } from "../../molecules/Tabs/Tabs.types";
import type { TagsInputLabels } from "../../molecules/TagsInput/TagsInput.types";
import type { TimePickerLabels } from "../../molecules/TimePicker/TimePicker.types";
import type { TimeRangePickerLabels } from "../../molecules/TimeRangePicker/TimeRangePicker.types";
import type { ToolbarLabels } from "../../molecules/Toolbar/Toolbar.types";
import type { CarouselLabels } from "../../organisms/Carousel/Carousel.types";
import type { ColorPickerLabels } from "../../organisms/ColorPicker/ColorPicker.types";
import type { ComboboxLabels } from "../../organisms/Combobox/Combobox.types";
import type { CommandPaletteLabels } from "../../organisms/CommandPalette/CommandPalette.types";
import type { ConfirmDialogLabels } from "../../organisms/ConfirmDialog/ConfirmDialog.types";
import type { DataTableLabels, DataTablePaginationLabels, DataTableColumnMenuLabels } from "../../organisms/DataTable/DataTable.types";
import type { DatePickerLabels } from "../../organisms/DatePicker/DatePicker.types";
import type { DateRangePickerLabels } from "../../organisms/DateRangePicker/DateRangePicker.types";
import type { DialogLabels } from "../../organisms/Dialog/Dialog.types";
import type { DrawerLabels } from "../../organisms/Drawer/Drawer.types";
import type { EditorTabsLabels } from "../../organisms/EditorTabs/EditorTabs.types";
import type { FileUploadLabels } from "../../organisms/FileUpload/FileUpload.types";
import type { FormLabels } from "../../organisms/Form/Form.types";
import type { ImageViewerLabels } from "../../organisms/ImageViewer/ImageViewer.types";
import type { MenuLabels } from "../../organisms/Menu/Menu.types";
import type { MenubarLabels } from "../../organisms/Menubar/Menubar.types";
import type { MultiSelectLabels } from "../../organisms/MultiSelect/MultiSelect.types";
import type { NavbarLabels } from "../../organisms/Navbar/Navbar.types";
import type { NavigationMenuLabels } from "../../organisms/NavigationMenu/NavigationMenu.types";
import type { SidebarLabels } from "../../organisms/Sidebar/Sidebar.types";
import type { StepperLabels } from "../../organisms/Stepper/Stepper.types";
import type { TimelineLabels } from "../../organisms/Timeline/Timeline.types";
import type { ToastLabels } from "../../organisms/Toast/Toast.types";
import type { TourLabels } from "../../organisms/Tour/Tour.types";
import type { TreeLabels } from "../../organisms/Tree/Tree.types";
import type { AppShellSidebarLabels, AppShellMainLabels, AppShellAsideLabels, AppShellAsideToggleLabels } from "../../templates/AppShell/AppShell.types";
import type { PageShellLabels, PageShellAsideLabels, PageShellAsideToggleLabels, PageShellMainLabels } from "../../templates/PageShell/PageShell.types";

/**
 * The built-in words of every component that has any, by component. The name is the one its labels type has: `Dialog` takes `DialogLabels`,
 * `DataTablePagination` takes `DataTablePaginationLabels` (`DataTable.Pagination`). Every key is optional, and so is every label: what is left
 * out stays English. `ContextMenu` uses `Menu`, `SearchInput` uses `Input`, and the shells' skip links use `SkipLink`.
 */
export interface ComponentLabels {
  /** The words of `Alert`. */
  Alert?: Partial<AlertLabels>;
  /** The words of `AppShell.Aside`. */
  AppShellAside?: Partial<AppShellAsideLabels>;
  /** The words of `AppShell.AsideToggle`. */
  AppShellAsideToggle?: Partial<AppShellAsideToggleLabels>;
  /** The words of `AppShell.Main`. */
  AppShellMain?: Partial<AppShellMainLabels>;
  /** The words of `AppShell.Sidebar`. */
  AppShellSidebar?: Partial<AppShellSidebarLabels>;
  /** The words of `AvatarGroup`. */
  AvatarGroup?: Partial<AvatarGroupLabels>;
  /** The words of `Breadcrumb`. */
  Breadcrumb?: Partial<BreadcrumbLabels>;
  /** The words of `Calendar`. */
  Calendar?: Partial<CalendarLabels>;
  /** The words of `Carousel`. */
  Carousel?: Partial<CarouselLabels>;
  /** The words of `CodeBlock`. */
  CodeBlock?: Partial<CodeBlockLabels>;
  /** The words of `ColorPicker`. */
  ColorPicker?: Partial<ColorPickerLabels>;
  /** The words of `Combobox`. */
  Combobox?: Partial<ComboboxLabels>;
  /** The words of `CommandPalette`. */
  CommandPalette?: Partial<CommandPaletteLabels>;
  /** The words of `ConfirmDialog`. */
  ConfirmDialog?: Partial<ConfirmDialogLabels>;
  /** The words of `DataTable`. */
  DataTable?: Partial<DataTableLabels>;
  /** The words of `DataTable.ColumnMenu`. */
  DataTableColumnMenu?: Partial<DataTableColumnMenuLabels>;
  /** The words of `DataTable.Pagination`. */
  DataTablePagination?: Partial<DataTablePaginationLabels>;
  /** The words of `DatePicker`. */
  DatePicker?: Partial<DatePickerLabels>;
  /** The words of `DateRangePicker`. */
  DateRangePicker?: Partial<DateRangePickerLabels>;
  /** The words of `Dialog`. */
  Dialog?: Partial<DialogLabels>;
  /** The words of `Drawer`. */
  Drawer?: Partial<DrawerLabels>;
  /** The words of `EditableText`. */
  EditableText?: Partial<EditableTextLabels>;
  /** The words of `EditorTabs`. */
  EditorTabs?: Partial<EditorTabsLabels>;
  /** The words of `FileUpload`. */
  FileUpload?: Partial<FileUploadLabels>;
  /** The words of `Form`. */
  Form?: Partial<FormLabels>;
  /** The words of `ImageViewer`. */
  ImageViewer?: Partial<ImageViewerLabels>;
  /** The words of `Input`. */
  Input?: Partial<InputLabels>;
  /** The words of `Menu`. */
  Menu?: Partial<MenuLabels>;
  /** The words of `Menubar`. */
  Menubar?: Partial<MenubarLabels>;
  /** The words of `MultiSelect`. */
  MultiSelect?: Partial<MultiSelectLabels>;
  /** The words of `Navbar`. */
  Navbar?: Partial<NavbarLabels>;
  /** The words of `NavigationMenu`. */
  NavigationMenu?: Partial<NavigationMenuLabels>;
  /** The words of `NumberInput`. */
  NumberInput?: Partial<NumberInputLabels>;
  /** The words of `PageShell`. */
  PageShell?: Partial<PageShellLabels>;
  /** The words of `PageShell.Aside`. */
  PageShellAside?: Partial<PageShellAsideLabels>;
  /** The words of `PageShell.AsideToggle`. */
  PageShellAsideToggle?: Partial<PageShellAsideToggleLabels>;
  /** The words of `PageShell.Main`. */
  PageShellMain?: Partial<PageShellMainLabels>;
  /** The words of `Pagination`. */
  Pagination?: Partial<PaginationLabels>;
  /** The words of `PasswordInput`. */
  PasswordInput?: Partial<PasswordInputLabels>;
  /** The words of `PinInput`. */
  PinInput?: Partial<PinInputLabels>;
  /** The words of `Popover`. */
  Popover?: Partial<PopoverLabels>;
  /** The words of `RangeSlider`. */
  RangeSlider?: Partial<RangeSliderLabels>;
  /** The words of `RatingInput`. */
  RatingInput?: Partial<RatingInputLabels>;
  /** The words of `Select`. */
  Select?: Partial<SelectLabels>;
  /** The words of `Sidebar`. */
  Sidebar?: Partial<SidebarLabels>;
  /** The words of `SkipLink`. */
  SkipLink?: Partial<SkipLinkLabels>;
  /** The words of `Splitter`. */
  Splitter?: Partial<SplitterLabels>;
  /** The words of `Stat.Trend`. */
  StatTrend?: Partial<StatTrendLabels>;
  /** The words of `Stepper`. */
  Stepper?: Partial<StepperLabels>;
  /** The words of `TableOfContents`. */
  TableOfContents?: Partial<TableOfContentsLabels>;
  /** The words of `TableToolbar.ActiveFilters`. */
  TableToolbarActiveFilters?: Partial<TableToolbarActiveFiltersLabels>;
  /** The words of `TableToolbar.Filter`. */
  TableToolbarFilter?: Partial<TableToolbarFilterLabels>;
  /** The words of `TableToolbar.Filters`. */
  TableToolbarFilters?: Partial<TableToolbarFiltersLabels>;
  /** The words of `TableToolbar.Selection`. */
  TableToolbarSelection?: Partial<TableToolbarSelectionLabels>;
  /** The words of `TableToolbar.Summary`. */
  TableToolbarSummary?: Partial<TableToolbarSummaryLabels>;
  /** The words of `Tabs.List`. */
  TabsList?: Partial<TabsListLabels>;
  /** The words of `TagsInput`. */
  TagsInput?: Partial<TagsInputLabels>;
  /** The words of `Textarea`. */
  Textarea?: Partial<TextareaLabels>;
  /** The words of `TimePicker`. */
  TimePicker?: Partial<TimePickerLabels>;
  /** The words of `TimeRangePicker`. */
  TimeRangePicker?: Partial<TimeRangePickerLabels>;
  /** The words of `Timeline`. */
  Timeline?: Partial<TimelineLabels>;
  /** The words of `Toast`. */
  Toast?: Partial<ToastLabels>;
  /** The words of `Toolbar`. */
  Toolbar?: Partial<ToolbarLabels>;
  /** The words of `Tour`. */
  Tour?: Partial<TourLabels>;
  /** The words of `Tree`. */
  Tree?: Partial<TreeLabels>;
}

export interface LabelsProviderProps {
  /**
   * The words components write themselves (button names, announcements, summaries), by component: `{ Dialog: { close: "Fermer" } }`. A component
   * inside uses its entry for every label its own `labels` prop leaves out, and stays English for what neither gives. Keep the object outside
   * the component that renders the provider, or memoize it, so the components inside do not work their words out again on every render.
   */
  labels?: ComponentLabels;
  /**
   * How every component inside writes the numbers it shows (page numbers, counts, dates, percentages), unless its own `formatNumber` says
   * otherwise: `new Intl.NumberFormat("ar-EG", { useGrouping: false }).format`. Turn grouping off, or a year is written 2,026. A label that is a
   * function of yours is given the plain number, so write it there with the same function.
   * @default (value) => String(value)
   */
  formatNumber?: (value: number) => string;
  /** What the words apply to. The provider draws no element of its own. */
  children?: ReactNode;
}
