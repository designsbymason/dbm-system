import { MagnifyingGlassIcon } from "@dbm-system/icons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { Button } from "../Button";
import { Icon } from "../Icon";
import { Combobox } from "../../organisms/Combobox";
import { PasswordInput } from "../../molecules/PasswordInput";
import { SearchInput } from "../../molecules/SearchInput";
import { ColorPicker } from "../../organisms/ColorPicker";
import { DatePicker } from "../../organisms/DatePicker";
import { DateRangePicker } from "../../organisms/DateRangePicker";
import { MultiSelect } from "../../organisms/MultiSelect";
import { EditableText } from "../../molecules/EditableText";
import { NumberInput } from "../../molecules/NumberInput";
import { PinInput } from "../../molecules/PinInput";
import { Select } from "../../molecules/Select";
import { TagsInput } from "../../molecules/TagsInput";
import { TimePicker } from "../../molecules/TimePicker";
import { TimeRangePicker } from "../../molecules/TimeRangePicker";
import { Textarea } from "../Textarea";
import { Input } from "./Input";
import type { InputSize } from "./Input.types";

// The checks only a real browser can make, run as stories but hidden from the sidebar and the Docs page (`!dev`): the icons in an input
// are the input's own step, and a larger icon (and the clear button's hit area round it) never makes the field taller.
const meta: Meta = {
  title: "Components/Input/Checks",
  id: "atoms-inputs-input-checks",
  tags: ["!dev"],
  parameters: { layout: "padded" },
};

export default meta;

type Story = StoryObj;

/** Reads any CSS colour (the tokens are OKLCH) as sRGB channels, by painting one pixel of it. */
function toRgb(color: string): [number, number, number] {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return [r!, g!, b!];
}

const sizes = ["xs", "sm", "md", "lg", "xl"] as const satisfies readonly InputSize[];
const token = (name: string) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) * (getComputedStyle(document.documentElement).getPropertyValue(name).trim().endsWith("rem") ? parseFloat(getComputedStyle(document.documentElement).fontSize) : 1);

export const IconsAreTheInputsStep: Story = {
  name: "The prefix, suffix and clear icons are the input's own step, and the field is no taller for them",
  render: () => (
    <div style={{ display: "grid", gap: "var(--dbm-space-4)", maxInlineSize: "24rem" }}>
      {sizes.map((size) => (
        <div key={size} data-size={size} style={{ display: "grid", gap: "var(--dbm-space-2)" }}>
          <Input size={size} aria-label={`${size} plain`} placeholder="plain" />
          <Input
            size={size}
            aria-label={`${size} icons`}
            prefix={<Icon icon={MagnifyingGlassIcon} />}
            suffix={<Icon icon={MagnifyingGlassIcon} />}
            value="text"
            onChange={() => {}}
            onClear={() => {}}
          />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const size of sizes) {
      const group = canvasElement.querySelector(`[data-size="${size}"]`)!;
      const [plain, withIcons] = Array.from(group.children).map((child) => child.querySelector("input")!.parentElement!) as HTMLElement[];
      const expected = token(`--dbm-icon-size-${size}`);
      const svgs = Array.from(withIcons!.querySelectorAll("svg"));
      expect(svgs).toHaveLength(3);
      for (const svg of svgs) expect(svg.getBoundingClientRect().width).toBeCloseTo(expected, 0);
      // the field is as tall as one with no icons, and the clear button sits inside it, off the border
      expect(withIcons!.getBoundingClientRect().height).toBeCloseTo(plain!.getBoundingClientRect().height, 0);
      const box = withIcons!.getBoundingClientRect();
      const clear = withIcons!.querySelector("button")!.getBoundingClientRect();
      expect(clear.top).toBeGreaterThan(box.top);
      expect(clear.bottom).toBeLessThan(box.bottom);
    }
  },
};

const fields = {
  search: (size: InputSize) => <SearchInput size={size} aria-label={`${size} search`} />,
  password: (size: InputSize) => <PasswordInput size={size} aria-label={`${size} password`} defaultValue="secret" />,
  combobox: (size: InputSize) => (
    <Combobox size={size} aria-label={`${size} combobox`} options={[{ value: "a", label: "A" }]} defaultValue="a" />
  ),
} as const;

export const FieldsBuiltOnInputUseTheSameSteps: Story = {
  name: "Search, password and combobox fields draw their icons at the input's step, in a field no taller than a plain one",
  render: () => (
    <div style={{ display: "grid", gap: "var(--dbm-space-2)", maxInlineSize: "24rem" }}>
      {sizes.map((size) => (
        <div key={size} data-size={size} style={{ display: "grid", gap: "var(--dbm-space-2)" }}>
          <Input size={size} aria-label={`${size} plain`} placeholder="plain" />
          {Object.entries(fields).map(([name, render]) => (
            <div key={name} data-field={name}>
              {render(size)}
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const size of sizes) {
      const group = canvasElement.querySelector(`[data-size="${size}"]`)!;
      const plain = group.querySelector("input")!.parentElement!.getBoundingClientRect().height;
      const expected = token(`--dbm-icon-size-${size}`);
      for (const name of Object.keys(fields)) {
        const field = group.querySelector(`[data-field="${name}"]`)!;
        const wrapper = field.querySelector("input")!.parentElement!;
        const svgs = Array.from(wrapper.querySelectorAll("svg"));
        expect(svgs.length, `${size} ${name}`).toBeGreaterThan(0);
        for (const svg of svgs) expect(svg.getBoundingClientRect().width, `${size} ${name}`).toBeCloseTo(expected, 0);
        expect(wrapper.getBoundingClientRect().height, `${size} ${name} height`).toBeCloseTo(plain, 0);
        for (const button of Array.from(wrapper.querySelectorAll("button"))) {
          const box = wrapper.getBoundingClientRect();
          const rect = button.getBoundingClientRect();
          expect(rect.top, `${size} ${name} button`).toBeGreaterThan(box.top);
          expect(rect.bottom, `${size} ${name} button`).toBeLessThan(box.bottom);
        }
      }
    }
  },
};

// Each field with the icons it draws itself, found in the DOM, and what stays true of the field when they are the input's own step.
const family = {
  textarea: {
    render: (size: InputSize) => <Textarea size={size} aria-label={`${size} textarea`} defaultValue="text" onClear={() => {}} />,
    icons: (field: Element) => Array.from(field.querySelectorAll('button[aria-label="Clear"] svg')),
  },
  select: {
    render: (size: InputSize) => (
      <Select size={size} aria-label={`${size} select`} defaultValue="a">
        <Select.Option value="a">A</Select.Option>
      </Select>
    ),
    icons: (field: Element) => Array.from(field.querySelectorAll("button svg")),
  },
  "clearable select": {
    render: (size: InputSize) => (
      <Select size={size} aria-label={`${size} clearable select`} defaultValue="a" onClear={() => {}}>
        <Select.Option value="a">A</Select.Option>
      </Select>
    ),
    // The clear button's own: the caret it replaces stays in the trigger, hidden.
    icons: (field: Element) => Array.from(field.querySelectorAll('button[aria-label="Clear"] svg')),
  },
  datepicker: {
    render: (size: InputSize) => <DatePicker size={size} aria-label={`${size} date`} defaultValue="2026-10-19" clearable />,
    icons: (field: Element) => Array.from(field.querySelectorAll("button svg")),
  },
  timepicker: {
    render: (size: InputSize) => <TimePicker size={size} aria-label={`${size} time`} defaultValue="10:30" clearable />,
    icons: (field: Element) => Array.from(field.querySelectorAll("button svg")),
  },
  tagsinput: {
    render: (size: InputSize) => <TagsInput size={size} aria-label={`${size} tags`} defaultValue={["one"]} clearable />,
    icons: (field: Element) => Array.from(field.querySelectorAll('button[aria-label="Clear all"] svg')),
  },
  editabletext: {
    render: (size: InputSize) => <EditableText size={size} aria-label={`${size} editable`} defaultValue="text" />,
    icons: (field: Element) => Array.from(field.querySelectorAll("svg")),
  },
} as const;

export const OtherFieldsUseTheSameSteps: Story = {
  name: "Textarea, select, date, time, tags and editable text draw their own icons at the input's step",
  render: () => (
    <div style={{ display: "grid", gap: "var(--dbm-space-2)", maxInlineSize: "28rem" }}>
      {sizes.map((size) => (
        <div key={size} data-size={size} style={{ display: "grid", gap: "var(--dbm-space-2)" }}>
          <Input size={size} aria-label={`${size} plain`} placeholder="plain" />
          {Object.entries(family).map(([name, entry]) => (
            <div key={name} data-field={name}>
              {entry.render(size)}
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const size of sizes) {
      const group = canvasElement.querySelector(`[data-size="${size}"]`)!;
      const plain = group.querySelector("input")!.parentElement!.getBoundingClientRect().height;
      const expected = token(`--dbm-icon-size-${size}`);
      for (const [name, entry] of Object.entries(family)) {
        const field = group.querySelector(`[data-field="${name}"]`)!;
        const svgs = entry.icons(field);
        expect(svgs.length, `${size} ${name}`).toBeGreaterThan(0);
        for (const svg of svgs) expect(svg.getBoundingClientRect().width, `${size} ${name}`).toBeCloseTo(expected, 0);
        if (name === "textarea") {
          // the text stops short of the clear button
          const textarea = field.querySelector("textarea")!;
          const button = field.querySelector("button")!.getBoundingClientRect();
          const box = textarea.getBoundingClientRect();
          const style = getComputedStyle(textarea);
          const textEdge = box.right - parseFloat(style.borderRightWidth) - parseFloat(style.paddingRight);
          expect(textEdge, `${size} textarea`).toBeLessThanOrEqual(button.left + 1);
          continue;
        }
        const wrapper = field.firstElementChild!.getBoundingClientRect();
        if (name !== "tagsinput" && name !== "editabletext") expect(wrapper.height, `${size} ${name} height`).toBeCloseTo(plain, 0);
        // a button in the field sits inside its box
        for (const button of Array.from(field.querySelectorAll("button"))) {
          const rect = button.getBoundingClientRect();
          expect(rect.top, `${size} ${name} button`).toBeGreaterThanOrEqual(wrapper.top);
          expect(rect.bottom, `${size} ${name} button`).toBeLessThanOrEqual(wrapper.bottom);
        }
      }
    }
  },
};

export const DecorativeIconsAreSecondary: Story = {
  name: "Decorative icons are icon.secondary and clearable ones icon.default, and both clear 3:1 on the surface",
  render: () => (
    <div style={{ display: "grid", gap: "var(--dbm-space-2)", maxInlineSize: "24rem", background: "var(--dbm-bg-surface)" }}>
      <div data-field="prefix">
        <Input aria-label="prefix" prefix={<Icon icon={MagnifyingGlassIcon} />} value="x" onChange={() => {}} onClear={() => {}} suffix="@example.com" />
      </div>
      <div data-field="own tone">
        <Input aria-label="own tone" prefix={<Icon icon={MagnifyingGlassIcon} tone="brand" />} />
      </div>
      <div data-field="search">
        <SearchInput aria-label="search" />
      </div>
      <div data-field="select">
        <Select aria-label="select" defaultValue="a">
          <Select.Option value="a">A</Select.Option>
        </Select>
      </div>
      <div data-field="password">
        <PasswordInput aria-label="password" defaultValue="x" />
      </div>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const color = (element: Element) => getComputedStyle(element).color;
    const named = (variable: string) => toRgb(getComputedStyle(document.documentElement).getPropertyValue(variable)).join();
    const rgb = (element: Element) => toRgb(color(element)).join();
    const secondary = named("--dbm-icon-secondary");
    const strong = named("--dbm-icon-default");
    const field = (name: string) => canvasElement.querySelector(`[data-field="${name}"]`)!;
    expect(rgb(field("prefix").querySelector("svg")!), "prefix icon").toBe(secondary);
    expect(rgb(field("prefix").querySelector("button svg")!), "clear icon").toBe(strong);
    expect(rgb(field("search").querySelector("svg")!), "search icon").toBe(secondary);
    expect(rgb(field("select").querySelector("svg")!), "caret").toBe(secondary);
    expect(rgb(field("password").querySelector("button svg")!), "toggle icon").toBe(strong);
    expect(rgb(field("own tone").querySelector("svg")!), "an icon with its own tone").not.toBe(secondary);
    // the text in a slot is still the stronger colour, since text needs 4.5:1
    const suffix = Array.from(field("prefix").querySelectorAll("span")).filter((span) => span.textContent === "@example.com").pop()!;
    expect(rgb(suffix), "suffix text").toBe(strong);
    // decorative icons keep the 3:1 non-text floor on the field's surface
    const surface = toRgb(getComputedStyle(document.documentElement).getPropertyValue("--dbm-bg-surface"));
    const lum = ([r, g, b]: [number, number, number]) => {
      const c = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
      return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b);
    };
    const [a, b] = [lum(toRgb(color(field("prefix").querySelector("svg")!))), lum(surface)];
    expect((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toBeGreaterThanOrEqual(3);
  },
};

export const AutoResizeRefits: Story = {
  name: "An auto-resizing textarea refits when it is shown and when it gets narrower",
  render: () => (
    <div data-testid="frame" style={{ display: "none", inlineSize: "24rem" }}>
      <Textarea aria-label="refit" autoResize defaultValue="The quick brown fox jumps over the lazy dog and keeps on running for a long while, so this wraps." />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const frame = canvasElement.querySelector<HTMLElement>('[data-testid="frame"]')!;
    const field = frame.querySelector("textarea")!;
    const fits = () => expect(field.clientHeight).toBeGreaterThanOrEqual(field.scrollHeight);
    frame.style.display = "block";
    await waitFor(fits);
    const wide = field.clientHeight;
    frame.style.inlineSize = "10rem";
    await waitFor(() => expect(field.clientHeight).toBeGreaterThan(wide));
    await waitFor(fits);
  },
};

const fruit = [{ value: "a", label: "Apple" }];

// Every one-line control that sits beside a `Button` in a form. `e2e/browsers.spec.ts` measures this story in Firefox and WebKit too: both make a
// native `<input>` at least as tall as its font's normal line, which Chromium does only for a date or a time.
const oneLineFields: Record<string, (size: InputSize, label: string) => React.ReactElement> = {
  input: (size, label) => <Input size={size} aria-label={label} defaultValue="text" />,
  "input date": (size, label) => <Input size={size} type="date" aria-label={label} />,
  "input time": (size, label) => <Input size={size} type="time" aria-label={label} />,
  "input clear": (size, label) => <Input size={size} aria-label={label} defaultValue="text" onClear={() => {}} />,
  search: (size, label) => <SearchInput size={size} aria-label={label} />,
  password: (size, label) => <PasswordInput size={size} aria-label={label} />,
  number: (size, label) => <NumberInput size={size} aria-label={label} defaultValue={3} />,
  combobox: (size, label) => <Combobox size={size} aria-label={label} options={fruit} />,
  "date picker": (size, label) => <DatePicker size={size} aria-label={label} />,
  "date range": (size, label) => <DateRangePicker size={size} aria-label={label} />,
  "time picker": (size, label) => <TimePicker size={size} aria-label={label} />,
  "time range": (size, label) => <TimeRangePicker size={size} aria-label={label} />,
  "color picker": (size, label) => <ColorPicker size={size} aria-label={label} defaultValue="#336699" />,
  "editable text": (size, label) => <EditableText size={size} aria-label={label} defaultValue="text" />,
  "editable text open": (size, label) => <EditableText size={size} aria-label={label} defaultValue="text" defaultEditing />,
  select: (size, label) => (
    <Select size={size} aria-label={label} placeholder="Pick one">
      <Select.Option value="a">Apple</Select.Option>
    </Select>
  ),
  "empty select": (size, label) => (
    <Select size={size} aria-label={label}>
      <Select.Option value="a">Apple</Select.Option>
    </Select>
  ),
  "empty clearable select": (size, label) => (
    <Select size={size} aria-label={label} onClear={() => {}}>
      <Select.Option value="a">Apple</Select.Option>
    </Select>
  ),
};

/** The box a field is drawn in: the outermost element with a border. */
const boxOf = (element: Element) =>
  [element, ...Array.from(element.querySelectorAll("*"))].find((each) => {
    const style = getComputedStyle(each);
    return parseFloat(style.borderTopWidth) > 0 && style.position !== "absolute" && each.getBoundingClientRect().width > 24;
  })!;

export const EveryFieldIsAsTallAsAButton: Story = {
  name: "Every one-line field is as tall as a Button of its size, empty or filled",
  render: () => (
    <div style={{ display: "grid", gap: "var(--dbm-space-4)" }}>
      {sizes.map((size) => (
        <div key={size} data-size={size} style={{ display: "grid", gap: "var(--dbm-space-1)", justifyItems: "start" }}>
          <Button size={size}>Save</Button>
          {Object.entries(oneLineFields).map(([name, render]) => (
            <div key={name} data-field={name}>
              {render(size, `${size} ${name}`)}
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const size of sizes) {
      const group = canvasElement.querySelector(`[data-size="${size}"]`)!;
      const button = group.querySelector("button")!.getBoundingClientRect().height;
      for (const name of Object.keys(oneLineFields)) {
        const field = boxOf(group.querySelector(`[data-field="${name}"]`)!);
        expect(Math.abs(field.getBoundingClientRect().height - button), `${size} ${name}`).toBeLessThan(0.6);
      }
    }
  },
};

const typedFields = {
  input: <Input aria-label="input" defaultValue="Å" />,
  combobox: <Combobox aria-label="combobox" options={fruit} />,
  "tags input": <TagsInput aria-label="tags input" />,
  "multi select": <MultiSelect aria-label="multi select" options={fruit} />,
  "color picker": <ColorPicker aria-label="color picker" defaultValue="#336699" />,
} as const;

export const TallLettersAreNotCutOff: Story = {
  name: "A field's input is taller than its font's own line, so the top of a tall letter is never cut off",
  render: () => (
    <div style={{ display: "grid", gap: "var(--dbm-space-2)", maxInlineSize: "24rem" }}>
      {sizes.map((size) => (
        <div key={size} data-size={size} style={{ display: "grid", gap: "var(--dbm-space-2)" }}>
          {Object.entries(typedFields).map(([name, field]) => (
            <div key={name} data-field={name}>
              <field.type {...(field.props as object)} {...({ size, "aria-label": `${size} ${name}` } as object)} />
            </div>
          ))}
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    await document.fonts.ready;
    for (const input of Array.from(canvasElement.querySelectorAll<HTMLInputElement>('input:not([type="hidden"], [aria-hidden="true"])'))) {
      const style = getComputedStyle(input);
      const line = document.createElement("span");
      Object.assign(line.style, { fontFamily: style.fontFamily, fontSize: style.fontSize, lineHeight: "normal", display: "inline-block" });
      line.textContent = "Ågjp";
      canvasElement.append(line);
      const needed = line.getBoundingClientRect().height;
      line.remove();
      expect(input.clientHeight + 0.5, input.getAttribute("aria-label") ?? "input").toBeGreaterThanOrEqual(needed);
    }
  },
};

export const TypedInEveryBrowser: Story = {
  name: "The fields e2e/browsers.spec.ts types into in Chromium, Firefox and WebKit",
  render: () => (
    <div style={{ display: "grid", gap: "var(--dbm-space-4)", justifyItems: "start" }}>
      <Input aria-label="Name" />
      <NumberInput aria-label="Amount" />
      <PinInput aria-label="Code" length={6} />
      <TimePicker aria-label="Start" />
      <DatePicker aria-label="Due" format="dmy" />
    </div>
  ),
};
