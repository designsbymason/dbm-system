/** Finds each project's notice and writes the licence file's text (ADR-0295). Used by `generate-licenses.mjs`; tested in `notices.test.mjs`. */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const LICENCE_FILE = /^(licen[sc]e|copying|notice)([-.].*)?$/i;

const MIT_TERMS = `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`;

/** The notice of a project whose text is in `embedded.json`. */
function fromRecord(name, version, record) {
  if (record.text) return { name, version, license: record.license, text: record.text };
  if (record.license !== "MIT") return undefined;
  const by = record.author ? `, by ${record.author}` : "";
  return { name, version, license: "MIT", text: `(The project publishes no license file. It declares the MIT License${by}, whose terms are:)\n\n${MIT_TERMS}` };
}

/** The notice in an installed package's own folder: every licence and notice file it has. */
export function fromFolder(name, dir) {
  if (!existsSync(join(dir, "package.json"))) return undefined;
  const { version, license } = JSON.parse(readFileSync(join(dir, "package.json"), "utf8"));
  const text = readdirSync(dir)
    .filter((file) => LICENCE_FILE.test(file) && !/\.[cm]?[jt]s$/.test(file))
    .sort()
    .map((file) => readFileSync(join(dir, file), "utf8").trim())
    .join("\n\n");
  return text ? { name, version, license, text } : undefined;
}

/**
 * A notice for each package, and the names that have none. An installed package's own file comes first; Storybook's own packages share
 * Storybook's; the rest come from `embedded.json`. A project found only inside Storybook's files has no version, since the files do not
 * say it.
 */
export function collectNotices({ packages, embedded }, records, installedDir) {
  const notices = new Map();
  const missing = [];
  const put = (notice) => notices.set(`${notice.name}@${notice.version ?? ""}`, notice);
  for (const { name, version, dir } of packages) {
    const record = records[name] ?? (/^(@storybook\/|storybook$)/.test(name) ? records.storybook : undefined);
    const notice = fromFolder(name, dir) ?? (record && fromRecord(name, version, record));
    if (notice) put(notice);
    else missing.push(name);
  }
  const listed = new Set(packages.map(({ name }) => name));
  for (const name of embedded) {
    if (listed.has(name)) continue;
    const record = records[name] ?? (name.startsWith("@storybook/") ? records.storybook : undefined);
    const installed = record ? undefined : fromFolder(name, join(installedDir, name));
    const notice = record ? fromRecord(name, undefined, record) : installed && { ...installed, version: undefined };
    if (notice) put(notice);
    else missing.push(name);
  }
  return { notices: [...notices.values()], missing: [...new Set(missing)].sort() };
}

const source = ({ name, version }) => (/ \(font\)$/.test(name) ? "https://fonts.google.com" : `https://www.npmjs.com/package/${name}${version ? `/v/${version}` : ""}`);

/** The file's text: the projects that share one notice are listed above it, so the same words are not repeated. */
export function writeNotices(notices) {
  const groups = new Map();
  for (const notice of [...notices].sort((a, b) => a.name.localeCompare(b.name))) {
    const key = notice.text.replace(/\s+/g, " ");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(notice);
  }
  const sections = [...groups.values()].map((group) => {
    const names = group.map((notice) => `${notice.name}${notice.version ? ` ${notice.version}` : ""} (${notice.license ?? "see below"})\n  ${source(notice)}`);
    return `${names.join("\n")}\n\n${group[0].text}`;
  });
  return `${[
    "THIRD-PARTY LICENSES\n\nThis website, with its documentation in Storybook, contains code and fonts from the projects below. Each belongs to its authors and is used under its own license, given here. The address under a name is where its source can be found. DBM System's own code is MIT licensed: https://github.com/designsbymason/dbm-system/blob/main/LICENSE",
    ...sections,
  ].join(`\n\n${"-".repeat(80)}\n\n`)}\n`;
}
