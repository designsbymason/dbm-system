/**
 * The components whose parts are recognised or read by their parent, used by `check-fresh-app` in a Next.js server file and again in a client
 * file: both pages must hold the same HTML. A server file passes a part as a reference and not as the component, so a parent that compares
 * `child.type` with a part finds nothing there and draws something else, with no error (ADR-0292).
 */
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";

/** Each component, with its parts by their own names, the way a server file has to write them. */
export const PART_CASES = {
  Alert: `<Alert tone="danger" dismissible><AlertTitle>Payment failed</AlertTitle><AlertDescription>Declined.</AlertDescription><AlertActions><AlertAction>Update</AlertAction></AlertActions></Alert>`,
  Splitter: `<div style={{height:300}}><Splitter defaultLayout={[30,70]}><SplitterPane minSize="8rem">Side</SplitterPane><SplitterPane>Content</SplitterPane></Splitter></div>`,
  PageHeader: `<PageHeader><PageHeaderTitle>Projects</PageHeaderTitle><PageHeaderDescription>All.</PageHeaderDescription><PageHeaderActions><button>New</button></PageHeaderActions></PageHeader>`,
  Stat: `<Stat><StatIcon icon={PlusIcon}/><StatLabel>Users</StatLabel><StatValue>12<StatTrend value={4.2}/></StatValue></Stat>`,
  TableToolbar: `<TableToolbar aria-label="T"><TableToolbarRow><TableToolbarFilters><TableToolbarFilter label="Status" count={1}>x</TableToolbarFilter><TableToolbarFilter label="Type" count={0}>y</TableToolbarFilter></TableToolbarFilters><TableToolbarSummary count={2} total={4}/></TableToolbarRow></TableToolbar>`,
  AppShell: `<AppShell pageTitle="R"><AppShellSkipLink/><AppShellHeader><b>Head</b></AppShellHeader><AppShellSidebar><i>Side</i></AppShellSidebar><AppShellMain><h1>R</h1></AppShellMain></AppShell>`,
  NavigationMenu: `<NavigationMenu aria-label="P" currentPath="/analytics"><NavigationMenuList><NavigationMenuItem><NavigationMenuTrigger>Products</NavigationMenuTrigger><NavigationMenuContent><NavigationMenuGroup label="Platform"><NavigationMenuLink href="/analytics">Analytics</NavigationMenuLink></NavigationMenuGroup></NavigationMenuContent></NavigationMenuItem><NavigationMenuItem><NavigationMenuLink href="/pricing">Pricing</NavigationMenuLink></NavigationMenuItem></NavigationMenuList></NavigationMenu>`,
  Navbar: `<Navbar aria-label="Site"><NavbarBrand href="/">dbM</NavbarBrand><NavbarLinks><NavbarLink href="/p" current>Products</NavbarLink><NavbarLink href="/x">Pricing</NavbarLink></NavbarLinks><NavbarActions><button>Sign in</button></NavbarActions></Navbar>`,
  Sidebar: `<Sidebar currentPath="/reports/sales"><SidebarContent><SidebarNav><SidebarItem href="/">Home</SidebarItem><SidebarGroup label="Reports"><SidebarItem href="/reports/sales">Sales</SidebarItem></SidebarGroup></SidebarNav></SidebarContent></Sidebar>`,
  Stepper: `<Stepper value="b"><StepperStep value="a" title="Account"/><StepperStep value="b" title="Shipping"/><StepperStep value="c" title="Payment"/></Stepper>`,
  Timeline: `<Timeline aria-label="O" maxVisible={5}><TimelineGroup>Today</TimelineGroup><TimelineItem title="Delivered" time="11:02"/><TimelineItem title="Out" pending/><TimelineEnd>Closed</TimelineEnd></Timeline>`,
  Carousel: `<Carousel aria-label="F"><CarouselSlide>First</CarouselSlide><CarouselSlide>Second</CarouselSlide><CarouselPrevious/><CarouselNext/><CarouselIndicators/></Carousel>`,
  EditorTabs: `<EditorTabs tabs={[{id:"a",label:"a.ts"},{id:"b",label:"b.ts"}]} defaultValue="a"><EditorTabsPanel value="a">A</EditorTabsPanel><EditorTabsPanel value="b">B</EditorTabsPanel></EditorTabs>`,
  Breadcrumb: `<Breadcrumb><BreadcrumbItem><BreadcrumbLink href="/">Home</BreadcrumbLink></BreadcrumbItem><BreadcrumbItem><BreadcrumbPage>Keys</BreadcrumbPage></BreadcrumbItem></Breadcrumb>`,
  Card: `<Card><CardHeader>H</CardHeader><CardBody>B</CardBody></Card>`,
  Tabs: `<Tabs defaultValue="a"><TabsList aria-label="t"><TabsTrigger value="a">A</TabsTrigger><TabsTrigger value="b">B</TabsTrigger></TabsList><TabsContent value="a">AA</TabsContent><TabsContent value="b">BB</TabsContent></Tabs>`,
  Accordion: `<Accordion type="single" defaultValue="a"><AccordionItem value="a"><AccordionTrigger>A</AccordionTrigger><AccordionContent>AA</AccordionContent></AccordionItem></Accordion>`,
};

const namesIn = (markup) => [...new Set([...markup.matchAll(/<([A-Z]\w*)/g)].map(([, name]) => name))];

/** Writes `/parts/server` and `/parts/client` into a Next.js app: the same markup, with and without "use client". */
export function writePartPages(nextApp) {
  const names = [...new Set(Object.values(PART_CASES).flatMap(namesIn))].sort();
  const sections = Object.entries(PART_CASES).map(([name, markup]) => `      <section data-case="${name}">${markup}</section>`);
  const code = (open, name) => `${open}import { ${names.join(", ")} } from "@dbm-system/components";
import { PlusIcon } from "@dbm-system/icons";

export default function ${name}() {
  return (
    <>
${sections.join("\n")}
    </>
  );
}
`;
  for (const side of ["server", "client"]) mkdirSync(join(nextApp, "app", "parts", side), { recursive: true });
  writeFileSync(join(nextApp, "app", "parts", "server", "page.jsx"), code("", "Page"));
  writeFileSync(join(nextApp, "app", "parts", "client", "parts.jsx"), code(`"use client";\n`, "Parts"));
  writeFileSync(join(nextApp, "app", "parts", "client", "page.jsx"), `import Parts from "./parts";\n\nexport default function Page() {\n  return <Parts />;\n}\n`);
}

/** Starts a built Next.js app on a free port and waits until it answers. */
export async function startNext({ nextBin, nextApp, env }) {
  const port = await new Promise((resolve) => {
    const probe = createServer().listen(0, () => {
      const { port: free } = probe.address();
      probe.close(() => resolve(free));
    });
  });
  const server = spawn("node", [nextBin, "start", "-p", String(port)], { cwd: nextApp, env, stdio: "pipe" });
  const output = [];
  server.stdout.on("data", (chunk) => output.push(String(chunk)));
  server.stderr.on("data", (chunk) => output.push(String(chunk)));
  const url = `http://127.0.0.1:${port}`;
  for (let attempt = 0; attempt < 120; attempt += 1) {
    if (await fetch(`${url}/`).then((response) => response.ok, () => false)) break;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return { url, output, stop: () => server.kill("SIGKILL") };
}

/** Generated ids differ between two pages, and are not what a person gets. */
const comparable = (html) => html.replace(/_[Rr]_[a-z0-9]*_[a-z0-9]*|radix-[^" ]*/g, "ID");

/** Reads both pages once they have hydrated and gives what is wrong: a component whose HTML differs, and any error the browser reported. */
export async function comparePartPages(browser, url) {
  const problems = [];
  const read = async (side) => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
    const report = (message) => problems.push(`the ${side} page reported: ${message.slice(0, 300)}`);
    page.on("pageerror", (error) => report(error.message));
    page.on("console", (message) => message.type() === "error" && report(message.text()));
    await page.goto(`${url}/parts/${side}`);
    await page.waitForLoadState("networkidle");
    // React's own comments say how the HTML was sent, so they are left out, on a copy: React still needs them in the page.
    const snapshot = () =>
      page.evaluate(() =>
        Object.fromEntries(
          [...document.querySelectorAll("[data-case]")].map((section) => {
            const copy = section.cloneNode(true);
            const comments = document.createTreeWalker(copy, NodeFilter.SHOW_COMMENT);
            const found = [];
            while (comments.nextNode()) found.push(comments.currentNode);
            for (const comment of found) comment.remove();
            return [section.dataset.case, copy.innerHTML];
          }),
        ),
      );
    // Some components measure themselves after hydrating, so the HTML is read once it has stopped changing.
    let last = JSON.stringify(await snapshot());
    for (let still = 0, attempt = 0; still < 3 && attempt < 40; attempt += 1) {
      await page.waitForTimeout(150);
      const now = JSON.stringify(await snapshot());
      still = now === last ? still + 1 : 0;
      last = now;
    }
    await page.close();
    return JSON.parse(last);
  };
  const [server, client] = await Promise.all([read("server"), read("client")]);
  for (const name of Object.keys(PART_CASES)) {
    if (!client[name]) problems.push(`${name} drew nothing in a client file, so there was nothing to compare`);
    else if (comparable(server[name] ?? "") !== comparable(client[name])) problems.push(`${name} is drawn differently in a server file (${(server[name] ?? "").length} characters) and in a client file (${client[name].length})`);
  }
  return problems;
}
