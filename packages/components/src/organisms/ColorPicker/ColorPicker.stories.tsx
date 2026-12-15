import type { Meta, StoryContext, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import { useArgs } from "storybook/preview-api";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";
import { Button } from "../../atoms/Button";
import { Text } from "../../atoms/Text";
import { FormField } from "../../molecules/FormField";
import { ColorPicker } from "./ColorPicker";
import type { ColorPickerController, ColorPickerFormat } from "./ColorPicker.types";
import { colorPickerPlaygroundSnippet, colorPickerSnippets } from "./ColorPicker.snippets";

const swatchList = ["#5548a4", "#2e8a7d", { value: "oklch(0.7 0.15 60)", label: "Amber" }, "#d92d20", "#1f2937"];

const meta: Meta<typeof ColorPicker> = {
  title: "Components/ColorPicker",
  id: "organisms-inputs-colorpicker",
  component: ColorPicker,
  parameters: { layout: "padded" },
  // Core value props first, then the format and content props, then visual and state props, then the panel and form wiring,
  // then advanced/escape-hatch props last (07-storybook-and-documentation-standards.md §4 item 3).
  argTypes: {
    size: {
      control: "select",
      options: ["xs", "sm", "md", "lg", "xl"],
      description: "Overall size, on the shared scale; the field's height matches Input at the same step.",
      table: { defaultValue: { summary: '"md"' } },
    },
    hasError: {
      control: "boolean",
      description: "Shows the error state: a danger-coloured border and aria-invalid. Text that is not a color shows it too, without this.",
      table: { defaultValue: { summary: "false" } },
    },
    value: {
      control: false,
      description: 'The color, as text in format ("#5548a4"). "" or omitted for no color. Any readable spelling is accepted and written back in format.',
    },
    defaultValue: {
      control: "text",
      description: "The initial color for uncontrolled usage, written like value — ignored once value is provided.",
      table: { defaultValue: { summary: '""' } },
    },
    onValueChange: {
      control: false,
      description: "Called with the new color, written in format, whenever it changes: a step of a drag, a key, a swatch, the eyedropper, committed text and the clear button.",
    },
    onValueCommit: {
      control: false,
      description: "Called once with the final color, when a drag is released, a key step completes, text is committed, or a swatch, the eyedropper or the clear button is used.",
    },
    format: {
      control: "select",
      options: ["hex", "rgb", "hsl", "oklch"],
      description: "The controlled format: how the color is written, as the text in the field and the string the callbacks and name carry. Typed text may use any of them. Pair it with onFormatChange when showFormatSwitch is on.",
      table: { defaultValue: { summary: '"hex"' } },
    },
    defaultFormat: {
      control: false,
      description: "The initial format for uncontrolled usage — ignored once format is provided.",
      table: { defaultValue: { summary: '"hex"' } },
    },
    onFormatChange: { control: false, description: "Called with the new format when the format switch is used. The value is reported in the new format at the same moment." },
    showFormatSwitch: {
      control: "boolean",
      description: "Adds a row of buttons to the panel (Hex, RGB, HSL, OKLCH) that changes the format. Choosing one rewrites the field and reports the color in the new format, so leave it off where the value must always be one spelling.",
      table: { defaultValue: { summary: "false" } },
    },
    showChannelInputs: {
      control: "boolean",
      description: "Adds number fields to the panel for each channel of the format (one field for the whole hex code for hex; R, G, B for rgb; H, S, L for hsl; L, C, H for oklch), and opacity with alpha. The color follows as you type, and is committed on Enter or on leaving the field.",
      table: { defaultValue: { summary: "false" } },
    },
    showRecent: {
      control: "boolean",
      description: "Draws a row of the colors most recently chosen at the end of the panel. A color joins it when it is settled (a drag released, a key step, a swatch, the eyedropper, committed text or a channel field); a repeat moves to the front, and the row holds maxRecent.",
      table: { defaultValue: { summary: "false" } },
    },
    maxRecent: {
      control: { type: "number", min: 1, max: 12 },
      description: "The most colors the recent row holds. Adding past it drops the oldest.",
      table: { defaultValue: { summary: "5" } },
    },
    recentColors: { control: false, description: "The controlled list of recent colors, newest first, each written as hex. Pair it with onRecentColorsChange to keep the list somewhere of your own. Needs showRecent." },
    onRecentColorsChange: { control: false, description: "Called with the new list (newest first, at most maxRecent) whenever a color joins it or controller.clearRecent() empties it." },
    persistKey: { control: false, description: "Names a list the picker keeps in the browser across page loads, shared by every picker given the same key, in other tabs too. Needs showRecent." },
    storage: { control: false, description: 'Where persistKey keeps the list: "local" survives closing the browser, "session" lasts for this tab only.', table: { defaultValue: { summary: '"local"' } } },
    noneSwatch: {
      control: "boolean",
      description: 'Adds a swatch at the start of the list that means "no color": choosing it clears the value, and it is pressed while the value is empty.',
      table: { defaultValue: { summary: "false" } },
    },
    copyButton: {
      control: "boolean",
      description: "Adds a button to the panel that copies the color, written in format, to the clipboard and says so aloud.",
      table: { defaultValue: { summary: "false" } },
    },
    controllerRef: { control: false, description: "A ref that receives a controller (open, close, focus, isOpen) for driving the picker from code. The same object for the picker's whole life." },
    alpha: {
      control: "boolean",
      description: "Adds an opacity slider and keeps opacity in the value (#rrggbbaa, or / a in the other formats); a fully opaque color is written with none.",
      table: { defaultValue: { summary: "false" } },
    },
    swatches: {
      control: false,
      description: "Colors to choose from in a list under the sliders, as strings or { value, label }. An entry that is not a color is left out, with a development warning.",
    },
    eyeDropper: {
      control: "boolean",
      description: "Adds a button that picks a color from anywhere on the screen, where the browser has the EyeDropper API (Chromium); left out elsewhere.",
      table: { defaultValue: { summary: "false" } },
    },
    commitOn: {
      control: "select",
      options: ["change", "commit"],
      description: '"change" calls onValueChange on every change; "commit" only when the person is done (a drag released, a key step finished, text committed).',
      table: { defaultValue: { summary: '"change"' } },
    },
    clearable: {
      control: "boolean",
      description: "Shows a clear button while a color is chosen. Clearing makes the value empty.",
      table: { defaultValue: { summary: "false" } },
    },
    onClear: { control: false, description: "Called after the clear button has cleared the color." },
    inline: {
      control: "boolean",
      description: "Draws the panel in place, under the field's text entry, instead of floating from a button: no popover, no trigger.",
      table: { defaultValue: { summary: "false" } },
    },
    side: {
      control: "select",
      options: ["bottom", "top"],
      description: "Which side of the field the panel opens on, its first choice; it moves to the other side if there is no room.",
      table: { defaultValue: { summary: '"bottom"' } },
    },
    align: {
      control: "select",
      options: ["start", "center", "end"],
      description: 'How the panel lines up with the field along that side. Has no effect while presentation is "full-width".',
      table: { defaultValue: { summary: '"start"' } },
    },
    presentation: {
      control: "select",
      options: ["anchored", "full-width"],
      description: '"anchored" floats the panel from the field; "full-width" spans the visible screen (a phone). A breakpoint map is accepted.',
      table: { defaultValue: { summary: '"anchored"' } },
    },
    container: { control: false, description: "The element the floating panel is portaled into. Defaults to document.body." },
    open: { control: false, description: "The controlled open state of the floating panel. Omit (with defaultOpen) to let the field hold it. Ignored when inline." },
    defaultOpen: {
      control: "boolean",
      description: "The initial open state for uncontrolled usage — ignored once open is provided.",
      table: { defaultValue: { summary: "false" } },
    },
    onOpenChange: { control: false, description: "Called with the new open state whenever the panel opens or closes." },
    onFocus: { control: false, description: "Called when focus arrives on the field as a whole (its parts and the open panel are one field)." },
    onBlur: { control: false, description: "Called when focus leaves the field as a whole." },
    disabled: {
      control: "boolean",
      description: "Disables the whole field.",
      table: { defaultValue: { summary: "false" } },
    },
    readOnly: {
      control: "boolean",
      description: "Keeps the color visible and selectable but not editable, and the panel closed.",
      table: { defaultValue: { summary: "false" } },
    },
    required: {
      control: "boolean",
      description: "Refuses a submit while no color is chosen.",
      table: { defaultValue: { summary: "false" } },
    },
    autoFocus: { control: false, description: "Focuses the text entry on mount." },
    name: { control: "text", description: "The name of the form field the color is submitted under, as the string in format." },
    form: { control: false, description: "The id of the form the hidden input belongs to, when the field is not inside it." },
    dir: {
      control: "select",
      options: ["ltr", "rtl"],
      description: "Text direction. rtl mirrors the field and the sliders (the arrow keys follow); the saturation and brightness area never mirrors. Left out, the nearest DirectionProvider's; with none, the field takes the page's direction and the panel is left to right.",
      table: { defaultValue: { summary: '"ltr"' } },
    },
    labels: { control: false, description: "Text the component writes itself (accessible names, form messages, announcements); pass a partial object to translate any of it." },
    formatNumber: { control: false, description: "How a number the component says (a hue in degrees, a percentage) is written, for a language whose numerals differ." },
    "aria-label": { control: "text", description: "Names the group of controls when there is no visible label to point aria-labelledby at." },
    "aria-labelledby": { control: false, description: "The id of the element that names the group." },
    "aria-describedby": { control: false, description: "The id of the element that describes the field (helper or error text)." },
    id: { control: false, description: "The id of the text entry, for a label's htmlFor." },
    className: { control: false, description: "Extra classes for the outermost box." },
    style: { control: false, description: "Inline styles for the outermost box." },
    "data-testid": { control: false, description: "A plain, behavior-free hook for automated tests." },
  },
  args: {
    size: "md",
    hasError: false,
    defaultValue: "#5548a4",
    format: "hex",
    showFormatSwitch: false,
    showChannelInputs: false,
    showRecent: false,
    maxRecent: 5,
    noneSwatch: false,
    copyButton: false,
    alpha: false,
    eyeDropper: false,
    commitOn: "change",
    clearable: false,
    inline: false,
    side: "bottom",
    align: "start",
    presentation: "anchored",
    defaultOpen: false,
    disabled: false,
    readOnly: false,
    required: false,
    name: "",
    dir: "ltr",
    "aria-label": "Brand color",
    onValueChange: fn(),
    onValueCommit: fn(),
  },
};

export default meta;

type Story = StoryObj<typeof ColorPicker>;

// The fixed-render stories below show one thing each; every control that render ignores is switched off.
const noControls = {
  value: { control: false },
  defaultValue: { control: false },
  onValueChange: { control: false },
  onValueCommit: { control: false },
  format: { control: false },
  defaultFormat: { control: false },
  onFormatChange: { control: false },
  showFormatSwitch: { control: false },
  showChannelInputs: { control: false },
  showRecent: { control: false },
  maxRecent: { control: false },
  recentColors: { control: false },
  onRecentColorsChange: { control: false },
  persistKey: { control: false },
  storage: { control: false },
  noneSwatch: { control: false },
  copyButton: { control: false },
  controllerRef: { control: false },
  alpha: { control: false },
  eyeDropper: { control: false },
  commitOn: { control: false },
  clearable: { control: false },
  inline: { control: false },
  side: { control: false },
  align: { control: false },
  presentation: { control: false },
  defaultOpen: { control: false },
  size: { control: false },
  hasError: { control: false },
  disabled: { control: false },
  readOnly: { control: false },
  required: { control: false },
  dir: { control: false },
  name: { control: false },
  "aria-label": { control: false },
} as const;

const stack = { display: "flex", flexDirection: "column", gap: "var(--dbm-space-4)", alignItems: "flex-start" } as const;

/** Choose a color in the panel, type one into the field, or step the sliders with the keys; drive every prop from the Controls panel. */
export const Playground: Story = {
  // The format is a control, so the switch in the panel writes its choice back to it.
  render: function PlaygroundStory(args) {
    const [, updateArgs] = useArgs();
    // `defaultValue` and `defaultOpen` are read once, so a new one starts a new picker.
    return <ColorPicker key={`${args.defaultValue}|${args.defaultOpen}`} {...args} swatches={swatchList} onFormatChange={(format) => updateArgs({ format })} />;
  },
  parameters: {
    docs: {
      source: {
        type: "dynamic",
        transform: (_code: string, context: StoryContext) => colorPickerPlaygroundSnippet(context.args),
      },
    },
  },
};

export const Sizes: Story = {
  parameters: { docs: { source: { code: colorPickerSnippets.sizes } } },
  argTypes: { ...noControls },
  render: () => (
    <div style={stack}>
      {(["xs", "sm", "md", "lg", "xl"] as const).map((size) => (
        <ColorPicker key={size} size={size} aria-label={`Brand color, ${size}`} defaultValue="#5548a4" />
      ))}
    </div>
  ),
};

export const Formats: Story = {
  parameters: { docs: { source: { code: colorPickerSnippets.formats } } },
  argTypes: { ...noControls },
  render: () => (
    <div style={stack}>
      {(["hex", "rgb", "hsl", "oklch"] as const).map((format) => (
        <ColorPicker key={format} format={format} aria-label={`Brand color, ${format}`} defaultValue="#5548a4" />
      ))}
    </div>
  ),
};

export const FormatSwitch: Story = {
  name: "Format switch",
  parameters: { docs: { source: { code: colorPickerSnippets.formatSwitch } } },
  argTypes: { ...noControls },
  render: () => <ColorPicker aria-label="Brand color" showFormatSwitch defaultValue="#5548a4" />,
};

export const FormatHeldByTheApp: Story = {
  name: "Format held by the app",
  parameters: { docs: { source: { code: colorPickerSnippets.formatControlled } } },
  argTypes: { ...noControls },
  render: function FormatHeldByTheAppStory() {
    const [format, setFormat] = useState<ColorPickerFormat>("hex");
    const [color, setColor] = useState("#5548a4");
    return (
      <div style={stack}>
        <ColorPicker aria-label="Brand color" showFormatSwitch format={format} onFormatChange={setFormat} value={color} onValueChange={setColor} />
        <Text size="sm" color="secondary">
          The app holds the format ({format}) and the color ({color}); the switch asks it to change them.
        </Text>
      </div>
    );
  },
};

export const ChannelInputs: Story = {
  name: "Channel number fields",
  parameters: { docs: { source: { code: colorPickerSnippets.channelInputs } } },
  argTypes: { ...noControls },
  render: () => <ColorPicker aria-label="Brand color" showChannelInputs alpha defaultValue="#5548a4" />,
};

export const RecentColors: Story = {
  name: "Recent colors",
  parameters: { docs: { source: { code: colorPickerSnippets.recent } } },
  argTypes: { ...noControls },
  render: () => (
    <div style={stack}>
      <ColorPicker aria-label="Brand color" showRecent defaultValue="#5548a4" />
      <Text size="sm" color="secondary">
        Open the picker and choose a few colors: a swatch, a typed code or a drag released. The last five are kept in a Recent row, newest first. This one lives in the picker; persistKey keeps it in the browser, and recentColors lets your app keep it.
      </Text>
    </div>
  ),
};

export const RecentColorsKept: Story = {
  name: "Recent colors kept in the browser",
  parameters: { docs: { source: { code: colorPickerSnippets.recentPersisted } } },
  argTypes: { ...noControls },
  render: () => (
    <div style={stack}>
      <ColorPicker aria-label="Brand color, first" showRecent persistKey="storybook-recent-colors" defaultValue="#5548a4" />
      <ColorPicker aria-label="Brand color, second" showRecent persistKey="storybook-recent-colors" defaultValue="#2e8a7d" />
      <Text size="sm" color="secondary">
        Both pickers share one list under the same persistKey, and it is still there after a reload.
      </Text>
    </div>
  ),
};

export const RecentColorsControlled: Story = {
  name: "Recent colors held by the app",
  parameters: { docs: { source: { code: colorPickerSnippets.recentControlled } } },
  argTypes: { ...noControls },
  render: function RecentColorsControlledStory() {
    const [recent, setRecent] = useState<string[]>(["#d92d20", "#2e8a7d"]);
    return (
      <div style={stack}>
        <ColorPicker aria-label="Brand color" showRecent recentColors={recent} onRecentColorsChange={setRecent} defaultValue="#5548a4" />
        <Text size="sm" color="secondary">
          The app&apos;s list: {recent.join(", ") || "empty"}
        </Text>
      </div>
    );
  },
};

export const NoneSwatch: Story = {
  name: "A swatch for no color",
  parameters: { docs: { source: { code: colorPickerSnippets.noneSwatch } } },
  argTypes: { ...noControls },
  render: () => <ColorPicker aria-label="Accent color" noneSwatch swatches={swatchList} />,
};

export const CopyButton: Story = {
  name: "Copy button",
  parameters: { docs: { source: { code: colorPickerSnippets.copyButton } } },
  argTypes: { ...noControls },
  render: () => <ColorPicker aria-label="Brand color" copyButton format="rgb" defaultValue="#5548a4" />,
};

export const FromCode: Story = {
  name: "Opened from code",
  parameters: { docs: { source: { code: colorPickerSnippets.controller } } },
  argTypes: { ...noControls },
  render: function FromCodeStory() {
    const controller = useRef<ColorPickerController>(null);
    return (
      <div style={stack}>
        <ColorPicker aria-label="Brand color" controllerRef={controller} defaultValue="#5548a4" />
        <Button variant="secondary" size="sm" onClick={() => controller.current?.open()}>
          Open the picker
        </Button>
      </div>
    );
  },
};

export const ColorNames: Story = {
  name: "Color names",
  parameters: { docs: { source: { code: colorPickerSnippets.names } } },
  argTypes: { ...noControls },
  render: () => (
    <div style={stack}>
      <ColorPicker aria-label="Brand color" defaultValue="rebeccapurple" />
      <Text size="sm" color="secondary">
        A color name is one of the CSS color keywords, such as rebeccapurple, tomato or teal (transparent only with alpha). Type one into the field and press Enter: it is read, and written back in the picker&apos;s format (rebeccapurple becomes #663399).
      </Text>
    </div>
  ),
};

export const WithOpacity: Story = {
  name: "With opacity",
  parameters: { docs: { source: { code: colorPickerSnippets.alpha } } },
  argTypes: { ...noControls },
  render: () => <ColorPicker alpha aria-label="Overlay color" defaultValue="#5548a480" />,
};

export const Swatches: Story = {
  parameters: { docs: { source: { code: colorPickerSnippets.swatches } } },
  argTypes: { ...noControls },
  render: () => <ColorPicker aria-label="Brand color" defaultValue="#5548a4" swatches={swatchList} />,
};

export const EyeDropper: Story = {
  parameters: { docs: { source: { code: colorPickerSnippets.eyeDropper } } },
  argTypes: { ...noControls },
  render: () => <ColorPicker aria-label="Brand color" eyeDropper defaultValue="#5548a4" />,
};

export const Inline: Story = {
  parameters: { docs: { source: { code: colorPickerSnippets.inline } } },
  argTypes: { ...noControls },
  render: () => <ColorPicker inline alpha aria-label="Brand color" swatches={swatchList} defaultValue="#5548a4" />,
};

export const Placement: Story = {
  parameters: { docs: { source: { code: colorPickerSnippets.placement } } },
  argTypes: { ...noControls },
  render: () => (
    <div style={{ ...stack, paddingBlockStart: "26rem" }}>
      <ColorPicker aria-label="Brand color" side="top" align="end" defaultValue="#5548a4" />
    </div>
  ),
};

export const FullWidth: Story = {
  name: "Full width",
  parameters: { docs: { source: { code: colorPickerSnippets.fullWidth } } },
  argTypes: { ...noControls },
  render: () => (
    <div style={stack}>
      <ColorPicker aria-label="Brand color" presentation={{ base: "full-width", sm: "anchored" }} defaultValue="#5548a4" />
      <Text size="sm" color="secondary">
        Full width applies on a phone: below the sm breakpoint (40rem) the panel spans the visible screen, and from sm up it floats from the field as usual. Narrow the Storybook viewport below 640px (the toolbar&apos;s Viewport menu) and open the picker to see it.
      </Text>
    </div>
  ),
};

export const CommitTiming: Story = {
  name: "Change and commit",
  parameters: { docs: { source: { code: colorPickerSnippets.commitOn } } },
  argTypes: { ...noControls },
  render: function CommitTimingStory() {
    const [changes, setChanges] = useState(0);
    const [commits, setCommits] = useState(0);
    return (
      <div style={stack}>
        <ColorPicker aria-label="Brand color" defaultValue="#5548a4" onValueChange={() => setChanges((n) => n + 1)} onValueCommit={() => setCommits((n) => n + 1)} />
        <Text size="sm" color="secondary">
          {changes} changes reported while dragging, {commits} commits.
        </Text>
      </div>
    );
  },
};

export const InAForm: Story = {
  name: "Required, in a form",
  parameters: { docs: { source: { code: colorPickerSnippets.form } } },
  argTypes: { ...noControls },
  render: function InAFormStory() {
    const [submitted, setSubmitted] = useState<string | null>(null);
    return (
      <form
        style={stack}
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(String(new FormData(event.currentTarget).get("brand")));
        }}
      >
        <ColorPicker aria-label="Brand color" name="brand" required />
        <Button type="submit">Save</Button>
        <Text size="sm" color="secondary">
          {submitted === null ? "Submit it empty, or with text that is not a color: the browser stops it." : `Submitted ${submitted}`}
        </Text>
      </form>
    );
  },
};

export const States: Story = {
  name: "Error, disabled and read-only",
  parameters: { docs: { source: { code: colorPickerSnippets.states } } },
  argTypes: { ...noControls },
  render: () => (
    <div style={stack}>
      <ColorPicker hasError aria-label="Brand color, error" defaultValue="#5548a4" />
      <ColorPicker disabled aria-label="Brand color, disabled" defaultValue="#5548a4" />
      <ColorPicker readOnly aria-label="Brand color, read only" defaultValue="#5548a4" />
    </div>
  ),
};

export const Clearable: Story = {
  parameters: { docs: { source: { code: colorPickerSnippets.clearable } } },
  argTypes: { ...noControls },
  render: () => <ColorPicker clearable aria-label="Accent color" defaultValue="#5548a4" />,
};

export const Controlled: Story = {
  parameters: { docs: { source: { code: colorPickerSnippets.controlled } } },
  argTypes: { ...noControls },
  render: function ControlledStory() {
    const [color, setColor] = useState("#5548a4");
    return (
      <div style={stack}>
        <ColorPicker aria-label="Brand color" value={color} onValueChange={setColor} />
        <Button variant="secondary" size="sm" onClick={() => setColor("#2e8a7d")}>
          Set to teal
        </Button>
        <Text size="sm" color="secondary">
          Value: {color}
        </Text>
      </div>
    );
  },
};

export const InFormField: Story = {
  name: "In a FormField",
  parameters: { docs: { source: { code: colorPickerSnippets.formField } } },
  argTypes: { ...noControls },
  render: () => <FormField label="Brand color" helperText="Used for buttons and links.">{(field) => <ColorPicker {...field} defaultValue="#5548a4" />}</FormField>,
};

export const Translated: Story = {
  parameters: { docs: { source: { code: colorPickerSnippets.translated } } },
  argTypes: { ...noControls },
  render: () => (
    <div dir="rtl" lang="fa">
      <ColorPicker
        aria-label="رنگ برند"
        dir="rtl"
        defaultValue="#5548a4"
        alpha
        showFormatSwitch
        showChannelInputs
        showRecent
        noneSwatch
        copyButton
        eyeDropper
        clearable
        swatches={[
          { value: "#5548a4", label: "بنفش" },
          { value: "#2e8a7d", label: "سبزآبی" },
          { value: "#d92d20", label: "قرمز" },
        ]}
        labels={{
          value: "مقدار رنگ",
          openPicker: "انتخاب رنگ",
          pickerName: "یک رنگ انتخاب کنید",
          clear: "پاک کردن رنگ",
          saturation: "اشباع",
          brightness: "روشنایی",
          hue: "فام",
          alpha: "کدری",
          swatches: "نمونه‌ها",
          eyeDropper: "برداشتن رنگ از صفحه",
          none: "بدون رنگ",
          invalid: "یک رنگ وارد کنید، مانند ‎#5548a4",
          hueText: (degrees) => `${degrees} درجه`,
          percentText: (percent) => `${percent}٪`,
          chosen: (color) => `رنگ انتخاب شد: ${color}`,
          cleared: "رنگ پاک شد",
          channelName: (channel) =>
            ({ r: "قرمز", g: "سبز", b: "آبی", h: "فام", s: "اشباع", l: "روشنی", c: "خلوص", a: "کدری", hex: "کد Hex" })[channel],
          channelLetter: (channel) => (channel === "hex" ? "Hex" : channel.toUpperCase()),
          recent: "اخیر",
          copy: "کپی رنگ",
          copied: "رنگ کپی شد",
          copyFailed: "کپی رنگ ممکن نشد",
          formatSwitch: "قالب رنگ",
          formatName: (format) => (format === "hex" ? "Hex" : format.toUpperCase()),
        }}
        formatNumber={(n) => n.toLocaleString("fa-IR", { useGrouping: false })}
      />
    </div>
  ),
};

export const TypeAColor: Story = {
  name: "Type a color — interaction test",
  tags: ["!dev"],
  args: { defaultValue: "", "aria-label": "Brand color" },
  play: async ({ canvasElement, args }) => {
    const field = within(canvasElement).getByRole("textbox", { name: "Color value" });
    await userEvent.type(field, "ABC{Enter}");
    await waitFor(() => expect(field).toHaveValue("#aabbcc"));
    await expect(args.onValueChange).toHaveBeenCalledWith("#aabbcc");
  },
};
