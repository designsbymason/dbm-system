import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { figmaImpact, report } from "./figma-nudge.mjs";

const map = { components: { Button: { tier: "atom" }, Tabs: { tier: "molecule" }, Sidebar: { tier: "organism" } } };

describe("figmaImpact", () => {
  it("finds a drawn component whose shipped source changed", () => {
    const impact = figmaImpact(["packages/components/src/atoms/Button/Button.module.css", "packages/components/src/molecules/Tabs/Tabs.tsx"], map);
    assert.deepEqual(Object.keys(impact.components), ["Button", "Tabs"]);
    assert.equal(impact.components.Button.length, 1);
  });
  it("ignores tests, stories and docs pages of a drawn component", () => {
    const impact = figmaImpact(["packages/components/src/atoms/Button/Button.test.tsx", "packages/components/src/atoms/Button/Button.stories.tsx", "packages/components/src/atoms/Button/Button.mdx"], map);
    assert.deepEqual(impact.components, {});
  });
  it("ignores a component that is not drawn, and a folder that only shares a prefix", () => {
    const impact = figmaImpact(["packages/components/src/atoms/Badge/Badge.tsx", "packages/components/src/atoms/ButtonGroup/ButtonGroup.tsx"], map);
    assert.deepEqual(impact.components, {});
  });
  it("reports a token change", () => {
    const impact = figmaImpact(["packages/tokens/src/semantic/color.json", "packages/tokens/README.md"], map);
    assert.deepEqual(impact.tokens, ["packages/tokens/src/semantic/color.json"]);
  });
});

describe("report", () => {
  it("says nothing when nothing drawn changed", () => {
    assert.deepEqual(report({ components: {}, tokens: [] }), []);
  });
  it("names the command for each drawn component and for tokens", () => {
    const lines = report({ components: { Button: ["a", "b"] }, tokens: ["t"] }).join("\n");
    assert.match(lines, /Button is drawn and its source changed \(2 files\): run \/figma-drift Button/);
    assert.match(lines, /tokens changed \(1 file\)/);
  });
});
