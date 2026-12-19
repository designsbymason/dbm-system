import { describe, expect, it } from "vitest";
import * as shipped from "./languages";
import { registerCodeLanguage } from "./registry";
import { builtinLabel, MAX_HIGHLIGHT_LENGTH, resolveLanguage, tokenize } from "./tokenize";

// The seven languages that ship outside the core are opt-in; this suite exercises their grammars through `tokenize`,
// as an app that registers them would. (`registry.test.ts` covers what registering does, and not doing it.)
for (const language of Object.values(shipped)) registerCodeLanguage(language);

/** Every token of the first line, as `[type, text]`, leaving out plain text so a test says only what it means. */
const typed = (code: string, language: string) =>
  tokenize(code, language)
    .flat()
    .filter((token) => token.type)
    .map((token) => [token.type, token.text]);

const rejoin = (code: string, language: string) =>
  tokenize(code, language)
    .map((line) => line.map((token) => token.text).join(""))
    .join("\n");

const languages = ["js", "jsx", "ts", "tsx", "json", "css", "html", "bash", "diff", "python", "yaml", "sql", "markdown", "go", "rust", "java", "c", "cpp", "csharp", "kotlin", "swift", "ruby", "php", "toml", "text", undefined];

const samples = [
  "",
  "\n",
  "const a = 1;\nlet b = 'two' + \"three\" + `four ${five}`;\n// comment\n/* block\ncomment */",
  '<Button variant="primary" onClick={() => go()}>Save</Button>\n<div className="x" />',
  '{ "name": "dbm", "n": [1, 2.5e3, -4], "ok": true, "none": null }',
  ".btn:hover { color: #fff; margin: 0 auto !important; width: calc(100% - 2rem); }\n@media (min-width: 640px) { a { b: c } }",
  '<!doctype html>\n<a href="/x" data-y=\'z\' disabled>Link &amp; more</a><!-- note -->',
  "# comment\n$ npm install --save-dev foo\nif [ -f \"$FILE\" ]; then echo ${HOME} | grep -v x; fi",
  "diff --git a/x b/x\n--- a/x\n+++ b/x\n@@ -1,2 +1,2 @@\n-old\n+new\n same",
  "unterminated 'string\nand /* comment\nand `template\nand <tag attr=\"open",
  "\r\nwindows\r\nline endings\r\n",
  "émoji 😀 and   separators \t tabs",
  '@app.route("/x")\nclass Foo(Base):\n    """Doc\n    string."""\n    def bar(self, n: int = 3) -> str:\n        return f"hi {n}"',
  "name: build\non:\n  push:\n    branches: [main]\n  - run: |\n      echo hi\n\"quoted\": &a yes\n",
  "-- comment\nSELECT a, COUNT(*) FROM \"T\" WHERE n LIKE 'O''B' AND d::date > $1;",
  "# Title\n\n- item **bold** `code` [l](u)\n\n```ts\nconst a = 1;\n```\n> q\n---\n<b>x</b>",
  "package main\nfunc (s *S) Run() error { return `raw\nstr` }",
  "#[derive(Debug)]\nstruct P<'a> { x: &'a str }\nlet r = r#\"raw \"q\" \"#; let c = 'x'; println!(\"{}\", 1u8);",
  "@Override\npublic class A { String s = \"\"\"\n  t\"\"\"; int n = 0x1F; }",
  '#include <stdio.h>\n#define N 1\nint main(void) { auto s = R"x(a"b)x"; int n = 1\'000; return 0; } // done',
  'using System;\n[Serializable]\nclass A { string s = $"hi {n}" + @"C:\\x""y" + """raw"""; }\n#region r',
  '@Composable\nfun f(a: Int = 1): Unit { val s = """t\n"""; println("$a ${a + 1}") }\n@State var n = 0\n#if DEBUG\n#endif',
  '# c\nclass A < B\n  def x?(a, k: 1) = @v ? :y : :"z"\n  t = <<~EOS\n    body\n  EOS\nend\n=begin\nx\n=end',
  '<?php\n#[Route("/x")]\n$a = "hi {$n}" . <<<EOT\n  t\n  EOT;\n// c\n?>\n<p>x</p>',
  '# c\ntitle = "x"\na.b = 1979-05-27T07:32:00Z\n[t.u]\n[[v]]\nm = """\nl\n"""\nn = [ 1, 2 ]',
];

describe("tokenize", () => {
  it.each(languages.flatMap((language) => samples.map((sample) => [language, sample] as const)))(
    "gives back exactly what it was given (%s)",
    (language, sample) => {
      const expected = sample.replace(/\r\n?/g, "\n").replace(/\n$/, "");
      expect(rejoin(sample, language ?? "")).toBe(expected);
    },
  );

  it("gives back arbitrary text unchanged, and always finishes", () => {
    // A deterministic stream of awkward characters, so a rule that could loop or drop a character fails.
    const alphabet = "abc XYZ_$0189.,;:=+-*/\\'\"`<>{}()[]#@!&%\n\t-";
    let seed = 42;
    const next = () => (seed = (seed * 1664525 + 1013904223) % 4294967296);
    for (let round = 0; round < 60; round++) {
      let text = "";
      for (let index = 0; index < 400; index++) text += alphabet[next() % alphabet.length];
      for (const language of languages) {
        expect(rejoin(text, language ?? "")).toBe(text.replace(/\n$/, ""));
      }
    }
  });

  it("returns one line per line of the text, and one empty line for no text", () => {
    expect(tokenize("a\nb\nc", "js")).toHaveLength(3);
    expect(tokenize("", "js")).toEqual([[]]);
    expect(tokenize("a\n\nb", "text")).toEqual([[{ text: "a" }], [], [{ text: "b" }]]);
  });

  it("drops one trailing newline and normalises line endings", () => {
    expect(tokenize("a\n", "text")).toHaveLength(1);
    expect(tokenize("a\n\n", "text")).toHaveLength(2);
    expect(tokenize("a\r\nb", "text")).toEqual([[{ text: "a" }], [{ text: "b" }]]);
  });

  it("draws an unknown language, and no language, as plain text", () => {
    expect(typed("const a = 1", "cobol")).toEqual([]);
    expect(typed("const a = 1", "")).toEqual([]);
    expect(tokenize("const a = 1", undefined)).toEqual([[{ text: "const a = 1" }]]);
  });

  it("draws text past the size limit as plain text", () => {
    const long = "const a = 1;\n".repeat(Math.ceil(MAX_HIGHLIGHT_LENGTH / 12) + 1);
    expect(long.length).toBeGreaterThan(MAX_HIGHLIGHT_LENGTH);
    expect(typed(long, "js")).toEqual([]);
    expect(typed("const a = 1;", "js").length).toBeGreaterThan(0);
  });

  it("finishes quickly on a large unterminated input", () => {
    const start = performance.now();
    tokenize(`/* ${"x".repeat(MAX_HIGHLIGHT_LENGTH - 10)}`, "js");
    tokenize(`"${"\\".repeat(MAX_HIGHLIGHT_LENGTH - 10)}`, "js");
    expect(performance.now() - start).toBeLessThan(1000);
  });
});

describe("tokenize speed", () => {
  // A long unbroken word (a `data:` URI, a hash, a minified name) must cost time in proportion to its length. A
  // lookahead written into a word's pattern retries from every letter and goes quadratic: 29,000 characters took
  // 0.7 seconds in CSS, 1.6 inside a rule, and stalled the page.
  const word = "a".repeat(MAX_HIGHLIGHT_LENGTH - 1000);
  const budget = 250;
  it.each([
    ["css", word],
    ["css", `a{${word}`],
    ["css", "-".repeat(MAX_HIGHLIGHT_LENGTH - 1000)],
    ["css", `.a{background:url(data:image/png;base64,${word})}`],
    ["tsx", `<A ${word}`],
    ["html", `<a ${word}`],
    ["bash", word],
    ["json", word],
    ["ts", word],
    ["python", word],
    ["python", `"${word}`],
    ["python", `"""${word}`],
    ["yaml", word],
    ["yaml", `${word}: x`],
    ["yaml", `a: ${word}`],
    ["yaml", `- ${word}`],
    ["sql", word],
    ["sql", `'${word}`],
    ["sql", `/* ${word}`],
    ["markdown", word],
    ["markdown", `# ${word}`],
    ["markdown", "-".repeat(MAX_HIGHLIGHT_LENGTH - 1000)],
    ["markdown", `\`\`\`\n${word}`],
    ["markdown", `[${word}`],
    ["go", word],
    ["go", `\`${word}`],
    ["rust", word],
    ["rust", `r#"${word}`],
    ["rust", `'${word}`],
    ["java", word],
    ["java", `"""${word}`],
    ["c", word], ["c", `"${word}`], ["c", `/* ${word}`], ["cpp", word], ["cpp", `R"(${word}`], ["cpp", `R"x(${word}`], ["cpp", `'${word}`],
    ["csharp", word], ["csharp", `@"${word}`], ["csharp", `$"${word}`], ["csharp", `"""${word}`], ["csharp", `[${word}`],
    ["kotlin", word], ["kotlin", `"""${word}`], ["kotlin", `@${word}`], ["swift", word], ["swift", `"""${word}`], ["swift", `#"""${word}`], ["swift", `#${word}`],
    ["ruby", word], ["ruby", `<<~${"A".repeat(3)}\n${word}`], ["ruby", `=begin\n${word}`], ["ruby", `:${word}`], ["ruby", `"${word}`], ["ruby", `@${word}`], ["ruby", `${word}:`],
    ["php", word], ["php", `<<<A\n${word}`], ["php", `$${word}`], ["php", `"${word}`], ["php", `#[${word}`], ["php", `/* ${word}`],
    ["toml", word], ["toml", `${word} = 1`], ["toml", `a.${word} = 1`], ["toml", `[${word}`], ["toml", `"""${word}`], ["toml", `a = "${word}`],
  ])("finishes a long word promptly in %s", (language, code) => {
    const start = performance.now();
    tokenize(code, language);
    expect(performance.now() - start).toBeLessThan(budget);
  });
});

describe("tokenize on input built to make a match repeat", () => {
  // Each of these makes a pattern that fails, and is tried again, at every start: an opener with no closer, over and
  // over. A never-closed string or comment must run to the end once, not be rescanned from every opener.
  const size = MAX_HIGHLIGHT_LENGTH - 1000;
  it.each([
    ["rust", 'r#"'.repeat(size / 3)],
    ["rust", 'r"'.repeat(size / 2)],
    ["rust", "'a ".repeat(size / 3)],
    ["python", '"""'.repeat(size / 3)],
    ["python", "f'".repeat(size / 2)],
    ["java", '"""'.repeat(size / 3)],
    ["sql", "'".repeat(size)],
    ["sql", "/*".repeat(size / 2)],
    ["markdown", "```\n".repeat(size / 4)],
    ["markdown", "[a](".repeat(size / 4)],
    ["markdown", "<!--".repeat(size / 4)],
    ["yaml", "a:\n".repeat(size / 3)],
    ["yaml", "- ".repeat(size / 2)],
    ["yaml", '"'.repeat(size)],
    ["go", "`".repeat(size)],
  ])("finishes promptly in %s", (language, code) => {
    const start = performance.now();
    tokenize(code, language);
    expect(performance.now() - start).toBeLessThan(250);
  });
});

describe("tokenize: cost grows in proportion to length", () => {
  // A fixed budget at one size can't tell linear from quadratic (a quadratic input took 80ms here and 380ms on a slow
  // CI machine, and a 250ms budget passed it on the first and failed the second), so this measures how the cost
  // scales: four times the text must cost about four times as much, not sixteen. Best of seven, so a slow moment on
  // the machine doesn't decide it; the floor keeps a cost too small to measure from producing a ratio.
  const best = (language: string, code: string) => {
    let fastest = Number.POSITIVE_INFINITY;
    for (let run = 0; run < 7; run++) {
      const start = performance.now();
      tokenize(code, language);
      fastest = Math.min(fastest, performance.now() - start);
    }
    return fastest;
  };
  const small = 6_000;
  const large = 24_000;
  const repeated = (unit: string, length: number) => unit.repeat(Math.ceil(length / unit.length));

  it.each([
    // An opener with no closer, over and over, in every grammar with a rule that could read to the line's end.
    ["markdown", "["], ["markdown", "[a"], ["markdown", "!["], ["markdown", "[a]("], ["markdown", "<a"], ["markdown", "</a"], ["markdown", "[["],
    ["markdown", "`"], ["markdown", "**"], ["markdown", "```\n"], ["markdown", "<!--"],
    ["rust", "#["], ["rust", "#[a"], ["rust", "#!["], ["rust", 'r#"'], ["rust", "'a "],
    ["python", '"""'], ["python", "f'"], ["java", '"""'], ["sql", "'"], ["sql", "/*"], ["go", "`"],
    ["yaml", "a:\n"], ["yaml", "- "], ["yaml", '"'],
    ["c", "/*"], ["c", '"'], ["c", "<"], ["c", "#"], ["cpp", 'R"('], ["cpp", 'R"x('], ["cpp", "'"], ["cpp", "R"],
    ["csharp", "@\""], ["csharp", '$"'], ["csharp", '"""'], ["csharp", "$"], ["csharp", "$$"], ["csharp", "[A("], ["csharp", "[A"],
    ["kotlin", '"""'], ["kotlin", '"'], ["kotlin", "@"], ["swift", '"""'], ["swift", '#"""'], ["swift", "#"], ["swift", "##"], ["swift", "@"],
    ["ruby", "<<A\n"], ["ruby", "<<~A\n"], ["ruby", "=begin\n"], ["ruby", ':"'], ["ruby", '"'], ["ruby", "'"], ["ruby", "`"], ["ruby", "@"], ["ruby", ":"],
    ["php", "<<<A\n"], ["php", "<?"], ["php", '"'], ["php", "#["], ["php", "/*"], ["php", "$"], ["php", "$$"],
    ["toml", "["], ["toml", "[["], ["toml", '"""'], ["toml", "a="], ["toml", "a."], ["toml", '"'], ["toml", "a = ["], ["toml", "0000-00-00T"],
    ["ts", "`"], ["ts", "/*"], ["ts", "'"], ["tsx", "<a"], ["tsx", "<a b={"], ["tsx", "{`"], ["jsx", "</"],
    ["css", "/*"], ["css", "url("], ["css", "a{"], ["css", "@media "], ["html", "<a"], ["html", "<!--"], ["html", '<a b="'],
    ["bash", "'"], ["bash", '"'], ["bash", "$("], ["bash", "${"], ["json", '"'], ["json", "["],
  ])("of a repeated opener in %s: %j", (language, unit) => {
    const ratio = best(language, repeated(unit, large)) / Math.max(best(language, repeated(unit, small)), 2);
    // Linear is 4, quadratic 16.
    expect(ratio).toBeLessThan(9);
  });
});

describe("tokenize with values that are not text", () => {
  it("draws a language that is not a string as plain text, and a missing code as empty", () => {
    expect(tokenize("const a = 1", 5 as never)).toEqual([[{ text: "const a = 1" }]]);
    expect(tokenize(undefined as never, "ts")).toEqual([[]]);
    expect(tokenize(null as never, "ts")).toEqual([[]]);
    expect(resolveLanguage({} as never)).toBeUndefined();
  });
});

describe("resolveLanguage", () => {
  it("knows the aliases, in any case", () => {
    expect(resolveLanguage("TypeScript")).toBe("ts");
    expect(resolveLanguage(" sh ")).toBe("bash");
    expect(resolveLanguage("patch")).toBe("diff");
    expect(resolveLanguage("svg")).toBe("html");
    expect(resolveLanguage("cobol")).toBeUndefined();
    expect(resolveLanguage(undefined)).toBeUndefined();
  });

  it("does not take a name every object has (constructor, toString, __proto__) for a language", () => {
    for (const name of ["constructor", "toString", "__proto__", "hasOwnProperty", "valueOf"]) expect(resolveLanguage(name)).toBeUndefined();
  });
});

describe("JavaScript and TypeScript", () => {
  it("recognises keywords, literals, numbers, strings and comments", () => {
    expect(typed("const n = 42; // note", "ts")).toEqual([
      ["keyword", "const"],
      ["number", "42"],
      ["comment", "// note"],
    ]);
    expect(typed("return true && null", "js")).toEqual([
      ["keyword", "return"],
      ["number", "true"],
      ["number", "null"],
    ]);
    expect(typed("x = 'a' + \"b\" + `c`", "js").map(([type]) => type)).toEqual(["string", "string", "string"]);
    expect(typed("0xFF 1_000 2.5e3 10n", "js").map(([, text]) => text)).toEqual(["0xFF", "1_000", "2.5e3", "10n"]);
  });

  it("spans lines with a block comment or a template literal", () => {
    const lines = tokenize("/* one\ntwo */ x\n`a\nb`", "js");
    expect(lines.map((line) => line.map((token) => token.type))).toEqual([["comment"], ["comment", undefined], ["string"], ["string"]]);
  });

  it("tells a call from a name, and a type from a value", () => {
    expect(typed("run(1); const user = new User(); Promise.all(x)", "ts")).toEqual([
      ["function", "run"],
      ["number", "1"],
      ["keyword", "const"],
      ["keyword", "new"],
      ["type", "User"],
      ["type", "Promise"],
      ["function", "all"],
    ]);
  });

  it("colours TypeScript's built-in type names in ts and tsx only", () => {
    expect(typed("let a: string | number", "ts").filter(([type]) => type === "type").map(([, text]) => text)).toEqual(["string", "number"]);
    expect(typed("const x: unknown = 1", "tsx").filter(([type]) => type === "type").map(([, text]) => text)).toEqual(["unknown"]);
    expect(typed("let string = number", "js").filter(([type]) => type === "type")).toEqual([]);
    expect(typed("let string = number", "jsx").filter(([type]) => type === "type")).toEqual([]);
  });

  it("does not take a digit inside a name for a number", () => {
    expect(typed("const a1 = b2 + c_3", "js")).toEqual([["keyword", "const"]]);
  });

  it("treats from and type as keywords only where a statement uses them", () => {
    expect(typed("import { a } from 'x'", "ts")).toEqual([
      ["keyword", "import"],
      ["keyword", "from"],
      ["string", "'x'"],
    ]);
    expect(typed("const from = 1; const type = 2", "ts").map(([, text]) => text)).toEqual(["const", "1", "const", "2"]);
    expect(typed("export type Props = { a: 1 }", "ts").slice(0, 3)).toEqual([
      ["keyword", "export"],
      ["keyword", "type"],
      ["type", "Props"],
    ]);
  });

  it("colours JSX tags and attributes only in jsx and tsx", () => {
    expect(typed('<Button variant="primary">Go</Button>', "tsx")).toEqual([
      ["tag", "<Button"],
      ["property", "variant"],
      ["string", '"primary"'],
      ["tag", ">"],
      ["tag", "</Button"],
      ["tag", ">"],
    ]);
    expect(typed("<div />", "ts")).toEqual([]);
  });

  it("draws the text between tags, and a word inside it, as plain text", () => {
    expect(typed("<Button>Save Now</Button>", "tsx").filter(([type]) => type === "type" || type === "keyword")).toEqual([]);
    expect(typed("<p>const if new</p>", "jsx").filter(([type]) => type === "keyword")).toEqual([]);
  });

  it("goes back to code inside a { expression } in the text, and back to text after it", () => {
    expect(typed("<p>Hi {user.name ?? 'x'} there</p>", "jsx").filter(([type]) => type === "string" || type === "type")).toEqual([["string", "'x'"]]);
    expect(typed("<p>{list.map((i) => <b>{i}</b>)} tail</p>", "jsx").filter(([type]) => type === "tag").map(([, text]) => text)).toEqual([
      "<p", ">", "<b", ">", "</b", ">", "</p", ">",
    ]);
  });

  it("colours a fragment and a self-closing tag, and keeps an arrow's > inside an attribute", () => {
    expect(typed("<><Icon onClick={() => go()} /></>", "tsx").filter(([type]) => type === "tag").map(([, text]) => text)).toEqual(["<", ">", "<Icon", "/>", "</", ">"]);
    expect(typed("<Icon onClick={() => go()} />x", "tsx").filter(([type]) => type === "function")).toEqual([["function", "go"]]);
  });

  it("goes back to code after an element is closed", () => {
    expect(typed("const a = <b>x const</b>;\nconst c = 1;", "jsx").filter(([type]) => type === "keyword").map(([, text]) => text)).toEqual(["const", "const"]);
    expect(typed("<a><b>x</b>y if</a>\nreturn 1", "jsx").filter(([type]) => type === "keyword").map(([, text]) => text)).toEqual(["return"]);
  });

  it("does not take a generic or a comparison for a tag", () => {
    expect(typed("const a: Array<string> = []; if (a < b) {}", "tsx").filter(([type]) => type === "tag")).toEqual([]);
  });

  it("does not take an assignment for an attribute outside a tag", () => {
    expect(typed("a=1; b == c", "jsx").filter(([type]) => type === "property")).toEqual([]);
  });
});

describe("JSON", () => {
  it("tells a key from a string value", () => {
    expect(typed('{ "a": "b", "c": [1, -2.5, true, null] }', "json")).toEqual([
      ["property", '"a"'],
      ["string", '"b"'],
      ["property", '"c"'],
      ["number", "1"],
      ["number", "-2.5"],
      ["number", "true"],
      ["number", "null"],
    ]);
  });
});

describe("CSS", () => {
  it("tells a property from a pseudo-class, and colours values, at-rules and selectors", () => {
    expect(typed("a:hover { color: #fff; margin: 0 auto !important; }", "css")).toEqual([
      ["property", "color"],
      ["number", "#fff"],
      ["property", "margin"],
      ["number", "0"],
      ["keyword", "!important"],
    ]);
    expect(typed("@media (min-width: 640px) { .btn { width: calc(100% - 2rem); --x: 1px } }", "css")).toEqual([
      ["keyword", "@media"],
      ["number", "640px"],
      ["type", ".btn"],
      ["property", "width"],
      ["function", "calc"],
      ["number", "100%"],
      ["number", "2rem"],
      ["property", "--x"],
      ["number", "1px"],
    ]);
  });

  it("does not take a digit in a name for a number", () => {
    expect(typed("h1 { grid-column: col-2 }", "css")).toEqual([["property", "grid-column"]]);
  });
});

describe("HTML", () => {
  it("colours tags, attributes, strings, comments and entities, but not the text between tags", () => {
    expect(typed('<a href="/x" disabled>It\'s &amp; fine</a><!-- n -->', "html")).toEqual([
      ["tag", "<a"],
      ["property", "href"],
      ["string", '"/x"'],
      ["property", "disabled"],
      ["tag", ">"],
      ["number", "&amp;"],
      ["tag", "</a"],
      ["tag", ">"],
      ["comment", "<!-- n -->"],
    ]);
  });
});

describe("HTML text", () => {
  it("does not take a quote in the text between tags for a string", () => {
    expect(typed('He said "hi" and it\'s <b>x</b>', "html").filter(([type]) => type === "string")).toEqual([]);
  });
});

describe("shell", () => {
  it("colours commands, flags, variables, strings, keywords and comments", () => {
    expect(typed('$ npm install --save-dev foo # go', "bash")).toEqual([
      ["function", "npm"],
      ["property", "--save-dev"],
      ["comment", "# go"],
    ]);
    expect(typed('if [ -f "$F" ]; then echo ${HOME} | grep -v x; fi', "bash").map(([type, text]) => `${type}:${text}`)).toEqual([
      "keyword:if",
      "property:-f",
      "string:\"$F\"",
      "keyword:then",
      "function:echo",
      "property:${HOME}",
      "function:grep",
      "property:-v",
      "keyword:fi",
    ]);
  });

  it("does not take a digit inside a word for a number", () => {
    expect(typed("echo file2 x10 7", "bash").filter(([type]) => type === "number")).toEqual([["number", "7"]]);
  });

  it("does not take a # inside a word for a comment", () => {
    expect(typed("echo a#b", "bash").filter(([type]) => type === "comment")).toEqual([]);
  });
});

describe("diff", () => {
  it("colours a line by how it starts", () => {
    expect(tokenize("diff --git a b\n--- a/x\n+++ b/x\n@@ -1 +1 @@\n-old\n+new\n same", "diff").map((line) => line[0]?.type)).toEqual([
      "comment",
      "comment",
      "comment",
      "keyword",
      "deleted",
      "inserted",
      undefined,
    ]);
  });
});

describe("builtinLabel", () => {
  it("names every built-in language and its aliases, in any case and with spaces around", () => {
    expect(builtinLabel("ts")).toBe("TypeScript");
    expect(builtinLabel(" TypeScript ")).toBe("TypeScript");
    expect(builtinLabel("mjs")).toBe("JavaScript");
    expect(builtinLabel("jsonc")).toBe("JSONC");
    expect(builtinLabel("zsh")).toBe("Zsh");
    expect(builtinLabel("patch")).toBe("Diff");
  });

  it("names an alias by what was written, not by the language it resolves to", () => {
    expect(builtinLabel("svg")).toBe("SVG");
    expect(builtinLabel("xml")).toBe("XML");
    expect(builtinLabel("scss")).toBe("SCSS");
    expect(builtinLabel("sh")).toBe("Shell");
  });

  it("has no name for a language it does not know, a value that is not text, or a name every object has", () => {
    for (const value of ["cobol", "", "python", undefined, null, 5, {}, "constructor", "toString", "__proto__", "hasOwnProperty"]) {
      expect(builtinLabel(value), String(value)).toBeUndefined();
    }
  });

  it("does not name a value that only reads like a language once it is turned into text", () => {
    expect(builtinLabel(["ts"])).toBeUndefined();
    expect(builtinLabel({ toString: () => "ts" })).toBeUndefined();
    expect(builtinLabel(new String("ts"))).toBeUndefined();
  });

  it("names every language that resolves to a grammar", () => {
    for (const name of ["js", "javascript", "mjs", "cjs", "jsx", "ts", "typescript", "mts", "cts", "tsx", "json", "jsonc", "css", "scss", "html", "xml", "svg", "bash", "sh", "shell", "zsh", "console", "diff", "patch"]) {
      expect(resolveLanguage(name), name).toBeDefined();
      expect(builtinLabel(name), name).toBeDefined();
    }
  });
});

