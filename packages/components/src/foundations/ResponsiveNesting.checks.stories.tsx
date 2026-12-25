import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactElement, ReactNode } from "react";
import { expect } from "storybook/test";
import { Bleed } from "../atoms/Bleed";
import { Container } from "../atoms/Container";
import { Divider } from "../atoms/Divider";
import { GridItem } from "../atoms/GridItem";
import { ListItem } from "../atoms/ListItem";
import { Stack } from "../atoms/Stack";
import { DescriptionList } from "../molecules/DescriptionList";
import { Grid } from "../molecules/Grid";
import { List } from "../molecules/List";

// A responsive prop belongs to the component it is set on and never reaches the ones inside it (ADR-0275). Each case
// draws one component on its own and again inside another of its kind, and the two must compute the same styles.
// Checked in a real browser, since jsdom resolves no media query. `Avatar` shares the mechanism but takes no children,
// so it can't be nested; `responsiveVariables.test.ts` covers its stylesheet. Hidden from the sidebar and the Docs
// page, and still run as tests (07 §4.2, guidelines/adr/0013).
const meta: Meta = {
  title: "Foundations/Checks/Responsive nesting",
  tags: ["!dev"],
  parameters: { layout: "padded" },
};

export default meta;

type Story = StoryObj;

interface NestingCase {
  name: string;
  /** The computed styles that must not change when the component is nested. */
  styles: (keyof CSSStyleDeclaration)[];
  /** The component under test, given the id the check finds it by. */
  inner: (id: string) => ReactElement;
  /** Another of the same component, around it. */
  outer: (children: ReactNode) => ReactElement;
  /** What both need around them (a `GridItem` needs a `Grid`). */
  frame?: (children: ReactNode) => ReactElement;
}

const letters = (
  <>
    <span>a</span>
    <span>b</span>
  </>
);
const fourColumns = (children: ReactNode) => <Grid columns={4}>{children}</Grid>;
const description = (id: string | undefined, columns: number | { base: number; md: number }, details: ReactNode) => (
  <DescriptionList data-testid={id} columns={columns}>
    <DescriptionList.Item>
      <DescriptionList.Term>Term</DescriptionList.Term>
      <DescriptionList.Details>{details}</DescriptionList.Details>
    </DescriptionList.Item>
  </DescriptionList>
);

const stackStyles: NestingCase["styles"] = ["flexDirection", "rowGap", "alignItems", "justifyContent", "flexWrap"];
const gridAlignment: NestingCase["styles"] = ["alignItems", "justifyItems", "justifyContent", "alignContent"];
const gridItemStyles: NestingCase["styles"] = ["gridColumnStart", "gridColumnEnd", "gridRowStart", "gridRowEnd", "order"];

const cases: NestingCase[] = [
  {
    name: "Stack with its own values",
    styles: stackStyles,
    inner: (id) => (
      <Stack data-testid={id} direction="column" gap={2}>
        {letters}
      </Stack>
    ),
    outer: (children) => (
      <Stack
        direction={{ base: "column", md: "row" }}
        gap={{ base: 2, md: 12 }}
        align={{ base: "start", md: "end" }}
        justify={{ base: "start", md: "end" }}
        wrap={{ base: false, md: true }}
      >
        {children}
      </Stack>
    ),
  },
  {
    name: "Stack with its own responsive values",
    styles: stackStyles,
    inner: (id) => (
      <Stack data-testid={id} direction={{ base: "column", sm: "row" }} gap={{ base: 1, sm: 3 }}>
        {letters}
      </Stack>
    ),
    outer: (children) => (
      <Stack direction={{ base: "row", md: "column" }} gap={{ base: 2, md: 12 }}>
        {children}
      </Stack>
    ),
  },
  {
    name: "Stack with a map that has no base, in a plain one",
    styles: stackStyles,
    inner: (id) => (
      <Stack data-testid={id} direction={{ "3xl": "row" }} gap={{ "3xl": 3 }}>
        {letters}
      </Stack>
    ),
    outer: (children) => (
      <Stack direction="row" gap={12}>
        {children}
      </Stack>
    ),
  },
  {
    name: "Grid with its own values",
    styles: ["rowGap", "gridTemplateColumns"],
    // A fixed width, so the computed tracks can be compared.
    inner: (id) => (
      <Grid data-testid={id} columns={2} gap={1} style={{ inlineSize: "200px" }}>
        {letters}
      </Grid>
    ),
    outer: (children) => (
      <Grid columns={{ base: 1, md: 3 }} gap={{ base: 1, md: 10 }}>
        {children}
      </Grid>
    ),
  },
  {
    name: "Grid with its alignment unset, in a plain one",
    styles: gridAlignment,
    inner: (id) => (
      <Grid data-testid={id} columns={2}>
        {letters}
      </Grid>
    ),
    outer: (children) => (
      <Grid columns={1} alignItems="end" justifyItems="end" justifyContent="center" alignContent="center">
        {children}
      </Grid>
    ),
  },
  {
    name: "GridItem with its own values",
    styles: gridItemStyles,
    frame: fourColumns,
    inner: (id) => (
      <GridItem data-testid={id} colSpan={1}>
        a
      </GridItem>
    ),
    outer: (children) => <GridItem colSpan={{ base: 1, md: 2 }}>{fourColumns(children)}</GridItem>,
  },
  {
    name: "GridItem with everything unset, in a plain one",
    styles: gridItemStyles,
    frame: fourColumns,
    inner: (id) => <GridItem data-testid={id}>a</GridItem>,
    outer: (children) => (
      <GridItem colStart={2} colSpan={3} rowStart={1} rowSpan={2} order={5}>
        {fourColumns(children)}
      </GridItem>
    ),
  },
  {
    name: "List",
    styles: ["rowGap"],
    inner: (id) => (
      <List data-testid={id} spacing={1}>
        <ListItem>a</ListItem>
      </List>
    ),
    outer: (children) => (
      <List spacing={{ base: 1, md: 8 }}>
        <ListItem>{children}</ListItem>
      </List>
    ),
  },
  {
    name: "Container",
    styles: ["paddingInlineStart", "paddingInlineEnd"],
    inner: (id) => (
      <Container data-testid={id} paddingInline={2}>
        a
      </Container>
    ),
    outer: (children) => <Container paddingInline={{ base: 2, md: 16 }}>{children}</Container>,
  },
  {
    name: "Bleed",
    styles: ["marginInlineStart", "marginInlineEnd"],
    inner: (id) => (
      <Bleed data-testid={id} inset={2}>
        a
      </Bleed>
    ),
    outer: (children) => <Bleed inset={{ base: 2, md: 12 }}>{children}</Bleed>,
  },
  {
    name: "DescriptionList",
    // The number of columns is compared, below. Two of them: a single one is drawn as aligned details, on a grid of its own.
    styles: [],
    inner: (id) => description(id, 2, "a"),
    outer: (children) => description(undefined, { base: 1, md: 3 }, children),
  },
  {
    name: "Divider, in another's label",
    styles: ["flexDirection"],
    inner: (id) => <Divider data-testid={id} orientation="horizontal" />,
    outer: (children) => <Divider orientation={{ base: "horizontal", md: "vertical" }} label={children} />,
  },
];

export const NestedComponentsKeepTheirOwnValues: Story = {
  name: "A component inside another of its kind computes the styles it has on its own",
  render: () => (
    <>
      {cases.map(({ name, inner, outer, frame = (children) => <div>{children}</div> }, index) => (
        <section key={name}>
          {frame(inner(`alone-${index}`))}
          {frame(outer(inner(`nested-${index}`)))}
        </section>
      ))}
    </>
  ),
  play: async ({ canvasElement }) => {
    // Every outer value changes at `md`; a narrower browser would check less than it says.
    expect(window.matchMedia("(min-width: 768px)").matches).toBe(true);
    const find = (id: string) => getComputedStyle(canvasElement.querySelector(`[data-testid="${id}"]`) as HTMLElement);
    const computed = (id: string, { styles }: NestingCase) => ({
      ...Object.fromEntries(styles.map((property) => [property, find(id)[property]])),
      tracks: find(id).gridTemplateColumns.split(" ").length,
    });
    const alone = Object.fromEntries(cases.map((entry, index) => [entry.name, computed(`alone-${index}`, entry)]));
    const nested = Object.fromEntries(cases.map((entry, index) => [entry.name, computed(`nested-${index}`, entry)]));
    expect(nested).toEqual(alone);
  },
};
