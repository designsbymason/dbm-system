import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactElement } from "react";
import { expect } from "storybook/test";
import { DirectionProvider } from "../atoms/DirectionProvider";
import { Switch } from "../atoms/Switch";
import { Breadcrumb } from "../molecules/Breadcrumb";
import { Pagination } from "../molecules/Pagination";
import { RatingInput } from "../molecules/RatingInput";
import { Slider } from "../molecules/Slider";
import { Tree } from "../organisms/Tree";

// A part with no logical form in CSS (a thumb's travel, an arrow, a gradient) mirrors by the nearest `dir` attribute and
// by nothing else (ADR-0284): not by the page's language, and not by a `dir` further out. Each part is drawn in a
// left-to-right area and a right-to-left one, then in each of those inside the other, and in every place it must look
// the way its own area reads. Hidden from the sidebar and the Docs page, and still run as tests (07 §4.2).
const meta: Meta = {
  title: "Foundations/Checks/Direction",
  tags: ["!dev"],
  parameters: { layout: "padded" },
};

export default meta;

type Dir = "ltr" | "rtl";

const parts: { name: string; draw: (area: string) => ReactElement; read: (area: Element) => string }[] = [
  {
    name: "Switch",
    draw: () => <Switch defaultChecked>Email alerts</Switch>,
    read: (area) => {
      const track = area.querySelector('[role="switch"]')!;
      const thumb = [...track.querySelectorAll("*")].find((element) => getComputedStyle(element).position === "absolute")!;
      const outer = track.getBoundingClientRect();
      const inner = thumb.getBoundingClientRect();
      if (inner.left < outer.left || inner.right > outer.right) return "outside its track";
      return inner.left + inner.right < outer.left + outer.right ? "rtl" : "ltr";
    },
  },
  {
    name: "Slider",
    draw: () => <Slider aria-label="Volume" defaultValue={25} />,
    read: (area) => {
      const thumb = area.querySelector('[role="slider"]')!;
      return new DOMMatrix(getComputedStyle(thumb, "::before").transform).m41 < 0 ? "ltr" : "rtl";
    },
  },
  {
    name: "Pagination",
    draw: (area) => <Pagination aria-label={`Pages, ${area}`} pageCount={9} defaultValue={3} />,
    read: (area) => arrow(area.querySelector('[aria-label="Previous page"] svg')!),
  },
  {
    name: "Breadcrumb",
    draw: (area) => (
      <Breadcrumb aria-label={`Trail, ${area}`}>
        <Breadcrumb.Item>
          <Breadcrumb.Link href="#a">Home</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item>
          <Breadcrumb.Page>Reports</Breadcrumb.Page>
        </Breadcrumb.Item>
      </Breadcrumb>
    ),
    read: (area) => arrow([...area.querySelectorAll("nav svg")].find((icon) => icon.getClientRects().length > 0)!),
  },
  {
    name: "RatingInput",
    draw: () => <RatingInput aria-label="Rating" defaultValue={2.5} precision={0.5} />,
    read: (area) => {
      // The half-filled icon is cut from its end: the right in left-to-right text, the left in right-to-left.
      const cuts = [...area.querySelectorAll("*")].map((element) => getComputedStyle(element).clipPath);
      const half = cuts.find((cut) => /inset\(.*50%/.test(cut)) ?? "";
      return /^inset\(0(px)? 50%/.test(half) ? "ltr" : /50%\)$/.test(half) ? "rtl" : `cut ${half}`;
    },
  },
  {
    name: "Tree",
    draw: () => <Tree aria-label="Files" defaultExpandedIds={["src"]} nodes={[{ id: "src", label: "src", children: [{ id: "app", label: "app.ts" }] }]} />,
    read: (area) => {
      const open = [...area.querySelectorAll("svg, span")].map((element) => new DOMMatrix(getComputedStyle(element).transform).b).find((sine) => Math.abs(sine) > 0.5);
      return open === undefined ? "not turned" : open > 0 ? "ltr" : "rtl";
    },
  },
];

/** Which way an arrow is drawn: as it is, or turned round. */
const arrow = (icon: Element): Dir => {
  for (let element: Element | null = icon; element && !element.hasAttribute("dir"); element = element.parentElement) {
    if (new DOMMatrix(getComputedStyle(element).transform).a < 0) return "rtl";
  }
  return "ltr";
};

function Area({ dir, id, children }: { dir: Dir; id: string; children?: ReactElement }) {
  return (
    <DirectionProvider dir={dir}>
      <div dir={dir} data-area={id} data-expected={dir} style={{ display: "grid", gap: "var(--dbm-space-4)", padding: "var(--dbm-space-4)" }}>
        {parts.map(({ name, draw }) => (
          <div key={name} data-part={name}>
            {draw(id)}
          </div>
        ))}
        {children}
      </div>
    </DirectionProvider>
  );
}

export const FollowsTheNearestDir: StoryObj = {
  render: () => (
    <div lang="en" style={{ display: "grid", gap: "var(--dbm-space-6)", gridTemplateColumns: "1fr 1fr" }}>
      <Area dir="rtl" id="rtl">
        <Area dir="ltr" id="ltr in rtl">
          <Area dir="rtl" id="rtl in ltr in rtl" />
        </Area>
      </Area>
      <Area dir="ltr" id="ltr">
        <Area dir="rtl" id="rtl in ltr" />
      </Area>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const seen: string[] = [];
    const expected: string[] = [];
    for (const area of canvasElement.querySelectorAll<HTMLElement>("[data-area]")) {
      for (const { name, read } of parts) {
        const part = area.querySelector(`:scope > [data-part="${name}"]`)!;
        seen.push(`${area.dataset.area}: ${name} ${read(part)}`);
        expected.push(`${area.dataset.area}: ${name} ${area.dataset.expected}`);
      }
    }
    await expect(seen).toEqual(expected);
  },
};

// `dir="auto"` reads the trail's own text: right-to-left marks (U+200F) stand in for a right-to-left language.
export const AutoFollowsTheTrailsText: StoryObj = {
  render: () => (
    <div style={{ display: "grid", gap: "var(--dbm-space-4)" }}>
      {(["ltr", "rtl"] as const).map((dir) => (
        <Breadcrumb key={dir} dir="auto" aria-label={dir}>
          <Breadcrumb.Item>
            <Breadcrumb.Link href="#a">{dir === "rtl" ? "\u200FHome" : "Home"}</Breadcrumb.Link>
          </Breadcrumb.Item>
          <Breadcrumb.Item>
            <Breadcrumb.Page>Reports</Breadcrumb.Page>
          </Breadcrumb.Item>
        </Breadcrumb>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const seen = [...canvasElement.querySelectorAll("nav")].map((nav) => {
      const icon = [...nav.querySelectorAll("svg")].find((svg) => svg.getClientRects().length > 0)!;
      return `${nav.getAttribute("aria-label")}: ${new DOMMatrix(getComputedStyle(icon).transform).a}`;
    });
    await expect(seen).toEqual(["ltr: 1", "rtl: -1"]);
  },
};
