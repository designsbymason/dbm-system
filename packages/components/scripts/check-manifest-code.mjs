#!/usr/bin/env node
/**
 * Typechecks what the built manifest tells an agent to write against the components themselves (ADR-0286):
 *
 * - every `@example` of a component, helper, hook and function compiles, with the names it leaves to the reader declared for it;
 * - every value a prop or a type lists is one the real prop takes, written as `valueType` says (a number as a number);
 * - every type of this system that a prop, a field or a parameter names is defined in the same entry's `types`, or its values are listed on the prop;
 * - every other type named is one a reader can use: exported by the components, the icons or React, or part of the language.
 *
 * It then proves it bites, with a wrong prop, a wrong value, a type that is not defined and a name nothing exports, and fails if any of them passes.
 * Needs the built manifest (`pnpm build`). Run from the package: `pnpm check-manifest-code`; `--manifest <file>` reads another one.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const PACKAGE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const flag = process.argv.indexOf("--manifest");
const MANIFEST = flag === -1 ? join(PACKAGE, "dist", "manifest.json") : resolve(process.argv[flag + 1]);
if (!existsSync(MANIFEST)) {
  console.error("check-manifest-code: build the components package first (`pnpm build`).");
  process.exit(2);
}
const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));

/** Components, types and hooks an example leaves to the reader's own app. Any other capitalised name and any other hook must be one of ours, an icon's or React's. */
const APP_NAMES = ["ActivityFeed", "App", "ChartThatReadsWindowWidth", "Employee", "FilterBar", "LeadColumn", "Logo", "LongList", "NavActions", "PageContent", "RouterLink", "SettingsForm", "ResultsHeader", "WideTallContent", "useHotkey"];
/** Names an example uses for its own state that the browser also has. */
const PAGE_GLOBALS = ["open"];
const IMPORTS = 'import * as DBM from "../index"; import * as Icons from "@dbm-system/icons"; import * as React from "react";';
const NAMES = { DBM: "../index", Icons: "@dbm-system/icons", React: "react" };

const { options } = ts.parseJsonConfigFileContent(ts.readConfigFile(join(PACKAGE, "tsconfig.json"), ts.sys.readFile).config, ts.sys, PACKAGE);
const compilerOptions = { ...options, noEmit: true, incremental: false, composite: false, noImplicitAny: false, verbatimModuleSyntax: false, noUnusedLocals: false, noUnusedParameters: false };
const FOLDER = join(PACKAGE, "src", "__manifest_code__");
let previous;

/** Typechecks files that exist only in memory, and returns each one's errors as `{ line, code, text }`. */
function typecheck(files) {
  const paths = new Map(Object.entries(files).map(([name, text]) => [join(FOLDER, name), text]));
  const host = ts.createCompilerHost(compilerOptions);
  const { fileExists, readFile, getSourceFile, directoryExists } = host;
  host.fileExists = (file) => paths.has(file) || fileExists(file);
  host.readFile = (file) => paths.get(file) ?? readFile(file);
  host.directoryExists = (folder) => folder === FOLDER || (directoryExists?.(folder) ?? true);
  // Everything but the files in memory is the same in each round, so it is parsed once.
  host.getSourceFile = (file, target, ...rest) => (paths.has(file) ? ts.createSourceFile(file, paths.get(file), target, true) : (previous?.getSourceFile(file) ?? getSourceFile(file, target, ...rest)));
  const program = ts.createProgram({ rootNames: [...paths.keys()], options: compilerOptions, host, oldProgram: previous });
  const errors = {};
  for (const file of paths.keys()) {
    const source = program.getSourceFile(file);
    errors[file.slice(FOLDER.length + 1)] = [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)].map((entry) => ({
      line: source.getLineAndCharacterOfPosition(entry.start ?? 0).line,
      code: entry.code,
      text: ts.flattenDiagnosticMessageText(entry.messageText, " ").slice(0, 220),
    }));
  }
  previous = program;
  return errors;
}

/** The names a module exports, types included, for an example to use without an import. */
function exportsOf(program, module) {
  const checker = program.getTypeChecker();
  const source = program.getSourceFiles().find((file) => file.fileName.startsWith(FOLDER));
  const found = source.statements.find((statement) => ts.isImportDeclaration(statement) && statement.moduleSpecifier.text === module);
  const symbol = checker.getSymbolAtLocation(found.moduleSpecifier);
  return new Set(checker.getExportsOfModule(symbol).map((entry) => entry.name));
}

typecheck({ "seed.tsx": `${IMPORTS}\nexport {};` });
const exported = Object.fromEntries(Object.entries(NAMES).map(([name, module]) => [name, exportsOf(previous, module)]));

const parses = (text) => (ts.transpileModule(text, { fileName: "a.tsx", reportDiagnostics: true, compilerOptions: { jsx: ts.JsxEmit.Preserve, target: ts.ScriptTarget.Latest } }).diagnostics ?? []).length === 0;

/**
 * An example as the body of a function. An example is written to be read: elements stand beside each other and beside the statements
 * they use, so each run of lines that starts with an element and parses is put in a fragment. One that never parses stays as it is and fails.
 */
function asStatements(code) {
  const lines = code.split("\n");
  const out = [];
  for (let index = 0; index < lines.length; index += 1) {
    let end = index;
    if (/^(<(?!\/)|\{\/\*)/.test(lines[index])) while (end < lines.length && !parses(`(<>${lines.slice(index, end + 1).join("\n")}\n</>);`)) end += 1;
    if (end === lines.length) return `(<>\n${lines.slice(index).join("\n")}\n</>);`;
    out.push(/^(<(?!\/)|\{\/\*)/.test(lines[index]) ? `(<>${lines.slice(index, end + 1).join("\n")}\n</>);` : lines[index].replace(/^export (?=const|function)/, ""));
    index = end;
  }
  return out.join("\n");
}

/** An example as a file: its body in a function, with the names it uses taken from the packages. */
function exampleFile(code) {
  const lines = code.split("\n");
  // An import the example shows is kept, reading the source and not the built package.
  const imports = lines.filter((line) => /^import .* from /.test(line)).map((line) => line.replace(/["']@dbm-system\/components["']/, '"../index"'));
  const body = asStatements(lines.filter((line) => !/^import /.test(line)).join("\n"));
  const shown = new Set(imports.flatMap((line) => line.match(/\w+/g) ?? []));
  const parsed = ts.createSourceFile("a.tsx", body, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const used = new Set();
  const declared = new Set();
  (function visit(node) {
    if (ts.isIdentifier(node)) {
      const { parent } = node;
      if ((ts.isVariableDeclaration(parent) || ts.isParameter(parent) || ts.isFunctionDeclaration(parent) || ts.isBindingElement(parent)) && parent.name === node) declared.add(node.text);
      else used.add(node.text);
    }
    ts.forEachChild(node, visit);
  })(parsed);
  const head = [IMPORTS, ...imports];
  for (const name of [...used].filter((entry) => !declared.has(entry) && !shown.has(entry))) {
    const from = Object.keys(NAMES).find((key) => exported[key].has(name));
    if (from) head.push(`import { ${name} } from ${JSON.stringify(NAMES[from])};`);
    else if (APP_NAMES.includes(name)) head.push(`declare const ${name}: any; type ${name} = any;`);
    else if (PAGE_GLOBALS.includes(name)) head.push(`declare const ${name}: any;`);
  }
  return `${head.join("\n")}\nexport async function Example(): Promise<void> {\n${body}\n}\n`;
}

/** The errors of each example: a lower-case name nothing declares stands for the reader's own data, and is declared for a second round. */
function exampleErrors(examples) {
  const files = Object.fromEntries(examples.map(({ code }, index) => [`example${index}.tsx`, exampleFile(code)]));
  const missing = (error) => (error.code === 2304 || error.code === 2552 || error.code === 18004 ? /'([a-z]\w*)'/.exec(error.text)?.[1] : undefined);
  const first = typecheck(files);
  for (const [name, errors] of Object.entries(first)) {
    // A hook the example calls must exist: it is not data.
    const names = [...new Set(errors.map(missing).filter((entry) => entry && !/^use[A-Z]/.test(entry)))];
    files[name] = files[name].replace("\nexport ", `\n${names.map((entry) => `declare const ${entry}: any;`).join(" ")}\nexport `);
  }
  const second = typecheck(files);
  return examples.flatMap(({ subject }, index) => second[`example${index}.tsx`].map((error) => `${subject}: ${error.text} (TS${error.code})`));
}

const written = (value, valueType) => (valueType === "number" || (valueType === "mixed" && /^-?\d+(\.\d+)?$/.test(value)) ? value : JSON.stringify(value));

/** The errors of the listed values, each assigned to the real prop. */
function valueErrors(entries) {
  const lines = [IMPORTS, "type Of<C, P> = C extends React.JSXElementConstructor<infer Q> ? (Q extends unknown ? (P extends keyof Q ? Q[P] : never) : never) : never;", "type Field<T, P> = T extends unknown ? (P extends keyof T ? T[P] : never) : never;", "type One<T> = T | (T extends readonly (infer I)[] ? I : never);"];
  const about = new Map();
  let count = 0;
  const add = (subject, type, { values, valueType }) => {
    for (const value of values ?? []) {
      about.set(lines.length, `${subject} lists ${written(value, valueType)}`);
      lines.push(`export const v${lines.length}: ${type} = ${written(value, valueType)};`);
      count += 1;
    }
  };
  for (const entry of entries) {
    for (const owner of [entry, ...(entry.parts ?? [])]) for (const prop of owner.props ?? []) add(`${owner.name}.${prop.name}`, `Of<typeof DBM.${owner.name}, ${JSON.stringify(prop.name)}>`, prop);
    for (const type of entry.types ?? []) {
      if (!exported.DBM.has(type.name) || type.typeParameters) continue;
      add(`${entry.name}: ${type.name}`, `DBM.${type.name}`, type);
      for (const field of type.properties ?? []) add(`${entry.name}: ${type.name}.${field.name}`, `Field<DBM.${type.name}, ${JSON.stringify(field.name)}>`, field);
    }
  }
  const errors = typecheck({ "values.tsx": lines.join("\n") })["values.tsx"];
  return { count, problems: errors.map((error) => `${about.get(error.line) ?? `line ${error.line}`}: ${error.text}`) };
}

/** Every type name declared in this system's source, exported or not. */
function declaredTypes() {
  const names = new Set();
  const read = (folder) => {
    for (const entry of readdirSync(folder, { withFileTypes: true })) {
      if (entry.isDirectory()) read(join(folder, entry.name));
      else if (/\.tsx?$/.test(entry.name) && !/\.(test|stories)\./.test(entry.name)) for (const match of readFileSync(join(folder, entry.name), "utf8").matchAll(/^(?:export )?(?:type|interface) (\w+)/gm)) names.add(match[1]);
    }
  };
  read(join(PACKAGE, "src"));
  read(join(PACKAGE, "..", "utils", "src"));
  return names;
}
const ours = declaredTypes();

/** Types of the interaction library this is built on, named only by the handlers and the collision boundary it passes through. An app writes the handler and never the type. */
const LIBRARY_NAMES = ["Boundary", "FocusOutsideEvent", "PointerDownOutsideEvent"];

/** Every place in an entry that names a type, with the type parameters of the type it is in. */
const placesOf = (entry) => [
      ...[entry, ...(entry.parts ?? [])].flatMap((owner) => (owner.props ?? []).map((prop) => ({ at: `${owner.name}.${prop.name}`, ...prop }))),
      ...(entry.types ?? []).flatMap((type) => [...(type.type ? [{ at: `${entry.name}: ${type.name}`, type: type.type, own: type.typeParameters }] : []), ...(type.properties ?? []).map((field) => ({ at: `${entry.name}: ${type.name}.${field.name}`, own: type.typeParameters, ...field }))]),
      ...(entry.params ?? []).map((parameter) => ({ at: `${entry.name}(${parameter.name})`, ...parameter })),
];

/** The names in a type that nothing a reader can import has: a private alias (`PhosphorIcon`), a bare type parameter (`E`). A component's own parameter is named for what it is (`TRow`, `TTab`). */
function unknownNames(entries) {
  const where = new Map();
  for (const entry of entries)
    for (const { at, type, own } of placesOf(entry)) {
      const parameters = new Set([...(own ?? []), ...[...type.matchAll(/<(\w+)(?: extends [^>]+)?>\(/g)].map((match) => match[1])].map((parameter) => parameter.split(/\s/)[0]));
      for (const [name] of type.replace(/"[^"]*"/g, "").matchAll(/(?<![.\w])[A-Z]\w*\b(?!\??:)/g)) if (!ours.has(name) && !parameters.has(name) && !/^T[A-Z][a-z]+$/.test(name) && !LIBRARY_NAMES.includes(name) && !["DBM", "Icons", "React"].some((from) => exported[from]?.has(name))) where.set(name, where.get(name) ?? at);
    }
  const names = [...where.keys()];
  // A name of the language or the browser resolves on its own; one that takes arguments resolves too, with another error.
  const errors = typecheck({ "names.tsx": names.map((name, index) => `export type N${index} = ${name};`).join("\n") })["names.tsx"];
  return errors.filter((error) => error.code === 2304 || error.code === 2552).map((error) => `${where.get(names[error.line])} names ${names[error.line]}, which no package exports`);
}

/** The types that are named and not defined. */
function undefinedTypes(entries) {
  return entries.flatMap((entry) => {
    const defined = new Set((entry.types ?? []).map((type) => type.name));
    return placesOf(entry).flatMap(({ at, type, values, own }) => {
      const parameters = new Set((own ?? []).map((parameter) => parameter.split(/\s/)[0]));
      // One prop of another type (`ButtonProps["children"]`) is defined under that whole name; what is in quotes is not a type.
      const rest = type.replace(/\b\w+\["[^"]+"\]/g, (access) => (defined.has(access) || !ours.has(access.split("[")[0]) ? "" : access)).replace(/"[^"]*"/g, "");
      const missing = (rest.match(/\b[A-Z]\w*\b/g) ?? []).filter((name) => ours.has(name) && !parameters.has(name) && !defined.has(name) && !(values && name !== "Responsive"));
      return [...new Set(missing)].map((name) => `${at} names ${name}, which the entry does not define`);
    });
  });
}

const entries = [...manifest.components, ...manifest.helpers, ...manifest.utilities];
const examples = entries.flatMap((entry) => entry.examples.map(({ code }, index) => ({ subject: `${entry.name} example ${index + 1}`, code })));
const planted = [
  ["an example with a wrong prop", exampleErrors([{ subject: "planted", code: '<Button bogusPropPlantedByTheCheck="x">Save</Button>' }])],
  ["an example with an icon that does not exist", exampleErrors([{ subject: "planted", code: "<IconButton icon={NoSuchIconPlantedByTheCheck} aria-label=\"Save\" />" }])],
  ["a number listed as text", valueErrors([{ name: "Heading", props: [{ name: "level", values: ["2"] }] }]).problems],
  ["a type that is not defined", undefinedTypes([{ name: "DataTable", props: [{ name: "columns", type: "DataTableColumn<TRow>[]" }] }])],
  ["a type no package exports", unknownNames([{ name: "Icon", props: [{ name: "icon", type: "NoSuchTypePlantedByTheCheck" }] }])],
];
const problems = planted.filter(([, found]) => found.length === 0).map(([what]) => `the check does not catch ${what}`);
const values = valueErrors(entries);
problems.push(...exampleErrors(examples), ...values.problems, ...undefinedTypes(entries), ...unknownNames(entries));
if (problems.length > 0) {
  console.error(`check-manifest-code: ${problems.length} problem${problems.length === 1 ? "" : "s"}:`);
  for (const problem of problems) console.error(`  ${problem}`);
  process.exit(1);
}
// eslint-disable-next-line no-console -- the line this command exists to print
console.log(`check-manifest-code: ok (${examples.length} examples and ${values.count} listed values typecheck, and every type named is defined)`);
