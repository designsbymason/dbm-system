import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, before, describe, it } from "node:test";
import { embeddedIn, packageOf } from "../../../../scripts/third-party-modules.mjs";
import { collectNotices, writeNotices } from "./notices.mjs";

let root;
const install = (name, files, manifest = {}) => {
  const dir = join(root, name);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "package.json"), JSON.stringify({ name, version: "1.2.3", license: "MIT", ...manifest }));
  for (const [file, text] of Object.entries(files)) writeFileSync(join(dir, file), text);
  return { name, version: "1.2.3", dir };
};

before(() => {
  root = mkdtempSync(join(tmpdir(), "notices-"));
});
after(() => rmSync(root, { recursive: true, force: true }));

describe("which package a module is from", () => {
  it("takes the innermost package, scoped or not, and ignores a query", () => {
    assert.deepEqual(packageOf("/r/node_modules/.pnpm/a@1/node_modules/@x/y/dist/i.js?v=1"), { name: "@x/y", dir: "/r/node_modules/.pnpm/a@1/node_modules/@x/y" });
    assert.equal(packageOf("\0/r/node_modules/react/index.js").name, "react");
  });
  it("leaves out our own code, linked or not, and virtual modules", () => {
    assert.equal(packageOf("/r/packages/components/dist/index.js"), undefined);
    assert.equal(packageOf("/r/node_modules/@dbm-system/icons/dist/index.js"), undefined);
    assert.equal(packageOf("\0virtual:thing"), undefined);
  });
  it("reads the projects inside a prebuilt file from its comments, and nothing from other comments", () => {
    const code = "// ../node_modules/react/index.js\nvar a;\n  // ../../node_modules/.pnpm/x@1/node_modules/@s/p/i.js\n// see node_modules for more\n// src/own.ts\n";
    assert.deepEqual([...embeddedIn(code)].sort(), ["@s/p", "react"]);
  });
});

describe("the notices", () => {
  it("come from the package's own licence and notice files", () => {
    const dep = install("one", { LICENSE: "MIT one", "LICENSE-3RD-PARTY.txt": "inside one", "license.js": "code" });
    const { notices, missing } = collectNotices({ packages: [dep], embedded: [] }, {}, root);
    assert.deepEqual(missing, []);
    assert.equal(notices[0].text, "MIT one\n\ninside one");
  });
  it("name every project that has none", () => {
    const dep = install("bare", {});
    const { missing } = collectNotices({ packages: [dep], embedded: ["unknown"] }, {}, root);
    assert.deepEqual(missing, ["bare", "unknown"]);
  });
  it("say so when a project publishes no licence file, and accept that only for MIT", () => {
    const records = { a: { license: "MIT", author: "Ann", text: null }, b: { license: "Apache-2.0", text: null } };
    const { notices, missing } = collectNotices({ packages: [], embedded: ["a", "b"] }, records, root);
    assert.match(notices[0].text, /publishes no license file.*by Ann/s);
    assert.deepEqual(missing, ["b"]);
  });
  it("give Storybook's packages Storybook's notice", () => {
    const { notices } = collectNotices({ packages: [], embedded: ["@storybook/icons"] }, { storybook: { license: "MIT", text: "SB" } }, root);
    assert.equal(notices[0].text, "SB");
  });
  it("are written once for the projects that share one, with where to find each", () => {
    const text = writeNotices([
      { name: "b", version: "2.0.0", license: "MIT", text: "same  text" },
      { name: "a", version: "1.0.0", license: "MIT", text: "same text" },
      { name: "c", license: "ISC", text: "other" },
    ]);
    assert.equal(text.match(/same {1,2}text/g).length, 1);
    assert.match(text, /a 1\.0\.0 \(MIT\)\n {2}https:\/\/www\.npmjs\.com\/package\/a\/v\/1\.0\.0\nb 2\.0\.0/);
    assert.match(text, /c \(ISC\)\n {2}https:\/\/www\.npmjs\.com\/package\/c\n/);
  });
});
