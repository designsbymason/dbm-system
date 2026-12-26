import ts from "typescript";
import { describeProp, readExampleTags, splitDescription } from "./jsdoc";
import type { ManifestExample, ManifestProp, ManifestType, ManifestValueType } from "./types";

/** The literals a type allows: as text, with what they are when they are not all strings. */
export interface LiteralValues {
  values: string[];
  valueType?: ManifestValueType;
}

/** Reads props, their allowed values and the types they name from the TypeScript checker. */
export interface TypeReader {
  /** The literals a written type allows, looking inside `Responsive<…>`; `undefined` when it allows anything else. */
  literalsOf(node: ts.TypeNode): LiteralValues | undefined;
  /** A type as written, on one line and without the comments inside it. */
  textOf(node: ts.Node): string;
  /** A prop's type to describe it by: the type written, or what a type parameter must be (`as?: E`, where `E extends ElementType`), whose own name says nothing. */
  meaningOf(node: ts.TypeNode): ts.TypeNode;
  /** One member of a props or object type as the manifest writes it. */
  toProp(member: ts.Symbol): ManifestProp;
  /** The type written for a member, when it has one. */
  typeNodeOf(member: ts.Symbol): ts.TypeNode | undefined;
  /** What a member names: the type written for it, each one when it is written differently in the members of a union, and only `Responsive` when its values are listed. */
  namedBy(member: ts.Symbol): ts.TypeNode[];
  /**
   * Every type of this system that `nodes` name, and that those types name in turn, sorted by name. A type reached only through another
   * one is not written out when `elsewhere` names the component whose entry holds it.
   */
  typesNamedIn(nodes: readonly ts.TypeNode[], elsewhere?: (declaration: ts.Declaration) => string | undefined): ManifestType[];
  /** The JSDoc examples of a symbol, read from the source text, so an `@` inside the code does not end the example. */
  examplesOf(symbol: ts.Symbol): ManifestExample[];
}

/** What the reader needs to know about the package it reads. */
export interface TypeReaderOptions {
  checker: ts.TypeChecker;
  /** Whether a file belongs to a library and not to this system. */
  isExternal: (fileName: string) => boolean;
  /** The component or part whose props a declaration is (`Dialog.Content`), when the manifest describes it. */
  propsOwner: (declaration: ts.Declaration) => string | undefined;
}

/** Creates the reader. */
export function createTypeReader({ checker, isExternal, propsOwner }: TypeReaderOptions): TypeReader {
  const printer = ts.createPrinter({ removeComments: true });
  /** The name a renamed import has where it comes from (`Icon` for `import { Icon as PhosphorIcon }`), which is the one a reader can import. */
  const importedName = (name: ts.Identifier): string | undefined => {
    const from = checker.getSymbolAtLocation(name)?.declarations?.[0];
    return from && ts.isImportSpecifier(from) && from.propertyName ? from.propertyName.text : undefined;
  };
  const withImportedNames = (node: ts.Node): ts.Node => {
    const { transformed } = ts.transform(node, [
      (context) => (top) => {
        const visit = (entry: ts.Node): ts.Node => {
          const name = ts.isIdentifier(entry) ? importedName(entry) : undefined;
          return name === undefined ? ts.visitEachChild(entry, visit, context) : ts.factory.createIdentifier(name);
        };
        return ts.visitNode(top, visit);
      },
    ]);
    return transformed[0] ?? node;
  };
  /** A type as written, on one line, without the comments inside it and with the names its imports have in their own package. */
  const textOf = (node: ts.Node): string => printer.printNode(ts.EmitHint.Unspecified, withImportedNames(node), node.getSourceFile()).replace(/\s+/g, " ").replace(/\[ /g, "[").replace(/ \]/g, "]").trim();
  const resolveAlias = (symbol: ts.Symbol): ts.Symbol => (symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol);

  /** The interface or type alias of this system that a name refers to; `undefined` for a library type and a type parameter. */
  const localDeclaration = (name: ts.Node): ts.InterfaceDeclaration | ts.TypeAliasDeclaration | undefined => {
    const symbol = checker.getSymbolAtLocation(name);
    const declaration = symbol && resolveAlias(symbol).declarations?.find((entry) => ts.isInterfaceDeclaration(entry) || ts.isTypeAliasDeclaration(entry));
    return declaration && !isExternal(declaration.getSourceFile().fileName) ? (declaration as ts.InterfaceDeclaration | ts.TypeAliasDeclaration) : undefined;
  };

  /** The literals in the order they are written, following the names of other unions; `undefined` when the text is not a plain union. */
  const writtenOrder = (node: ts.TypeNode): string[] | undefined => {
    if (ts.isParenthesizedTypeNode(node)) return writtenOrder(node.type);
    if (ts.isUnionTypeNode(node)) {
      const parts = node.types.map(writtenOrder);
      return parts.every((part) => part !== undefined) ? parts.flat() : undefined;
    }
    if (ts.isLiteralTypeNode(node)) {
      const type = checker.getTypeFromTypeNode(node);
      return type.isStringLiteral() || type.isNumberLiteral() ? [String(type.value)] : undefined;
    }
    const alias = ts.isTypeReferenceNode(node) && !node.typeArguments ? localDeclaration(node.typeName) : undefined;
    return alias && ts.isTypeAliasDeclaration(alias) ? writtenOrder(alias.type) : undefined;
  };

  const literalsOf = (node: ts.TypeNode): LiteralValues | undefined => {
    if (ts.isTypeReferenceNode(node) && node.typeName.getText() === "Responsive" && node.typeArguments?.[0]) return literalsOf(node.typeArguments[0]);
    return literalsIn(checker.getTypeFromTypeNode(node), node);
  };

  const literalsIn = (type: ts.Type, node?: ts.TypeNode): LiteralValues | undefined => {
    const members = (type.isUnion() ? type.types : [type]).filter((part) => !(part.flags & ts.TypeFlags.Undefined));
    if (members.length === 0 || !members.every((part) => part.isStringLiteral() || part.isNumberLiteral())) return undefined;
    const found = members.map((part) => String((part as ts.LiteralType).value));
    const numbers = members.filter((part) => part.isNumberLiteral()).length;
    // The checker lists a union in the order it met the literals anywhere in the program, so the written order is used when it holds the same ones.
    const written = [...new Set((node && writtenOrder(node)) ?? [])];
    const values = written.length === found.length && found.every((value) => written.includes(value)) ? written : found;
    return { values, ...(numbers === 0 ? {} : { valueType: numbers === members.length ? ("number" as const) : ("mixed" as const) }) };
  };

  const typeNodeOf = (member: ts.Symbol): ts.TypeNode | undefined => {
    const declaration = member.valueDeclaration ?? member.declarations?.[0];
    // A prop that differs between the members of a union (`type: "single"` or `"multiple"`) has a declaration in each, and no one text says it all.
    const texts = new Set((member.declarations ?? []).map((entry) => (ts.isPropertySignature(entry) && entry.type ? textOf(entry.type) : "")));
    if (texts.size > 1) return undefined;
    return declaration && ts.isPropertySignature(declaration) ? declaration.type : undefined;
  };

  const constraintOf = (node: ts.TypeNode): ts.TypeNode | undefined => {
    const parameter = ts.isTypeReferenceNode(node) ? checker.getSymbolAtLocation(node.typeName)?.declarations?.find(ts.isTypeParameterDeclaration) : undefined;
    return parameter?.constraint;
  };
  const meaningOf = (node: ts.TypeNode): ts.TypeNode => constraintOf(node) ?? node;

  const toProp = (member: ts.Symbol): ManifestProp => {
    const declaration = member.valueDeclaration ?? member.declarations?.[0];
    const source = typeNodeOf(member);
    const node = source && meaningOf(source);
    const tag = (name: string) => member.getJsDocTags(checker).find((entry) => entry.name === name);
    const defaultTag = tag("default");
    const deprecatedTag = tag("deprecated");
    const type = declaration ? checker.getTypeOfSymbolAtLocation(member, declaration) : undefined;
    const literals = node ? literalsOf(node) : type && literalsIn(type);
    const written = node ? textOf(node) : declaration && ts.isMethodSignature(declaration) ? textOf(declaration).replace(/^[^(<]*/, "").replace(/\)\s*:\s*([^:]*);?$/, ") => $1") : type ? checker.typeToString(checker.getNonNullableType(type)) : "unknown";
    const isOptional = Boolean(member.flags & ts.SymbolFlags.Optional);
    return {
      name: member.name,
      // Optional already says it can be left out; `| undefined` is there for `exactOptionalPropertyTypes` and tells a reader nothing more.
      type: isOptional ? written.replace(/ \| undefined$/, "") : written,
      required: !isOptional,
      ...(defaultTag ? { default: ts.displayPartsToString(defaultTag.text).trim() } : {}),
      description: describeProp(ts.displayPartsToString(member.getDocumentationComment(checker))),
      ...literals,
      ...(deprecatedTag ? { deprecated: describeProp(ts.displayPartsToString(deprecatedTag.text)) || "deprecated" } : {}),
    };
  };

  /** Describes one declaration, and lists the type nodes it names in turn. */
  const define = (name: string, declaration: ts.InterfaceDeclaration | ts.TypeAliasDeclaration): { entry: ManifestType; next: ts.TypeNode[] } => {
    const symbol = checker.getSymbolAtLocation(declaration.name);
    const text = symbol ? splitDescription(ts.displayPartsToString(symbol.getDocumentationComment(checker))) : { summary: "" };
    const head: ManifestType = {
      name,
      description: [text.summary, text.description].filter(Boolean).join("\n\n"),
      ...(declaration.typeParameters ? { typeParameters: declaration.typeParameters.map((parameter) => textOf(parameter)) } : {}),
    };
    const owner = propsOwner(declaration);
    if (owner) return { entry: { ...head, description: head.description || `The props of \`${owner}\`.`, propsOf: owner }, next: [] };

    if (ts.isTypeAliasDeclaration(declaration)) {
      const literals = literalsOf(declaration.type);
      if (literals) return { entry: { ...head, ...literals }, next: [] };
      // Another name for a type of this system: the name it stands for, which has its own entry.
      if (ts.isTypeReferenceNode(declaration.type) && !declaration.type.typeArguments && localDeclaration(declaration.type.typeName)) return { entry: { ...head, type: textOf(declaration.type) }, next: [declaration.type] };
    }
    const type = checker.getTypeAtLocation(declaration.name);
    const callable = type.getCallSignatures().length > 0;
    const members = type.isUnion() || callable || !(type.flags & (ts.TypeFlags.Object | ts.TypeFlags.Intersection)) ? [] : checker.getPropertiesOfType(type);
    const own = members.filter((member) => {
      const from = member.valueDeclaration ?? member.declarations?.[0];
      return from !== undefined && !isExternal(from.getSourceFile().fileName) && (ts.isPropertySignature(from) || ts.isMethodSignature(from));
    });
    if (own.length > 0) {
      const bases = libraryBases(declaration);
      return {
        entry: { ...head, properties: own.map(toProp).sort((a, b) => (a.name < b.name ? -1 : 1)), ...(bases.length > 0 ? { extends: bases } : {}) },
        next: own.flatMap(namedBy),
      };
    }
    const written = ts.isTypeAliasDeclaration(declaration) ? declaration.type : undefined;
    return { entry: { ...head, type: written ? textOf(written) : textOf(declaration) }, next: written ? [written] : [] };
  };

  const namedBy = (member: ts.Symbol): ts.TypeNode[] =>
    (member.declarations ?? []).flatMap((declaration) => {
      if (ts.isMethodSignature(declaration)) return [...declaration.parameters.flatMap((parameter) => (parameter.type ? [parameter.type] : [])), ...(declaration.type ? [declaration.type] : [])];
      if (!ts.isPropertySignature(declaration) || !declaration.type) return [];
      const type = meaningOf(declaration.type);
      // A prop whose values are listed needs no entry for the union itself, only for the `Responsive` around it.
      return literalsOf(type) && !(ts.isTypeReferenceNode(type) && type.typeName.getText() === "Responsive") ? [] : [type];
    });

  /** The library types an object type takes fields from. */
  const libraryBases = (declaration: ts.InterfaceDeclaration | ts.TypeAliasDeclaration): string[] => {
    const found = new Set<string>();
    const visit = (node: ts.Node) => {
      if (ts.isTypeLiteralNode(node)) return;
      if (ts.isTypeReferenceNode(node) || ts.isExpressionWithTypeArguments(node)) {
        const symbol = checker.getSymbolAtLocation(ts.isTypeReferenceNode(node) ? node.typeName : node.expression);
        const target = symbol && resolveAlias(symbol).declarations?.[0];
        if (target && isExternal(target.getSourceFile().fileName)) found.add(textOf(node));
        return;
      }
      ts.forEachChild(node, visit);
    };
    if (ts.isInterfaceDeclaration(declaration)) declaration.heritageClauses?.forEach(visit);
    else visit(declaration.type);
    return [...found].sort();
  };

  const typesNamedIn = (nodes: readonly ts.TypeNode[], elsewhere: (declaration: ts.Declaration) => string | undefined = () => undefined): ManifestType[] => {
    const found = new Map<string, ManifestType>();
    const queue: ts.TypeNode[] = [];
    let direct = true;
    const visit = (node: ts.Node): void => {
      // `PaginationProps["labels"]`: what matters is that one prop, not the whole of the type it is taken from.
      if (ts.isIndexedAccessTypeNode(node) && ts.isTypeReferenceNode(node.objectType) && localDeclaration(node.objectType.typeName)) {
        const name = textOf(node);
        if (found.has(name)) return;
        const key = ts.isLiteralTypeNode(node.indexType) && ts.isStringLiteral(node.indexType.literal) ? node.indexType.literal.text : undefined;
        const member = key === undefined ? undefined : checker.getPropertyOfType(checker.getTypeFromTypeNode(node.objectType), key);
        const written = member && typeNodeOf(member);
        const external = written && isExternal(written.getSourceFile().fileName);
        found.set(name, {
          name,
          description: describeProp(ts.displayPartsToString(member?.getDocumentationComment(checker))) || `The type of \`${key ?? textOf(node.indexType)}\` on ${external || !written ? "the library component this is built on" : `\`${textOf(node.objectType)}\``}.`,
          type: written && !external ? textOf(written) : checker.typeToString(checker.getTypeFromTypeNode(node), undefined, ts.TypeFormatFlags.NoTruncation),
        });
        if (written && !external) queue.push(written);
        return;
      }
      if (ts.isTypeReferenceNode(node)) {
        // `onClose: (tab: TTab) => void`: what a tab is, is what `TTab` must be.
        const constraint = constraintOf(node);
        if (constraint) visit(constraint);
        const declaration = localDeclaration(node.typeName);
        const name = textOf(node.typeName);
        if (declaration && !found.has(name)) {
          const { entry, next } = define(name, declaration);
          const holder = direct || entry.propsOf ? undefined : elsewhere(declaration);
          found.set(name, holder ? { name, description: entry.description, definedIn: holder } : entry);
          if (!holder) queue.push(...next);
        }
        // `Responsive<StackAlign>`: the prop lists the values, so the union inside needs no entry.
        if (name === "Responsive" && literalsOf(node)) return;
      }
      ts.forEachChild(node, visit);
    };
    // Everything the props name comes first, so what they name themselves is always written out.
    for (const node of nodes) visit(node);
    direct = false;
    for (let node = queue.shift(); node; node = queue.shift()) visit(node);
    return [...found.values()].sort((a, b) => (a.name < b.name ? -1 : 1));
  };

  const examplesOf = (symbol: ts.Symbol): ManifestExample[] =>
    (symbol.declarations ?? []).flatMap((declaration) => {
      const docs = ts.getJSDocCommentsAndTags(declaration).filter(ts.isJSDoc);
      const last = docs[docs.length - 1];
      return last ? readExampleTags(last.getText()) : [];
    });

  return { literalsOf, textOf, meaningOf, toProp, typeNodeOf, namedBy, typesNamedIn, examplesOf };
}
