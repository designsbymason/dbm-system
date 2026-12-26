import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
import { withCustomConfig } from "react-docgen-typescript";
import type { ComponentDoc, PropItem } from "react-docgen-typescript";
import ts from "typescript";
import { describeProp, splitDescription, unquote } from "./jsdoc";
import { createTypeReader } from "./typeReader";
import { placementOf, readCatalog } from "./catalog";
import type { Manifest, ManifestComponent, ManifestConstant, ManifestParameter, ManifestPart, ManifestProp, ManifestType, ManifestUtility } from "./types";

/** One finding about the source: an error means the manifest entry is incomplete, a warning means it is thinner than it should be. */
export interface ManifestDiagnostic {
  level: "error" | "warning";
  /** The component or part the finding is about (`Menu.Item`). */
  subject: string;
  message: string;
}

/** What `generateManifest` returns: the manifest, and everything it noticed on the way. */
export interface GenerateResult {
  manifest: Manifest;
  diagnostics: ManifestDiagnostic[];
}

/** What `generateManifest` reads. */
export interface GenerateOptions {
  /** The root of the components package (the folder with its `package.json`, `tsconfig.json` and `src/index.ts`). */
  packageRoot: string;
}

const byName = <T extends { name: string }>(items: T[]): T[] => [...items].sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
const isExternal = (fileName: string): boolean => fileName.includes("/node_modules/") || /\/typescript\/lib\//.test(fileName);

/** A part found on a compound component: its key (`Item`) and the variable it was assigned from (`MenuItem`). */
interface FoundPart {
  key: string;
  symbol: ts.Symbol;
}

/** What a component with parts says about a Next.js server file, with one of its own parts as the example. */
const serverFilesNote = (part: ManifestPart): string =>
  `In a Next.js server file (one without "use client"), import each part by its own name, its importName: \`<${part.importName}>\`. \`<${part.name}>\` fails there with "Element type is invalid". Both are the same component.`;

/**
 * Builds the manifest for the components package at `packageRoot`. Props come from react-docgen-typescript (ADR-0174); the
 * public surface, summaries, examples, compound parts and inherited bases come from the TypeScript checker and the stories.
 * Nothing here depends on the clock or on the order files are read in, so two runs give identical output.
 */
export function generateManifest({ packageRoot }: GenerateOptions): GenerateResult {
  const root = resolve(packageRoot);
  const diagnostics: ManifestDiagnostic[] = [];
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { version: string };
  const tsconfigPath = join(root, "tsconfig.json");
  const config = ts.readConfigFile(tsconfigPath, ts.sys.readFile);
  const options = ts.parseJsonConfigFileContent(config.config, ts.sys, root).options;
  const entry = join(root, "src", "index.ts");
  const program = ts.createProgram({ rootNames: [entry], options });
  const checker = program.getTypeChecker();
  const entryFile = program.getSourceFile(entry);
  const moduleSymbol = entryFile && checker.getSymbolAtLocation(entryFile);
  if (!moduleSymbol) throw new Error(`Cannot read the exports of ${entry}`);

  const resolveAlias = (symbol: ts.Symbol): ts.Symbol => (symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol);
  const declarationOf = (symbol: ts.Symbol): ts.Declaration | undefined => symbol.valueDeclaration ?? symbol.declarations?.[0];
  const typeOf = (symbol: ts.Symbol): ts.Type | undefined => {
    const declaration = declarationOf(symbol);
    return declaration ? checker.getTypeOfSymbolAtLocation(symbol, declaration) : undefined;
  };

  // Whether a ref passed to a component reaches an element: its call signature takes a `ref` prop (`forwardRef` adds `RefAttributes<Element>`),
  // and the element type is the one in that prop's `Ref<…>`.
  const refInfo = (symbol: ts.Symbol): { forwardsRef: boolean; refElement?: string } => {
    const parameter = typeOf(symbol)?.getCallSignatures()[0]?.getParameters()[0];
    const declaration = parameter && declarationOf(parameter);
    const propsType = parameter && declaration && checker.getTypeOfSymbolAtLocation(parameter, declaration);
    const ref = propsType ? checker.getPropertiesOfType(propsType).find((member) => member.name === "ref") : undefined;
    const refDeclaration = ref && declarationOf(ref);
    if (!ref || !refDeclaration) return { forwardsRef: false };
    const written = checker.typeToString(checker.getTypeOfSymbolAtLocation(ref, refDeclaration));
    // Only a DOM element type is worth saying: a polymorphic component's `Ref<E>` names a type parameter, not an element.
    const element = /<\s*((?:HTML|SVG)[A-Za-z0-9]*Element|Element)\s*>/.exec(written)?.[1];
    return { forwardsRef: true, ...(element ? { refElement: element } : {}) };
  };

  // 1. The public components: capitalised value exports that can be called with props.
  const components: { name: string; symbol: ts.Symbol }[] = [];
  for (const exported of checker.getExportsOfModule(moduleSymbol)) {
    const symbol = resolveAlias(exported);
    if (!(symbol.flags & ts.SymbolFlags.Value)) continue;
    if (!/^[A-Z][A-Za-z0-9]*$/.test(exported.name) || /^[A-Z][A-Z0-9]+$/.test(exported.name)) continue;
    if ((typeOf(symbol)?.getCallSignatures().length ?? 0) === 0) continue;
    components.push({ name: exported.name, symbol });
  }

  // `typeof shared.Item` names a property of an object, not the component: follow it to the variable it was assigned from.
  const followToVariable = (symbol: ts.Symbol): ts.Symbol => {
    let current = symbol;
    for (let depth = 0; depth < 4; depth++) {
      const declaration = current.valueDeclaration;
      let next: ts.Symbol | undefined;
      if (declaration && ts.isShorthandPropertyAssignment(declaration)) next = checker.getShorthandAssignmentValueSymbol(declaration);
      else if (declaration && ts.isPropertyAssignment(declaration) && ts.isIdentifier(declaration.initializer)) next = checker.getSymbolAtLocation(declaration.initializer);
      if (!next) return current;
      current = resolveAlias(next);
    }
    return current;
  };

  // 2. The parts of a compound component: its capitalised static members, each found through the variable it was assigned from.
  const partsOf = (symbol: ts.Symbol): FoundPart[] => {
    const found: FoundPart[] = [];
    for (const member of typeOf(symbol)?.getProperties() ?? []) {
      if (!/^[A-Z]/.test(member.name)) continue;
      const declaration = member.valueDeclaration;
      let target: ts.Node | undefined;
      if (declaration && ts.isPropertySignature(declaration) && declaration.type && ts.isTypeQueryNode(declaration.type)) target = declaration.type.exprName;
      else if (declaration && ts.isPropertyAssignment(declaration) && ts.isIdentifier(declaration.initializer)) target = declaration.initializer;
      else if (declaration && ts.isShorthandPropertyAssignment(declaration)) target = declaration.name;
      const targetSymbol = target && checker.getSymbolAtLocation(target);
      if (targetSymbol) found.push({ key: member.name, symbol: followToVariable(resolveAlias(targetSymbol)) });
    }
    return found;
  };

  // 3. One react-docgen-typescript run over every file that declares a component or a part.
  const sourceOf = (symbol: ts.Symbol): string => declarationOf(symbol)?.getSourceFile().fileName ?? "";
  const files = new Set<string>();
  const exportedAs = new Map(components.map(({ name, symbol }) => [name, symbol]));
  const withParts = components.map(({ name, symbol }) => ({ name, symbol, parts: partsOf(symbol) }));
  // Each part is exported by a name of its own as well (`Card.Header` as `CardHeader`, ADR-0292). It is the part under another name, so it is
  // described with its component and never listed as a component of its own.
  const partExports = new Set<string>();
  for (const { name, parts } of withParts) {
    for (const part of parts) {
      const exported = `${name}${part.key}`;
      if (exportedAs.get(exported) === part.symbol) partExports.add(exported);
      else diagnostics.push({ level: "error", subject: `${name}.${part.key}`, message: `it is not exported by its own name, ${exported}, which a Next.js server file needs (ADR-0292)` });
    }
  }
  const compounds = withParts.filter(({ name }) => !partExports.has(name));
  for (const compound of compounds) {
    files.add(sourceOf(compound.symbol));
    for (const part of compound.parts) files.add(sourceOf(part.symbol));
  }
  const parser = withCustomConfig(tsconfigPath, {
    savePropValueAsString: true,
    shouldExtractLiteralValuesFromEnum: true,
    shouldRemoveUndefinedFromOptional: true,
    propFilter: (prop) => !prop.parent || !isExternal(prop.parent.fileName),
  });
  const docs = new Map<string, ComponentDoc>();
  for (const doc of parser.parse([...files].filter(Boolean).sort())) docs.set(`${doc.filePath}::${doc.displayName}`, doc);

  // The members of a component's props type, by name, with those only some members of a union have.
  const propsTypeOf = (symbol: ts.Symbol): ts.Type | undefined => {
    const parameter = typeOf(symbol)?.getCallSignatures()[0]?.getParameters()[0];
    const declaration = parameter && declarationOf(parameter);
    return parameter && declaration && checker.getTypeOfSymbolAtLocation(parameter, declaration);
  };
  const membersOf = (symbol: ts.Symbol): Map<string, ts.Symbol> => {
    const type = propsTypeOf(symbol);
    const members = new Map<string, ts.Symbol>();
    for (const part of type ? [type, ...(type.isUnion() ? type.types : [])] : []) for (const member of checker.getPropertiesOfType(part)) if (!members.has(member.name)) members.set(member.name, member);
    return members;
  };

  // Whose props each `…Props` declaration is, so a type that names one (`AlertDialogActionProps`) points at that entry and is not written out again.
  const owners = new Map<ts.Declaration, string>();
  for (const { name, symbol, parts } of compounds) {
    for (const [owner, from] of [[name, symbol], ...parts.map((part) => [`${name}.${part.key}`, part.symbol] as const)] as const) {
      const propsName = `${from.name}Props`;
      const propsSymbol = checker.resolveName(propsName, declarationOf(from), ts.SymbolFlags.Type, false);
      const declaration = propsSymbol && resolveAlias(propsSymbol).declarations?.[0];
      if (declaration && !owners.has(declaration)) owners.set(declaration, owner);
    }
  }
  const reader = createTypeReader({ checker, isExternal, propsOwner: (declaration) => owners.get(declaration) });

  // A compound component is `Object.assign(Root, { ...parts })`, and its JSDoc is written on the root it is built from.
  const rootOf = (symbol: ts.Symbol): ts.Symbol | undefined => {
    const declaration = declarationOf(symbol);
    const call = declaration && ts.isVariableDeclaration(declaration) ? declaration.initializer : undefined;
    const first = call && ts.isCallExpression(call) && call.expression.getText() === "Object.assign" ? call.arguments[0] : undefined;
    const target = first && ts.isIdentifier(first) ? checker.getSymbolAtLocation(first) : undefined;
    return target && resolveAlias(target);
  };
  const jsdocOf = (symbol: ts.Symbol) => {
    const read = (from: ts.Symbol) => ({
      text: ts.displayPartsToString(from.getDocumentationComment(checker)),
      examples: reader.examplesOf(from),
    });
    const own = read(symbol);
    const root = rootOf(symbol);
    const fromRoot = root ? read(root) : undefined;
    return { ...splitDescription(own.text.trim() === "" && fromRoot ? fromRoot.text : own.text), examples: own.examples.length === 0 && fromRoot ? fromRoot.examples : own.examples };
  };

  const toProp = (members: Map<string, ts.Symbol>) => (prop: PropItem): ManifestProp => {
    const type = prop.type as { name: string; raw?: string; value?: { value: string }[] };
    const values = type.name === "enum" && Array.isArray(type.value) ? type.value.map((entry) => unquote(entry.value)).filter((value) => value !== "undefined") : undefined;
    const member = members.get(prop.name);
    const source = member && reader.typeNodeOf(member);
    const node = source && reader.meaningOf(source);
    const literals = node && reader.literalsOf(node);
    const tags = (prop as PropItem & { tags?: Record<string, string> }).tags;
    return {
      name: prop.name,
      // As written, so the name is the one the entry's `types` define (the parser prints an alias's own target). A type taken from another
      // one (`DialogContentProps["size"]`) says more as the parser resolves it, but a CSS one (`CSSProperties["maxHeight"]`) says less.
      type: node && !/(?<!\bCSSProperties)(?<=[\w>])\["/.test(reader.textOf(node)) ? reader.textOf(node) : (type.raw ?? type.name),
      required: prop.required,
      ...(prop.defaultValue ? { default: String(prop.defaultValue.value) } : {}),
      description: describeProp(prop.description),
      ...(values && values.length > 0 ? { values } : literals ? { values: literals.values } : {}),
      ...(literals?.valueType ? { valueType: literals.valueType } : {}),
      ...(tags?.deprecated !== undefined ? { deprecated: describeProp(tags.deprecated) || "deprecated" } : {}),
    };
  };

  // The library types a props interface or alias inherits (`ComponentPropsWithoutRef<"button">`); the local ones it extends are in `props`.
  const basesOfNode = (node: ts.Node): string[] => {
    const bases: string[] = [];
    const visit = (child: ts.Node) => {
      if (ts.isTypeReferenceNode(child) || ts.isExpressionWithTypeArguments(child)) {
        const name = ts.isTypeReferenceNode(child) ? child.typeName : child.expression;
        const symbol = checker.getSymbolAtLocation(name);
        const resolved = symbol && resolveAlias(symbol);
        const file = resolved && declarationOf(resolved)?.getSourceFile().fileName;
        if (file && isExternal(file)) bases.push(child.getText().replace(/\s+/g, " ").replace(/<\s+/g, "<").replace(/\s+>/g, ">"));
        return;
      }
      ts.forEachChild(child, visit);
    };
    if (ts.isInterfaceDeclaration(node)) for (const clause of node.heritageClauses ?? []) visit(clause);
    else if (ts.isTypeAliasDeclaration(node)) visit(node.type);
    return [...new Set(bases)].sort();
  };

  // The props type a doc was mostly read from, found again in its file.
  const externalBases = (doc: ComponentDoc): string[] => {
    const counts = new Map<string, { fileName: string; count: number }>();
    for (const prop of Object.values(doc.props)) {
      if (!prop.parent) continue;
      const known = counts.get(prop.parent.name);
      counts.set(prop.parent.name, { fileName: prop.parent.fileName, count: (known?.count ?? 0) + 1 });
    }
    const main = [...counts.entries()].filter(([name]) => name.endsWith("Props")).sort((a, b) => b[1].count - a[1].count || (a[0] < b[0] ? -1 : 1))[0];
    // react-docgen-typescript reports a parent's file relative to a folder above the repository, so find the file by its path's tail.
    const parentFile = main?.[1].fileName;
    const sourceFile = parentFile && program.getSourceFiles().find((file) => file.fileName === parentFile || file.fileName.endsWith(`/${parentFile}`));
    if (!main || !sourceFile) return [];
    let bases: string[] = [];
    ts.forEachChild(sourceFile, (statement) => {
      if ((ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement)) && statement.name.text === main[0]) bases = basesOfNode(statement);
    });
    return bases;
  };

  // A part that its file does not export is invisible to react-docgen-typescript, so its props are read from the checker the same way:
  // what the props type declares in this repository, with the JSDoc description and `@default`, and none of the library's own.
  const readPropsFromChecker = (symbol: ts.Symbol): { props: ManifestProp[]; extends: string[] } => {
    const propsType = propsTypeOf(symbol);
    const props: ManifestProp[] = [];
    for (const member of propsType ? checker.getPropertiesOfType(propsType) : []) {
      const memberDeclaration = declarationOf(member);
      if (!memberDeclaration || isExternal(memberDeclaration.getSourceFile().fileName) || member.name === "ref") continue;
      props.push(reader.toProp(member));
    }
    // The props type is the second type argument of `forwardRef<Element, Props>(...)` when the part is built that way.
    let bases: string[] = [];
    const initializer = declarationOf(symbol);
    const call = initializer && ts.isVariableDeclaration(initializer) ? initializer.initializer : undefined;
    const typeArgument = call && ts.isCallExpression(call) ? call.typeArguments?.[1] : undefined;
    // A union (`Props | AsChildProps`) lists the main props type first.
    const mainType = typeArgument && ts.isUnionTypeNode(typeArgument) ? typeArgument.types[0] : typeArgument;
    if (mainType && ts.isTypeReferenceNode(mainType)) {
      const typeSymbol = checker.getSymbolAtLocation(mainType.typeName);
      const typeDeclaration = typeSymbol && declarationOf(resolveAlias(typeSymbol));
      if (typeDeclaration) bases = basesOfNode(typeDeclaration);
    }
    return { props, extends: bases };
  };

  const checkDescribed = (subject: string, types: readonly ManifestType[]): void => {
    for (const type of types) {
      if (type.description === "") diagnostics.push({ level: "error", subject: `${subject}: ${type.name}`, message: "type has no description" });
      for (const field of type.properties ?? []) if (field.description === "") diagnostics.push({ level: "error", subject: `${subject}: ${type.name}.${field.name}`, message: "field has no description" });
    }
  };

  // 4. The manifest.
  const manifest: Manifest = { schemaVersion: 1, package: "@dbm-system/components", version: pkg.version, components: [], helpers: [], utilities: [], constants: [] };
  const catalog = readCatalog(root);
  for (const { name, symbol, parts } of compounds) {
    const file = sourceOf(symbol);
    const { placement, problem } = placementOf(root, catalog, dirname(file), name);
    if (problem) diagnostics.push({ level: "error", subject: name, message: problem });
    const doc = docs.get(`${file}::${name}`);
    if (!doc) diagnostics.push({ level: "error", subject: name, message: `react-docgen-typescript found no component named ${name} in ${relative(root, file)}` });
    const { summary, description, examples } = jsdocOf(symbol);
    if (summary === "") diagnostics.push({ level: "warning", subject: name, message: "no description in the JSDoc" });
    if (examples.length === 0) diagnostics.push({ level: "warning", subject: name, message: "no @example in the JSDoc" });
    const props = byName((doc ? Object.values(doc.props) : []).filter((prop) => prop.name !== "ref").map(toProp(membersOf(symbol))));
    for (const prop of props) if (prop.description === "") diagnostics.push({ level: "error", subject: `${name}.${prop.name}`, message: "prop has no description" });

    const partEntries: ManifestPart[] = [];
    for (const part of parts) {
      const partName = `${name}.${part.key}`;
      const partFile = sourceOf(part.symbol);
      const partDoc = docs.get(`${partFile}::${part.symbol.name}`);
      const read = partDoc ? { props: Object.values(partDoc.props).filter((prop) => prop.name !== "ref").map(toProp(membersOf(part.symbol))), extends: externalBases(partDoc) } : readPropsFromChecker(part.symbol);
      const partSummary = jsdocOf(part.symbol).summary;
      if (partSummary === "") diagnostics.push({ level: "warning", subject: partName, message: "no description in the JSDoc" });
      const partProps = byName(read.props);
      for (const prop of partProps) if (prop.description === "") diagnostics.push({ level: "error", subject: `${partName}.${prop.name}`, message: "prop has no description" });
      partEntries.push({ name: partName, importName: `${name}${part.key}`, summary: partSummary, ...refInfo(part.symbol), extends: read.extends, props: partProps });
    }

    const named = [{ symbol, listed: props }, ...parts.map((part) => ({ symbol: part.symbol, listed: partEntries.find((found) => found.name === `${name}.${part.key}`)?.props ?? [] }))].flatMap(({ symbol: from, listed }) => {
      const members = membersOf(from);
      return listed.flatMap((prop) => {
        const member = members.get(prop.name);
        return member ? reader.namedBy(member) : [];
      });
    });
    const ownFolder = basename(dirname(file));
    const types = reader.typesNamedIn(named, (declaration) => {
      const holder = basename(dirname(declaration.getSourceFile().fileName));
      return holder !== ownFolder && compounds.some((component) => component.name === holder) ? holder : undefined;
    });
    checkDescribed(name, types);

    const entry = {
      name,
      tier: placement?.tier ?? "atom",
      category: placement?.category ?? "",
      summary,
      ...(description ? { description } : {}),
      ...refInfo(symbol),
      importName: name,
      source: relative(root, file),
      asChild: props.some((prop) => prop.name === "asChild"),
      as: props.some((prop) => prop.name === "as"),
      extends: doc ? externalBases(doc) : [],
      props,
      parts: byName(partEntries),
      ...(partEntries[0] ? { serverFiles: serverFilesNote(partEntries[0]) } : {}),
      ...(types.length > 0 ? { types } : {}),
      ...(placement?.keywords && basename(dirname(file)) === name ? { keywords: placement.keywords } : {}),
      examples,
    } satisfies ManifestComponent;
    // A component written in another component's folder (`TooltipProvider` in `Tooltip/`) supports it and has no page of its own.
    const folder = basename(dirname(file));
    if (folder === name) manifest.components.push(entry);
    else manifest.helpers.push({ ...entry, helperOf: folder });
  }
  manifest.components = byName(manifest.components);
  manifest.helpers = byName(manifest.helpers);
  for (const helper of manifest.helpers) {
    if (!manifest.components.some((component) => component.name === helper.helperOf)) {
      diagnostics.push({ level: "error", subject: helper.name, message: `it is written in the folder of ${helper.helperOf}, which is not a component` });
    }
  }

  for (const component of [...manifest.components, ...manifest.helpers]) {
    for (const type of component.types ?? []) {
      const holder = type.definedIn && manifest.components.find((entry) => entry.name === type.definedIn)?.types?.find((entry) => entry.name === type.name);
      if (type.definedIn && (!holder || holder.definedIn)) diagnostics.push({ level: "error", subject: `${component.name}: ${type.name}`, message: `it is said to be defined in ${type.definedIn}, whose entry does not define it` });
    }
  }

  // 5. The hooks and functions: lowercase value exports that can be called.
  for (const exported of checker.getExportsOfModule(moduleSymbol)) {
    const symbol = resolveAlias(exported);
    if (!(symbol.flags & ts.SymbolFlags.Value) || !/^[a-z][A-Za-z0-9]*$/.test(exported.name)) continue;
    const signature = typeOf(symbol)?.getCallSignatures()[0];
    if (!signature) continue;
    const { summary, description, examples } = jsdocOf(symbol);
    if (summary === "") diagnostics.push({ level: "warning", subject: exported.name, message: "no description in the JSDoc" });
    const params: ManifestParameter[] = signature.getParameters().map((parameter) => {
      const declaration = declarationOf(parameter);
      const optional = !!declaration && ts.isParameter(declaration) && (declaration.questionToken !== undefined || declaration.initializer !== undefined);
      const written = declaration && ts.isParameter(declaration) && declaration.type ? declaration.type.getText().replace(/\s+/g, " ") : checker.typeToString(declaration ? checker.getTypeOfSymbolAtLocation(parameter, declaration) : checker.getAnyType());
      return { name: parameter.name, type: written, required: !optional, description: describeProp(ts.displayPartsToString(parameter.getDocumentationComment(checker))) };
    });
    const written = signature.getDeclaration();
    const types = reader.typesNamedIn([...written.parameters.flatMap((parameter) => (parameter.type ? [parameter.type] : [])), ...(written.type ? [written.type] : [])]);
    checkDescribed(exported.name, types);
    const file = sourceOf(symbol);
    const local = file !== "" && !isExternal(file) && !relative(root, file).startsWith("..");
    manifest.utilities.push({
      name: exported.name,
      kind: exported.name.startsWith("use") ? "hook" : "function",
      summary,
      ...(description ? { description } : {}),
      signature: checker.signatureToString(signature, undefined, ts.TypeFormatFlags.NoTruncation),
      params,
      returns: checker.typeToString(signature.getReturnType(), undefined, ts.TypeFormatFlags.NoTruncation),
      ...(types.length > 0 ? { types } : {}),
      ...(local ? { source: relative(root, file) } : {}),
      examples,
    } satisfies ManifestUtility);
  }
  manifest.utilities = byName(manifest.utilities);

  // 6. Every other exported value, and a check that nothing the package exports was left out of the manifest.
  const listed = new Set([...partExports, ...manifest.components.map((component) => component.name), ...manifest.helpers.map((helper) => helper.name), ...manifest.utilities.map((utility) => utility.name)]);
  for (const exported of checker.getExportsOfModule(moduleSymbol)) {
    const symbol = resolveAlias(exported);
    if (!(symbol.flags & ts.SymbolFlags.Value) || listed.has(exported.name)) continue;
    const callable = (typeOf(symbol)?.getCallSignatures().length ?? 0) > 0;
    if (callable) {
      diagnostics.push({ level: "error", subject: exported.name, message: "an exported function that is neither a component (capitalised) nor a hook or function (lower case), so the manifest cannot place it" });
      continue;
    }
    const declaration = declarationOf(symbol);
    const file = sourceOf(symbol);
    const written = declaration && ts.isVariableDeclaration(declaration) && declaration.type ? declaration.type.getText().replace(/\s+/g, " ") : checker.typeToString(typeOf(symbol) ?? checker.getAnyType());
    const { summary } = jsdocOf(symbol);
    if (summary === "") diagnostics.push({ level: "warning", subject: exported.name, message: "no description in the JSDoc" });
    manifest.constants.push({
      name: exported.name,
      type: written,
      summary,
      ...(file !== "" && !isExternal(file) && !relative(root, file).startsWith("..") ? { source: relative(root, file) } : {}),
    } satisfies ManifestConstant);
  }
  manifest.constants = byName(manifest.constants);

  // A component folder whose exports reach the manifest nowhere has dropped out of it (a component no longer callable, say).
  const described = [...manifest.components.map((entry) => entry.source), ...manifest.helpers.map((entry) => entry.source), ...manifest.utilities.flatMap((entry) => (entry.source ? [entry.source] : [])), ...manifest.constants.flatMap((entry) => (entry.source ? [entry.source] : []))];
  for (const tier of ["atoms", "molecules", "organisms", "templates"]) {
    const tierDirectory = join(root, "src", tier);
    if (!existsSync(tierDirectory)) continue;
    for (const folder of readdirSync(tierDirectory, { withFileTypes: true })) {
      if (!folder.isDirectory() || !existsSync(join(tierDirectory, folder.name, "index.ts"))) continue;
      const prefix = `src/${tier}/${folder.name}/`;
      if (!described.some((source) => source.startsWith(prefix))) diagnostics.push({ level: "error", subject: folder.name, message: `src/${tier}/${folder.name} has an index.ts but nothing from it reaches the manifest` });
    }
  }
  return { manifest, diagnostics };
}
