import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { radixRanges, radixVersions } from "./radix-versions.mjs";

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
