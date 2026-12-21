/* eslint-disable no-console */
/**
 * Builds the `typesMeta` part of the docs meta straight from the TypeScript type checker.
 *
 * $ npx tsx .scripts/types-meta.ts out=path/to/types-meta.json
 *
 * The checker resolves each type the way the compiler does, so a props type built from intersections, `Omit`, `Pick`,
 * generics and shared types (`CommonProps`, `FieldControlProps`) comes back as one flat list of props. Each prop keeps
 * the JSDoc it was declared with, wherever that is, with every tag: nothing is matched back up by description.
 *
 * A props type that is a union (`A | B`) lists every prop of every member. A prop is required only when every member
 * requires it, and its type is the union of its types in the members that have it.
 *
 * Prototype: `meta.ts` still builds `typesMeta` with typescript-json-schema. This writes the same shape so the two can
 * be compared before one replaces the other.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

import ts from 'typescript';

import { TypeMeta, TypeProperty } from '-/types/meta';

const scriptPath = fileURLToPath(import.meta.url);
const rootPath = path.resolve(path.dirname(scriptPath), '..');
const srcDir = path.join(rootPath, 'src');
const componentsDir = path.join(srcDir, 'components');

const ENUM_SIZE_ORDER = [
    'x-small',
    'small',
    'medium',
    'base',
    'large',
    'x-large',
    'xx-large',
    'xxx-large',
    'xxxx-large',
    'xxxxx-large',
];

/**
 * A literal union with more members than this, given a name, is shown by that name (`FlagCode`) instead of every value,
 * though its values are still the prop's options.
 */
const NAMED_UNION_SIZE = 12;

const PRIMITIVES = ['string', 'number', 'boolean'];

function kebabCase(str: string): string {
    return str
        .normalize('NFD')
        .replace(/[\u0300-\u036f&()']/g, '')
        .replace(/([a-zA-Z])([A-Z][a-z])/g, '$1-$2')
        .replace(/([a-zA-Z])([A-Z][a-z])/g, '$1-$2')
        .replace(/[^a-zA-Z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .replace(/--+/g, '-')
        .toLowerCase();
}

/** Joins the lines of a wrapped paragraph, as `jsDocParse` in meta.ts does, and keeps paragraph breaks. */
function joinLines(text: string): string {
    return text.replace(/(\S)\n(\S)/g, (_, a, b) => `${a} ${b}`).trim();
}

/**
 * Options in a stable order: numbers by value, sizes from small to large, other words alphabetically. The checker keeps
 * a union's members in the order it first met each type, which is neither the source's order nor stable.
 */
function sortOptions(values: (number | string)[]): number[] | string[] {
    if (values.every((value) => typeof value === 'number')) return [...values].sort((a, b) => a - b);
    const numbers = values.filter((value): value is number => typeof value === 'number').sort((a, b) => a - b);
    const strings = values.filter((value): value is string => typeof value === 'string').sort();
    if (strings.some((value) => ENUM_SIZE_ORDER.includes(value)))
        strings.sort((a, b) => ENUM_SIZE_ORDER.indexOf(a) - ENUM_SIZE_ORDER.indexOf(b));
    return [...numbers.map(String), ...strings];
}

/**
 * An `@example` as code: the checker trims the first line's indent but keeps the rest, and prettier-plugin-jsdoc ends
 * an expression with a semicolon.
 */
function cleanExample(text: string | undefined): string | undefined {
    if (!text) return undefined;
    const [first, ...rest] = text.replace(/;\s*$/, '').split('\n');
    const indents = rest.filter((line) => line.trim()).map((line) => line.match(/^ */)![0].length);
    const indent = indents.length ? Math.min(...indents) : 0;
    return [first, ...rest.map((line) => line.slice(indent))].join('\n').trim();
}

/**
 * Splits a description into its text and its "more info" link: a paragraph that is only a URL, such as an MDN
 * reference. The docs show it as a separate link instead of in the text. Same as `splitMoreInfo` in meta.ts.
 */
function splitMoreInfo(description: string): Pick<TypeProperty, 'description' | 'moreInfo'> {
    const paragraphs = description.split(/\n\s*\n/);
    const index = paragraphs.findIndex((paragraph) => /^https?:\/\/\S+$/.test(paragraph.trim()));
    if (index === -1) return { description: description || undefined };
    const rest = paragraphs
        .filter((_, i) => i !== index)
        .join('\n\n')
        .trim();
    return { description: rest || undefined, moreInfo: paragraphs[index].trim() };
}

/** A `@default` as the value it stands for: `medium`, `'medium'` and `"medium"` are all the string medium. */
function parseDefault(text: string | undefined): unknown {
    if (text === undefined) return undefined;
    const value = text.trim().replace(/;$/, '');
    if (value === 'undefined' || value === '') return undefined;
    try {
        return JSON.parse(value);
    } catch {
        return value.replace(/^'(.*)'$/s, '$1');
    }
}

function isSourceFile(fileName: string): boolean {
    const relative = path.relative(srcDir, fileName);
    if (relative.startsWith('..') || path.isAbsolute(relative)) return false;
    // The test helpers in rtl/ and the tests themselves document nothing.
    if (relative.split(path.sep).includes('rtl')) return false;
    return !/\.(test|spec)\.tsx?$/.test(fileName) && !fileName.endsWith('.d.ts');
}

export function generateTypesMeta(componentNames: string[]): TypeMeta[] {
    const configPath = path.join(rootPath, 'tsconfig.json');
    const config = ts.getParsedCommandLineOfConfigFile(
        configPath,
        {},
        {
            ...ts.sys,
            onUnRecoverableConfigFileDiagnostic: (diagnostic) => {
                throw new Error(ts.flattenDiagnosticMessageText(diagnostic.messageText, '\n'));
            },
        },
    )!;
    const program = ts.createProgram(config.fileNames, { ...config.options, noEmit: true });
    const checker = program.getTypeChecker();

    const isOwnDeclaration = (symbol: ts.Symbol | undefined) =>
        !!symbol?.declarations?.some((d) => isSourceFile(d.getSourceFile().fileName));
    // React also declares empty DOM interfaces (`HTMLElement`) to merge with lib.dom's, so all its declarations count.
    const isReactDeclaration = (symbol: ts.Symbol | undefined) =>
        !!symbol?.declarations?.length &&
        symbol.declarations.every((d) => /[\\/]@types[\\/]react[\\/]/.test(d.getSourceFile().fileName));

    const tagText = (tag: ts.JSDocTagInfo) => ts.displayPartsToString(tag.text);

    const literalValue = (type: ts.Type): boolean | number | string | undefined => {
        if (type.isStringLiteral() || type.isNumberLiteral()) return type.value;
        if (type.flags & ts.TypeFlags.BooleanLiteral) return checker.typeToString(type) === 'true';
        return undefined;
    };

    /** `string & {}`: csstype's and React's way of accepting any string while editors keep suggesting the keywords. */
    const widenedPrimitive = (type: ts.Type): string | undefined => {
        if (!type.isIntersection() || type.types.length !== 2) return undefined;
        const empty = type.types.find(
            (t) =>
                t.flags & ts.TypeFlags.Object &&
                !checker.getPropertiesOfType(t).length &&
                !t.getCallSignatures().length,
        );
        const primitive = type.types.find((t) => t !== empty && PRIMITIVES.includes(checker.typeToString(t)));
        return empty && primitive ? checker.typeToString(primitive) : undefined;
    };

    /**
     * Props typed with a utility type of this package's types (`Pick<CheckboxOptionProps, 'label'>`), by the name the
     * docs show for them. Each gets its own entry, so its props can be listed and linked like a named type's.
     */
    const utilityTypes = new Map<string, ts.Type>();

    /** The name a type is shown by: its own name when this package declares it, `React.X` for React's types. */
    const nameOf = (type: ts.Type): string => {
        const symbol = type.aliasSymbol ?? type.getSymbol();
        const args = type.aliasSymbol ? type.aliasTypeArguments : undefined;
        if (
            symbol &&
            args?.length &&
            ['Omit', 'Partial', 'Pick', 'Required'].includes(symbol.getName()) &&
            !isOwnDeclaration(symbol) &&
            isOwnDeclaration(args[0].aliasSymbol ?? args[0].getSymbol())
        ) {
            const name = checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation).replace(/\s/g, '');
            utilityTypes.set(name, type);
            return name;
        }
        if (symbol && !args?.length && isOwnDeclaration(symbol) && !(symbol.flags & ts.SymbolFlags.TypeLiteral))
            return symbol.getName();
        if (symbol && isReactDeclaration(symbol) && !(symbol.flags & ts.SymbolFlags.TypeLiteral)) {
            const text = checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation);
            return text.startsWith('React.') ? text : `React.${text}`;
        }
        if (checker.isArrayType(type)) {
            const item = nameOf(checker.getTypeArguments(type as ts.TypeReference)[0]);
            return item.includes(' ') ? `(${item})[]` : `${item}[]`;
        }
        return checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation);
    };

    /**
     * The `type`, `options` and `arrayType` of a prop, in the shape the docs read: a literal union is its values, a
     * union of primitives is an array of their names, a function is `function`, and anything else is its name.
     */
    /**
     * The alias a prop was written with (`size?: SizeVariant`), when this package or React declares it. The checker
     * does not always keep it on the type: dropping `undefined` from an optional prop makes a new union, and an alias
     * of an indexed access (`FlagCode`) is resolved away.
     */
    const writtenAlias = (symbol: ts.Symbol): string | undefined => {
        const declaration = symbol.valueDeclaration;
        let node = declaration && ts.isPropertySignature(declaration) ? declaration.type : undefined;
        if (node && ts.isUnionTypeNode(node)) {
            const rest = node.types.filter(
                (t) =>
                    !(ts.isLiteralTypeNode(t) && t.literal.kind === ts.SyntaxKind.NullKeyword) &&
                    t.kind !== ts.SyntaxKind.UndefinedKeyword,
            );
            node = rest.length === 1 ? rest[0] : undefined;
        }
        if (!node || !ts.isTypeReferenceNode(node) || node.typeArguments?.length) return undefined;
        const referenced = checker.getSymbolAtLocation(node.typeName);
        const target =
            referenced && referenced.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(referenced) : referenced;
        if (!target || !(target.flags & ts.SymbolFlags.TypeAlias)) return undefined;
        if (isOwnDeclaration(target)) return target.getName();
        return isReactDeclaration(target) ? `React.${target.getName()}` : undefined;
    };

    const describeType = (
        symbol: ts.Symbol,
        declared: ts.Type,
    ): Pick<TypeProperty, 'arrayType' | 'options' | 'type'> => {
        const propName = symbol.getName();
        const type = checker.getNonNullableType(declared);
        const members = type.isUnion() ? type.types : [type];
        const aliasSymbol = type.aliasSymbol ?? declared.aliasSymbol;
        const alias =
            writtenAlias(symbol) ??
            (aliasSymbol && (isOwnDeclaration(aliasSymbol) || isReactDeclaration(aliasSymbol))
                ? nameOf(type.aliasSymbol ? type : declared)
                : undefined);

        if (/^on[A-Z]/.test(propName) || members.every((m) => m.getCallSignatures().length))
            return { type: 'function' };

        if (members.every((m) => m.flags & ts.TypeFlags.BooleanLiteral)) return { type: 'boolean' };

        const literals: (number | string)[] = [];
        const names: string[] = [];
        const hints: string[] = [];
        let hasBoolean = false;
        for (const member of members) {
            const value = literalValue(member);
            if (member.flags & ts.TypeFlags.BooleanLiteral) hasBoolean = true;
            else if (value !== undefined) literals.push(value as number | string);
            else if (widenedPrimitive(member)) hints.push(widenedPrimitive(member)!);
            else names.push(nameOf(member));
        }
        if (hasBoolean) names.push('boolean');

        if (literals.length) {
            const options = sortOptions(literals);
            // Next to literals, `string & {}` only keeps editors suggesting them (csstype, `AriaRole`), so the literals
            // are still the options, as meta.ts's describeUnion reads them.
            if (!names.length) {
                const named = alias && !alias.startsWith('React.') && literals.length > NAMED_UNION_SIZE;
                return { type: named ? alias : options.map(String), options };
            }
            // A named union of values and other types (`InputMaskValue`) reads better by its name.
            if (alias) return { type: alias };
            return {
                type: [...options.map((option) => `'${option}'`), ...names].join(' | '),
                // A plain string member accepts any value, so there is no closed set to check.
                options: names.includes('string') ? undefined : options,
            };
        }

        names.push(...hints);
        const unique = names.filter((name, index) => names.indexOf(name) === index);
        if (unique.length > 1 && unique.every((name) => PRIMITIVES.includes(name)))
            return { type: PRIMITIVES.filter((name) => unique.includes(name)) };

        // A named alias of a union (`IconName`, `ReactNode`) reads better than the members it expands to.
        const text = (members.length > 1 && alias) || unique.join(' | ');

        const item =
            !type.isUnion() && checker.isArrayType(type)
                ? checker.getTypeArguments(type as ts.TypeReference)[0]
                : undefined;
        const itemSymbol = item && (item.aliasSymbol ?? item.getSymbol());
        const isTypeParameter = !!item && !!(item.flags & ts.TypeFlags.TypeParameter);
        const arrayType =
            itemSymbol && !isTypeParameter && isOwnDeclaration(itemSymbol) ? itemSymbol.getName() : undefined;

        return { type: text, arrayType };
    };

    const describeProperty = (symbol: ts.Symbol, required: boolean): TypeProperty => {
        const declared = checker.getTypeOfSymbol(symbol);
        const tags = symbol.getJsDocTags(checker);
        const tag = (name: string) => {
            const found = tags.find((t) => t.name === name);
            return found ? tagText(found).trim() : undefined;
        };
        const number = (name: string) => {
            const value = tag(name);
            return value === undefined || value === '' ? undefined : Number(value);
        };

        const description = joinLines(ts.displayPartsToString(symbol.getDocumentationComment(checker)));
        const described = describeType(symbol, declared);

        // `@type` overrides what the docs show and edit (`multiline`, `Array<AvatarItem>`): the author's word wins.
        const typeOverride = tag('type')
            ?.replace(/\n\s*\*?\s*/g, ' ')
            .trim();
        const arrayType = typeOverride
            ? (typeOverride.match(/^Array<(\w+)>$/)?.[1] ?? typeOverride.match(/^(\w+)\[\]$/)?.[1])
            : described.arrayType;

        const property: TypeProperty = {
            name: symbol.getName(),
            required,
            ...splitMoreInfo(description),
            default: parseDefault(tag('default')),
            // An event handler is a `function` to the docs, whatever its signature or `@type`.
            type: /^on[A-Z]/.test(symbol.getName()) ? 'function' : typeOverride || described.type,
            exampleType: tag('exampleType'),
            minimum: number('minimum'),
            maximum: number('maximum'),
            // With an `@type` override the docs edit that type, so options worked out from the real type do not apply.
            options:
                tag('options')
                    ?.split(',')
                    .map((o) => o.trim()) ?? (typeOverride ? undefined : described.options),
            example: cleanExample(tag('example')),
            arrayType,
        };
        return Object.fromEntries(Object.entries(property).filter(([, v]) => v !== undefined)) as TypeProperty;
    };

    const isOptional = (symbol: ts.Symbol) => !!(symbol.flags & ts.SymbolFlags.Optional);

    /** The props of a type. For a union, the props of all its members merged by name. */
    const propertiesOf = (type: ts.Type): TypeProperty[] => {
        const objectMembers = type.isUnion()
            ? type.types.filter((t) => !(t.flags & (ts.TypeFlags.Undefined | ts.TypeFlags.Null)))
            : [type];

        if (objectMembers.length === 1) {
            return checker
                .getPropertiesOfType(objectMembers[0])
                .map((symbol) => describeProperty(symbol, !isOptional(symbol)));
        }

        const byName = new Map<string, ts.Symbol[]>();
        for (const member of objectMembers)
            for (const symbol of checker.getPropertiesOfType(member)) {
                const list = byName.get(symbol.getName()) ?? [];
                list.push(symbol);
                byName.set(symbol.getName(), list);
            }

        return [...byName.values()].map((symbols) => {
            const required = symbols.length === objectMembers.length && symbols.every((s) => !isOptional(s));
            const first = describeProperty(symbols[0], required);
            const types = symbols.map((s) => describeProperty(s, required).type);
            const flat = types.flatMap((t) => (Array.isArray(t) ? t : t === undefined ? [] : [t]));
            const differs = types.some((t) => JSON.stringify(t) !== JSON.stringify(first.type));
            if (!differs) return first;
            // A prop typed differently in each member: show every value it can take.
            const unique = flat.filter((t, i) => flat.indexOf(t) === i);
            const allArrays = types.every(Array.isArray);
            return {
                ...first,
                type: allArrays ? unique : unique.join(' | '),
                options: allArrays ? sortOptions(unique) : undefined,
            };
        });
    };

    const typesMeta: TypeMeta[] = [];

    /** Whether a type has a prop documented in this package. One with none is plumbing (or React's) to leave out. */
    const isDocumented = (type: ts.Type) =>
        (type.isUnion() ? type.types : [type]).some((member) =>
            checker
                .getPropertiesOfType(member)
                .some((prop) => isOwnDeclaration(prop) && prop.getDocumentationComment(checker).length),
        );

    for (const sourceFile of program.getSourceFiles()) {
        if (!isSourceFile(sourceFile.fileName)) continue;

        for (const statement of sourceFile.statements) {
            if (!ts.isTypeAliasDeclaration(statement) && !ts.isInterfaceDeclaration(statement)) continue;

            const symbol = checker.getSymbolAtLocation(statement.name);
            if (!symbol) continue;

            const type = checker.getDeclaredTypeOfSymbol(symbol);
            if (!isDocumented(type)) continue;
            const properties = propertiesOf(type);
            if (!properties.length) continue;

            const name = symbol.getName();
            const component = name.endsWith('Props') ? name.replace(/Props$/, '') : undefined;
            const isComponentProps = !!component && componentNames.includes(component);
            const description = joinLines(ts.displayPartsToString(symbol.getDocumentationComment(checker)));

            typesMeta.push({
                file: isComponentProps ? path.join(componentsDir, component, `${component}.tsx`).split(srcDir)[1] : '',
                name,
                properties,
                id: kebabCase(name),
                description: description || undefined,
                components: isComponentProps ? [component] : [],
            });
        }
    }

    // Listing a utility type's props can name further utility types, so this runs until no new one turns up.
    const listed = new Set<string>();
    for (
        let pending = [...utilityTypes.keys()];
        pending.length;
        pending = [...utilityTypes.keys()].filter((n) => !listed.has(n))
    ) {
        for (const name of pending) {
            listed.add(name);
            const type = utilityTypes.get(name)!;
            if (!isDocumented(type)) continue;
            typesMeta.push({ file: '', name, properties: propertiesOf(type), id: kebabCase(name), components: [] });
        }
    }

    // A type is referenced by a prop that names it in its type or description, as a whole word: `Group` is not
    // referenced by a prop of `CheckboxGroup`. Names of 3 characters or fewer are too likely to be ordinary words.
    const names = typesMeta.flatMap((t) => (t.name.length > 3 ? t.name : []));
    const mentions = (text: string | undefined, name: string) =>
        !!text && new RegExp(`(?<!\\w)${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\w)`).test(text);

    for (const typeMeta of typesMeta) {
        const references = names.filter((name) =>
            typeMeta.properties?.some(
                (p) => mentions(p.description, name) || mentions([p.type].flat().join(' '), name),
            ),
        );
        if (!references.length) continue;
        typeMeta.references = references;
        if (!typeMeta.components?.length) continue;
        for (const referenced of typesMeta.filter((t) => references.includes(t.name)))
            referenced.components = [...(referenced.components ?? []), ...typeMeta.components];
    }

    const duplicates = typesMeta.map((t) => t.id).filter((id, index, ids) => ids.indexOf(id) !== index);
    if (duplicates.length) throw new Error(`Duplicate type ids: ${duplicates.join(', ')}`);

    return typesMeta.sort((a, b) => a.name.localeCompare(b.name));
}

if (process.argv[1] && path.resolve(process.argv[1]) === scriptPath) {
    const out = process.argv.find((arg) => arg.startsWith('out='))?.slice(4);
    if (!out) {
        console.error('Pass out=<file> for the JSON.');
        process.exit(1);
    }
    const componentNames = fs
        .readdirSync(componentsDir, { withFileTypes: true })
        .filter((d) => d.isDirectory() && fs.existsSync(path.join(componentsDir, d.name, `${d.name}.tsx`)))
        .map((d) => d.name);
    const started = Date.now();
    const typesMeta = generateTypesMeta(componentNames);
    fs.writeFileSync(out, JSON.stringify(typesMeta, null, 2));
    console.info(`${typesMeta.length} types in ${Date.now() - started}ms`);
}
