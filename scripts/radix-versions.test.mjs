import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { radixRanges, radixVersions, radixVersionsIn } from "./radix-versions.mjs";

const lock = (keys) => `lockfileVersion: '9.0'\n\npackages:\n\n${keys.map((key) => `  '${key}':\n    resolution: {}\n`).join("\n")}\nsnapshots:\n\n  '@radix-ui/react-slot@9.9.9(react@19.0.0)':\n    dependencies: {}\n`;

describe("radixVersions", () => {
  it("lists every version of a package that is installed twice", () => {
    const found = radixVersions(lock(["@radix-ui/react-dismissable-layer@1.2.5", "@radix-ui/react-dismissable-layer@1.1.19", "@radix-ui/react-slot@1.3.3"]));
    assert.deepEqual(found.get("@radix-ui/react-dismissable-layer"), ["1.1.19", "1.2.5"]);
    assert.deepEqual(found.get("@radix-ui/react-slot"), ["1.3.3"]);
  });

  it("ignores other packages, and the snapshots section", () => {
    assert.deepEqual([...radixVersions(lock(["react@19.0.0", "@radix-ui/primitive@1.1.7"]))], [["@radix-ui/primitive", ["1.1.7"]]]);
  });
});

describe("radixVersionsIn", () => {
  const twice = [["@radix-ui/react-id", ["1.1.4", "1.1.9"]], ["@radix-ui/react-slot", ["1.3.3"]]];
  const read = (lockfile, text) => [...radixVersionsIn(lockfile, text)].sort();

  it("reads npm's lockfile, a second copy under another package included", () => {
    const packages = {
      "": { dependencies: { "@radix-ui/react-id": "1.1.9" } },
      "node_modules/@radix-ui/react-id": { version: "1.1.9" },
      "node_modules/@radix-ui/react-slot": { version: "1.3.3" },
      "node_modules/@radix-ui/react-slot/node_modules/@radix-ui/react-id": { version: "1.1.4" },
      "node_modules/react": { version: "19.0.0" },
    };
    assert.deepEqual(read("package-lock.json", JSON.stringify({ packages })), twice);
  });

  it("reads yarn 1's and yarn 4's", () => {
    const one = `"@radix-ui/react-id@1.1.4":\n  version "1.1.4"\n\n"@radix-ui/react-id@1.1.9", "@radix-ui/react-id@^1.1.5":\n  version "1.1.9"\n\n"@radix-ui/react-slot@1.3.3":\n  version "1.3.3"\n\nreact@^19.0.0:\n  version "19.0.0"\n`;
    const four = `"@radix-ui/react-id@npm:1.1.4":\n  version: 1.1.4\n\n"@radix-ui/react-id@npm:1.1.9, @radix-ui/react-id@npm:^1.1.5":\n  version: 1.1.9\n\n"@radix-ui/react-slot@npm:1.3.3":\n  version: 1.3.3\n\n"react@npm:^19.0.0":\n  version: 19.0.0\n`;
    assert.deepEqual(read("yarn.lock", one), twice);
    assert.deepEqual(read("yarn.lock", four), twice);
  });

  it("reads Bun's", () => {
    const text = `"packages": {\n    "@radix-ui/react-id": ["@radix-ui/react-id@1.1.9", "", {}, "sha512-a"],\n    "@radix-ui/react-slot": ["@radix-ui/react-slot@1.3.3", "", { "dependencies": { "@radix-ui/react-id": "1.1.4" } }, "sha512-b"],\n    "@radix-ui/react-slot/@radix-ui/react-id": ["@radix-ui/react-id@1.1.4", "", {}, "sha512-c"],\n    "react": ["react@19.0.0", "", {}, "sha512-d"],`;
    assert.deepEqual(read("bun.lock", text), twice);
  });
});

describe("radixRanges", () => {
  it("reports every way of asking for more than one version", () => {
    const dependencies = { "@radix-ui/a": "^1.1.23", "@radix-ui/b": "~1.1.0", "@radix-ui/c": ">=1.0.0", "@radix-ui/d": "latest", "@radix-ui/e": "1.x" };
    assert.equal(radixRanges({ dependencies }).length, 5);
  });

  it("accepts an exact version, and any range on another package", () => {
    assert.deepEqual(radixRanges({ dependencies: { "@radix-ui/react-dialog": "1.1.23", "@radix-ui/react-slot": "1.3.3-rc.1", other: "^1.0.0" } }), []);
  });

  it("reads optional and peer dependencies too", () => {
    assert.deepEqual(radixRanges({ optionalDependencies: { "@radix-ui/a": "^1.0.0" }, peerDependencies: { "@radix-ui/b": "*" } }), ["@radix-ui/a ^1.0.0", "@radix-ui/b *"]);
  });
});
