import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

// Every word a component supplies itself can be replaced (ADR-0021), so none is written straight into an attribute a screen reader reads. A
// default in a `labels` object or a prop's default value is not in an attribute, and passes. Stories, tests and example pages are left out.
const root = join(__dirname);
const ATTRIBUTES = new Set(["aria-label", "aria-roledescription", "aria-valuetext", "aria-placeholder", "title", "alt", "placeholder", "altText"]);

const sources = readdirSync(root, { recursive: true, encoding: "utf8" })
  .filter((file) => /^(atoms|molecules|organisms|internal|templates)\//.test(file) && file.endsWith(".tsx"))
  .filter((file) => !/\.(stories|test)\.tsx$|(Story|Test)Kit|testKit|Anatomy|Page\//i.test(file))
  .map((file) => join(root, file));

/** The fixed words in the attributes of a source file, as `file:line attribute="words"`. */
export function fixedLabels(name: string, text: string): string[] {
  const file = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: string[] = [];
  const words = (node: ts.Node | undefined): string | undefined => {
    if (!node) return undefined;
    if (ts.isJsxExpression(node)) return words(node.expression);
    if (ts.isStringLiteralLike(node)) return node.text;
    if (ts.isConditionalExpression(node)) return words(node.whenTrue) || words(node.whenFalse);
    // `label ?? "Close"` is a default the caller replaces.
    if (ts.isBinaryExpression(node)) return node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken ? words(node.right) : undefined;
    if (ts.isTemplateExpression(node)) return [node.head.text, ...node.templateSpans.map((span) => span.literal.text)].join("");
    return undefined;
  };
  const visit = (node: ts.Node) => {
    if (ts.isJsxAttribute(node) && ATTRIBUTES.has(node.name.getText(file))) {
      const fixed = words(node.initializer);
      if (fixed && /\p{L}{2,}/u.test(fixed)) {
        const { line } = file.getLineAndCharacterOfPosition(node.getStart(file));
        found.push(`${name}:${line + 1} ${node.name.getText(file)}="${fixed}"`);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}

describe("words a component supplies itself", () => {
  it("reads the component sources", () => {
    expect(sources.length).toBeGreaterThan(100);
  });

  it("finds a fixed label, and not one that is replaceable", () => {
    expect(fixedLabels("a.tsx", '<button aria-label="Scroll to the end" />')).toHaveLength(1);
    expect(fixedLabels("a.tsx", '<button aria-label={open ? "Close" : labels.open} />')).toHaveLength(1);
    expect(fixedLabels("a.tsx", "<button aria-label={labels.close} />")).toEqual([]);
  });

  it("are never fixed in an attribute", () => {
    expect(sources.flatMap((file) => fixedLabels(relative(root, file), readFileSync(file, "utf8")))).toEqual([]);
  });
});
