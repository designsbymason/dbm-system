import { useOf } from "@storybook/addon-docs/blocks";
import type { Of } from "@storybook/addon-docs/blocks";
import { Fragment } from "react";
import type { ReactNode } from "react";
import { ScrollFrame } from "./ScrollFrame";
import { sortEntriesByOrder } from "./sortEntriesByOrder";

interface ArgTypeLike {
  description?: string;
  options?: unknown[];
  /**
   * `labels` (Storybook's own select-control convention, keyed by
   * `String(option)`) overrides an option's own *displayed* pill text here
   * too, mirroring `PlaygroundControls`' identical need — without it, an
   * option whose own stringified value is falsy/empty (`Accordion`'s own
   * `defaultValue: ""`, meaning "nothing open by default") rendered as a
   * genuinely blank, invisible `<code>` pill in this table (the same bug
   * class `PlaygroundControls` had, found and fixed the same day — see
   * `07-storybook-and-documentation-standards.md` §4.1).
   */
  control?: { labels?: Record<string, string> };
  table?: {
    disable?: boolean;
    defaultValue?: { summary?: string };
  };
  type?: { name?: string; required?: boolean };
}

/**
 * The longest prop name the Name column (a fixed 10.75rem, shared by every Properties table) holds on one
 * line: `indeterminateIcon`, 17 characters in the table's monospace size.
 */
const NAME_COLUMN_CHARACTERS = 17;

/**
 * A prop name for the Name column. One that fits is plain text and never wraps, exactly as before. One
 * that is longer (`minStepsBetweenThumbs`, 21 characters, the longest in the library) gets a line-break
 * opportunity before each capital (`minSteps<wbr>Between<wbr>Thumbs`) and the class that lets it wrap
 * there, so it takes two lines instead of stretching its table's Name column past every other
 * component's. Wrapping every name instead lets the table's auto layout shrink the whole column and wrap
 * names that fit, so the break is offered to the long one alone.
 */
export function propName(name: string): { content: ReactNode; className: string } {
  if (name.length <= NAME_COLUMN_CHARACTERS) return { content: name, className: "" };
  return {
    className: "dbm-proptable-name-wraps",
    content: name.split(/(?=[A-Z])/).map((part, index) => (
      <Fragment key={index}>
        {index > 0 && <wbr />}
        {part}
      </Fragment>
    )),
  };
}

/** Splits `` `code` `` spans out of a plain-text JSDoc description into `<code>`. */
export function renderInline(text: string): ReactNode {
  return text.split(/(`[^`]+`)/g).map((part, i) =>
    part.startsWith("`") && part.endsWith("`") ? (
      <code key={i}>{part.slice(1, -1)}</code>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

function ValueOptions({ argType }: { argType: ArgTypeLike }) {
  if (Array.isArray(argType.options) && argType.options.length > 0) {
    return (
      <span className="dbm-proptable-options">
        {argType.options.map((option) => {
          const label = argType.control?.labels?.[String(option)] ?? String(option);
          return <code key={String(option)}>{label}</code>;
        })}
      </span>
    );
  }
  if (argType.type?.name === "boolean") {
    return (
      <span className="dbm-proptable-options">
        <code>true</code>
        <code>false</code>
      </span>
    );
  }
  return <span className="dbm-proptable-empty">—</span>;
}

/**
 * Docs-page-only Properties table — replaces the `<ArgTypes>` doc block with
 * one that includes a "Value options" column (the literal set of values a
 * prop accepts — enum members, `true`/`false` for booleans — which
 * `<ArgTypes>` has no way to show; see
 * guidelines/07-storybook-and-documentation-standards.md §4). Resolves the
 * same underlying argTypes data `<ArgTypes>` does, via the officially
 * exported `useOf` hook, so it stays in sync with each story file's
 * `argTypes`/JSDoc automatically. Not part of the published package.
 *
 * `order` lets a component's docs page force a sensible reading order
 * (content prop first, then core visual props, then behavioral/state props,
 * then advanced/escape-hatch props last) instead of whatever order the
 * underlying docgen happens to produce — pass every prop name explicitly;
 * anything omitted falls through in its natural remaining order at the end.
 */
export function PropertiesTable({ of, order }: { of: Of; order?: string[] }) {
  const resolved = useOf(of, ["meta"]);
  const argTypes =
    resolved.type === "meta" ? resolved.preparedMeta.argTypes : {};
  const filtered = Object.entries(argTypes ?? {}).filter(
    ([, argType]) => !(argType as ArgTypeLike)?.table?.disable,
  );
  const rows = sortEntriesByOrder(filtered, order);

  return (
    // Four columns do not fit a narrow screen, so the table scrolls in its own box.
    <ScrollFrame label="Properties table">
      <table className="dbm-proptable">
        <thead>
          <tr>
            <th>Name</th>
            <th>Value options</th>
            <th>Description</th>
            <th>Default</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, argType]) => {
            const at = argType as ArgTypeLike;
            const defaultSummary = at.table?.defaultValue?.summary;
            const shownName = propName(name);
            return (
              <tr key={name}>
                <td>
                  <code className={shownName.className || undefined}>{shownName.content}</code>
                  {at.type?.required && (
                    <span className="dbm-proptable-required" title="Required">
                      *
                    </span>
                  )}
                </td>
                <td>
                  <ValueOptions argType={at} />
                </td>
                <td>
                  {at.description ? (
                    renderInline(at.description)
                  ) : (
                    <span className="dbm-proptable-empty">—</span>
                  )}
                </td>
                <td>
                  {defaultSummary ? (
                    <code>{defaultSummary}</code>
                  ) : (
                    <span className="dbm-proptable-empty">—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </ScrollFrame>
  );
}
