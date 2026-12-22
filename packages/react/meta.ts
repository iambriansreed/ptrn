/* eslint-disable no-console */
/**
 * $ npm run meta
 *
 * This script generates the meta file which contains the information about the component, hooks, and utilities. This
 * file scrapes from the JSdoc and also the Typescript types.
 *
 * The output file should not be included in this repo.
 */
import { execSync } from 'child_process';
import fs from 'fs';
import path, { dirname } from 'path';
import { fileURLToPath } from 'url';

import ts from 'typescript';
import * as TJS from 'typescript-json-schema';

import {
    ComponentMeta,
    FunctionSignature,
    TypeProperty,
    UtilityMeta,
    TypeMeta,
    ComponentPhase,
    ComponentSpec,
    UswdsComponent,
} from './src/types/meta';

const COMPONENT_PHASE_ORDER: ComponentPhase[] = [
    'Utility', // Utility components are not tracked in the progress
    'Backlog', // components that are not actively being worked on
    'Dev', // components that are actively being developed
    'UXReview', // components that are in UX Review
    'Stable', // production ready
];

const RESET = '\x1b[0m';
const BLUE = '\x1b[34m';
const GREEN = '\x1b[32m';
const ORANGE = '\x1b[38;5;208m';

function getArgValue(name: string, defaultValue: string = ''): string {
    const arg = process.argv.find((arg2) => arg2.startsWith(`${name}=`));
    return arg ? arg.substring(name.length + 1) : defaultValue;
}

const outDirectory = getArgValue('out');
const uiHash = getArgValue('hash');
const build = getArgValue('build', '0');
const target = getArgValue('target');
const mode = getArgValue('mode', 'production');

if (!outDirectory) {
    console.error('Please provide a path to the meta file.');
    process.exit(1);
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const { componentsDir, srcDir, hooksDir, rootPath } = {
    srcDir: path.resolve(__dirname, 'src'),
    hooksDir: path.resolve(__dirname, 'src', 'hooks'),
    componentsDir: path.resolve(__dirname, 'src', 'components'),
    rootPath: path.resolve(__dirname),
} as const;

function jsDocParse(content: string) {
    try {
        const contentTrimmed = content
            .trim()
            .replace(/^\/\*\*/, '')
            .replace(/\*\/$/, '');

        const chunks: string[] = contentTrimmed.replace(/\n\s*\* @/g, '&&split&&%%variable%%').split('&&split&&');

        const data: Record<string, string> = {};

        chunks.forEach((chunk) => {
            if (chunk.startsWith('%%variable%%')) {
                const chunkMatch = [...(chunk.match(/^%%variable%%([^\s]+)(?:\s(.*))?$/s) || [])];

                if (!chunkMatch) throw new Error(`Unable to process chunk.`);

                const [, key, value] = chunkMatch;

                if (!key) return;

                // A flag tag (`@generated`, `@ptrnOnly`) has no value; keep its key so `'flag' in doc` finds it.
                if (!value) {
                    data[key] = '';
                    return;
                }

                data[key] = value
                    .replace(/\n[ ]+\*([ ]*)/g, '\n')
                    .replace(/^\s+\*\s+/, '')
                    .trim()
                    .replace(/;$/, '');

                return;
            }

            data.description = chunk
                .replace(/\n[ ]+\*([ ]*)/g, '\n')
                // A wrapped line joins the one before it; a list item starts its own.
                .replace(/(\S)\n(?!- )(\S)/g, (_, a, b) => `${a} ${b}`)
                .trim();
        });

        return data;
    } catch (error) {
        console.error(error);
        return {};
    }
}

async function pretty(filePath: string) {
    execSync(`npx prettier --write "${filePath}"`, { stdio: 'inherit' });
}

function kebabCase(str: string): string {
    return (
        str
            .normalize('NFD') // Normalize to decompose accents
            .replace(/[\u0300-\u036f&()']/g, '') // Remove accents
            // Handle camelCase by inserting hyphens between lowercase and uppercase
            .replace(/([a-zA-Z])([A-Z][a-z])/g, '$1-$2')
            // do it again for the next uppercase letter
            .replace(/([a-zA-Z])([A-Z][a-z])/g, '$1-$2')
            .replace(/[^a-zA-Z0-9]+/g, '-') // Replace non-alphanumeric characters with hyphens
            .replace(/^-+|-+$/g, '') // Trim leading or trailing hyphens
            .replace(/--+/g, '-') // Replace multiple hyphens with a single hyphen
            .toLowerCase()
    ); // Convert to lowercase
}

/**
 * Splits a description into its text and its "more info" link: a paragraph that is only a URL (by convention the last
 * one), such as an MDN reference. The docs show it as a separate link instead of in the text.
 */
function splitMoreInfo(description: string | undefined): { description?: string; moreInfo?: string } {
    if (!description) return { description };
    const paragraphs = description.split(/\n\s*\n/);
    const index = paragraphs.findIndex((paragraph) => /^https?:\/\/\S+$/.test(paragraph.trim()));
    if (index === -1) return { description };
    const moreInfo = paragraphs[index].trim();
    const rest = paragraphs
        .filter((_, i) => i !== index)
        .join('\n\n')
        .trim();
    return { description: rest || undefined, moreInfo };
}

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

const componentFiles = fs.readdirSync(componentsDir, { withFileTypes: true, encoding: 'utf-8' }).flatMap((dirent) => {
    if (!dirent.isDirectory()) return [];

    const filePath = path.resolve(dirent.parentPath, dirent.name, `${dirent.name}.tsx`);
    if (!fs.existsSync(filePath)) return [];

    const content = fs.readFileSync(filePath, 'utf-8');
    return {
        filePath,
        name: dirent.name,
        content,
        dir: path.resolve(dirent.parentPath, dirent.name),
        example: '',
        // eslint-disable-next-line no-useless-escape
        jsDocs: content.match(/\/\*\*\s*\n([^\*]|(\*(?!\/)))*\*\//g)?.map((jsDoc) => {
            const doc = jsDocParse(jsDoc);
            return {
                id: kebabCase(doc.description),
                ...doc,
            } as Record<string, string>;
        }),
    };
});

type ComponentFile = (typeof componentFiles)[0];

/** The component's behavior specification, when it has a `spec.ts`. */
async function loadSpec(dir: string, name: string): Promise<ComponentSpec | undefined> {
    const specPath = path.join(dir, 'spec.ts');
    if (!fs.existsSync(specPath)) return undefined;
    const module = (await import(specPath)) as { spec?: ComponentSpec };
    if (!module.spec || module.spec.name !== name) {
        throw new Error(`${name}/spec.ts must export \`spec\` with name "${name}"`);
    }
    return module.spec;
}

/**
 * The element a component passes the rest of its props on to: the tag in `ElementProps<NameProps, 'tag'>`, or, when
 * that is the `As` of an `as` prop, the default it gives `as`.
 */
function componentElement(content: string, name: string): string | undefined {
    const match = content.match(new RegExp(`ElementProps<${name}Props(?:<[^>]*>)?,\\s*(?:'(\\w+)'|(\\w+))`));
    if (!match) return undefined;
    if (match[1]) return match[1];
    const generic = match[2];
    const fallback =
        content.match(new RegExp(`\\bas(?::\\s*${generic})?\\s*=\\s*'(\\w+)'`)) ??
        content.match(new RegExp(`\\b${generic}\\s+extends[^=>,]+=\\s*'(\\w+)'`));
    return fallback?.[1];
}

function generateComponentMeta({
    filePath: componentFile,
    content,
    name,
    jsDocs,
    dir,
}: ComponentFile): ComponentMeta | null {
    const componentFunctionMatch = content.match(new RegExp(`function ${name}[(<]`));

    if (!componentFunctionMatch) {
        return null;
    }

    const componentDoc = [...(jsDocs || [])].find((doc) => doc.name === name);

    if (!componentDoc) {
        // console.warn(`No JSDoc found for component ${name} for ${componentFile}`);
        return null;
    }

    const slug = kebabCase(componentDoc.name);

    const dependenciesMatches = [...content.matchAll(/import { ([^}]+) } from '-\/components\/([a-zA-Z]+)';/g)];

    const dependencies = dependenciesMatches
        //
        ?.flatMap((d) => d.slice(1).flatMap((x) => x.split(', ')))
        .filter((d, i, arr) => arr.indexOf(d) === i);

    if (!dependencies?.length) {
        //console.info(`No dependencies OR CSS found for component ${name} for ${componentFile}`);
    }

    const cssPath = path.join(dir, `${slug}.scss`);

    const css = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, { encoding: 'utf-8' }) : '';

    const usage = componentDoc.example
        ? {
              code: componentDoc.example,
              description: componentDoc.exampleDescription,
          }
        : undefined;

    const phase = (
        COMPONENT_PHASE_ORDER.includes(componentDoc.phase as ComponentPhase) ? componentDoc.phase : 'Backlog'
    ) as ComponentPhase;

    const examplePath = path.join(dir, `${name}Example.tsx`);
    const example = fs.existsSync(examplePath) ? fs.readFileSync(examplePath, 'utf-8') : '';

    // Mirrors `showExample` in the docs' useComponentDemo.ts: `hideDemo` hides any demo, and a Utility has one only when
    // its example gives a `render`. UIProvider's example adds code sections and no render, so its page has no demo.
    const hasDemo = !/\bhideDemo:\s*true\b/.test(example) && (phase !== 'Utility' || /\brender:/.test(example));

    return {
        description: componentDoc.description,
        file: componentFile.split(srcDir)[1],
        name,
        slug,
        dependencies,
        usage,
        hasExample: fs.existsSync(examplePath),
        hasDemo,
        css,
        hasTouchTarget: css.includes('data-touch-target'),
        element: componentElement(content, name),
        phase,
        generated: 'generated' in componentDoc,
        ptrnOnly: 'ptrnOnly' in componentDoc,
        uswds: uswdsComponents(componentDoc.uswds, name),
        uswdsSimilar: uswdsComponents(componentDoc.uswdsSimilar, name),
    } as ComponentMeta;
}

/**
 * The USWDS 3.14.0 components and their pages, as https://designsystem.digital.gov/components/overview/ lists them.
 * Most pages live at the name, lowercased and hyphenated, under /components/; Grid and Input prefix/suffix do not, so
 * every page is listed rather than built from its name.
 */
const USWDS_PAGES: Record<string, string> = Object.fromEntries(
    Object.entries({
        Accordion: 'components/accordion',
        Alert: 'components/alert',
        Banner: 'components/banner',
        Breadcrumb: 'components/breadcrumb',
        Button: 'components/button',
        'Button group': 'components/button-group',
        Card: 'components/card',
        'Character count': 'components/character-count',
        Checkbox: 'components/checkbox',
        Collection: 'components/collection',
        'Combo box': 'components/combo-box',
        'Data visualizations': 'components/data-visualizations',
        'Date picker': 'components/date-picker',
        'Date range picker': 'components/date-range-picker',
        'File input': 'components/file-input',
        Footer: 'components/footer',
        Form: 'components/form',
        Grid: 'utilities/layout-grid',
        Header: 'components/header',
        Icon: 'components/icon',
        'Icon list': 'components/icon-list',
        Identifier: 'components/identifier',
        'In-page navigation': 'components/in-page-navigation',
        'Input mask': 'components/input-mask',
        'Input prefix/suffix': 'components/input-prefix-suffix',
        'Language selector': 'components/language-selector',
        Link: 'components/link',
        List: 'components/list',
        'Memorable date': 'components/memorable-date',
        Modal: 'components/modal',
        Pagination: 'components/pagination',
        'Process list': 'components/process-list',
        Prose: 'components/prose',
        'Radio buttons': 'components/radio-buttons',
        'Range slider': 'components/range-slider',
        Search: 'components/search',
        Select: 'components/select',
        'Side navigation': 'components/side-navigation',
        'Site alert': 'components/site-alert',
        'Step indicator': 'components/step-indicator',
        'Summary box': 'components/summary-box',
        Table: 'components/table',
        Tag: 'components/tag',
        'Text input': 'components/text-input',
        'Time picker': 'components/time-picker',
        Tooltip: 'components/tooltip',
        Typography: 'components/typography',
        Validation: 'components/validation',
    }).map(([name, path]) => [name, `https://designsystem.digital.gov/${path}/`]),
);

/**
 * A `@uswds` or `@uswdsSimilar` tag's USWDS component names (`Date picker, Date range picker`) with their pages. A name
 * USWDS does not have fails the build, so a typo can't ship a dead link.
 */
function uswdsComponents(names: string | undefined, component: string): UswdsComponent[] | undefined {
    const list = names
        ?.split(',')
        .map((name) => name.trim())
        .filter(Boolean)
        .map((name) => {
            const url = USWDS_PAGES[name];
            if (!url) throw new Error(`${component}: "${name}" is not a USWDS 3.14.0 component.`);
            return { name, url };
        });
    return list?.length ? list : undefined;
}

async function generateUtilityMeta(utilityFile: string): Promise<UtilityMeta | null> {
    const content = fs.readFileSync(utilityFile, 'utf-8');

    const fileName = path.basename(utilityFile).replace(/\.[^.]+$/, '');

    const utility = fileName;

    const comment = content.match(/\/\*\*\s*\n([^*]|(\*(?!\/)))*\*\//g)?.map(jsDocParse);

    if (!comment?.[0]) {
        // console.info(`No JSDoc found for hook ${utility} for ${hooksDir}/${utility}.tsx`);
        return null;
    }

    const utilityDoc = comment.find((doc) => doc.example);

    if (!utilityDoc?.example) {
        // console.info(`No example found for hook ${utility} for ${hooksDir}/${utility}.tsx`, comment[0]);
        return null;
    }

    return {
        description: utilityDoc.description,
        example: utilityDoc.example,
        file: utilityFile.split(srcDir)[1],
        name: utility,
    };
}

/**
 * Reads the signature of every prop that takes a function. The JSON schema the other prop details come from has no
 * functions in it, so these are read from the types themselves.
 *
 * @returns The signatures by type name, then by prop name.
 */
function functionSignatures(program: ts.Program): Map<string, Map<string, FunctionSignature>> {
    const checker = program.getTypeChecker();
    /**
     * The type as its author wrote it, which keeps names such as `SupportedCountryCode` that the checker expands to
     * every member. A generic one (`next?: T`) is printed as what it stands for in this prop.
     */
    const print = (type: ts.Type, written: ts.TypeNode | undefined, node: ts.Node) =>
        (written && checker.getTypeFromTypeNode(written) === type
            ? written.getText().replace(/\s+/g, ' ')
            : checker.typeToString(
                  type,
                  node,
                  ts.TypeFormatFlags.NoTruncation |
                      ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope |
                      ts.TypeFormatFlags.UseSingleQuotesForStringLiteralType,
              )
        )
            .replace(/\bReact\./g, '')
            // An event's second type argument is React's own default.
            .replace(/(Event<\w+), [\w.]+>/g, '$1>');
    const text = (parts: ts.JSDocTagInfo | undefined) => ts.displayPartsToString(parts?.text).trim();

    const signatureOf = (prop: ts.Symbol, node: ts.Node): FunctionSignature | undefined => {
        const type = checker.getNonNullableType(checker.getTypeOfSymbolAtLocation(prop, node));
        const members = type.isUnion() ? type.types : [type];
        const callable = members.filter((member) => member.getCallSignatures().length);
        // A component type (`as`) is callable too, but it is not a function someone writes for the prop.
        if (!callable.length || members.some((member) => member.getConstructSignatures().length)) return undefined;

        const [signature] = callable[0].getCallSignatures();
        const tags = prop.getJsDocTags(checker);
        const params = signature.parameters.map((param) => {
            const declaration = param.valueDeclaration as ts.ParameterDeclaration | undefined;
            const optional = !!declaration && ts.isParameter(declaration) && !!declaration.questionToken;
            const paramType = checker.getTypeOfSymbolAtLocation(param, node);
            const tag = tags.find(
                ({ name, text: parts }) => name === 'param' && parts?.some((p) => p.text === param.name),
            );
            return {
                name: param.name,
                type: print(
                    optional ? checker.getNonNullableType(paramType) : paramType,
                    declaration && ts.isParameter(declaration) ? declaration.type : undefined,
                    node,
                ),
                optional: optional || undefined,
                description:
                    text(tag)
                        .slice(param.name.length)
                        .replace(/^\s*-?\s*/, '')
                        .replace(/\s*\n\s*/g, ' ') || undefined,
            };
        });
        return {
            params,
            returns: print(signature.getReturnType(), signature.declaration?.type as ts.TypeNode | undefined, node),
            returnsDescription:
                text(tags.find(({ name }) => name === 'returns')).replace(/\s*\n\s*/g, ' ') || undefined,
        };
    };

    const signatures = new Map<string, Map<string, FunctionSignature>>();
    for (const file of program.getSourceFiles()) {
        if (file.isDeclarationFile || !file.fileName.startsWith(srcDir)) continue;
        file.forEachChild((node) => {
            if (!ts.isTypeAliasDeclaration(node) && !ts.isInterfaceDeclaration(node)) return;
            const props = new Map<string, FunctionSignature>();
            for (const prop of checker.getPropertiesOfType(checker.getTypeAtLocation(node))) {
                const signature = signatureOf(prop, node);
                if (signature) props.set(prop.name, signature);
            }
            if (props.size) signatures.set(node.name.text, props);
        });
    }
    return signatures;
}

function generateTypes() {
    const files = fs.readdirSync(srcDir, { recursive: true, withFileTypes: true }).flatMap((f) => {
        if (!f.isFile()) return [];

        if (!f.name.endsWith('.tsx') && !f.name.endsWith('.ts')) return [];

        // The test helpers in rtl/ use Jest globals, which this program does not know.
        if (f.parentPath.split(path.sep).includes('rtl')) return [];

        const filePath = path.resolve(f.parentPath, f.name);

        const content = fs.readFileSync(filePath, 'utf-8');

        // we want to ignore some problematic utility components
        return content.includes('export type') || content.includes('export interface')
            ? [`${f.parentPath}/${f.name}`]
            : [];
    });

    // global.d.ts declares the stylesheet modules. It exports no type, so the filter above leaves it out, and without it
    // a component that imports a stylesheet dynamically (StylesProvider's themes) fails to type-check here.
    const program = TJS.getProgramFromFiles(
        [...files, path.resolve('src/global.d.ts')],
        {
            module: 'ES2020',
            target: 'ES2020',
            lib: ['es5', 'dom'],
            sourceMap: true,
            jsx: 'react-jsx',
            moduleResolution: 'node',
            noImplicitReturns: true,
            noImplicitThis: true,
            noImplicitAny: true,
            strictNullChecks: true,
            esModuleInterop: true,
            baseUrl: '.',
            rootDir: './src',
            outDir: './dist',
            paths: {
                '-/components/*': ['src/components/*'],
                '-/hooks/*': ['src/hooks/*'],
                '-/styles/*': ['src/styles/*'],
                '-/utils/*': ['src/utils/*'],
                '-/types/*': ['src/types/*'],
                '-/constants/*': ['src/constants/*'],
            },
        },
        rootPath,
    );

    // typescript-json-schema 0.68+ URI-encodes refs, e.g. `#/definitions/Omit%3CFooProps%2C%22id%22%3E`
    const refToName = (ref: string) => decodeURIComponent(ref.replace(/^#\/definitions\//, ''));

    const generator = TJS.buildGenerator(program, {
        required: true,
        defaultProps: true,
        noExtraProps: false,
    })!;

    const signatures = functionSignatures(program);

    const { definitions } = generator.getSchemaForSymbols(generator.getMainFileSymbols(program), true);

    fs.writeFileSync(path.resolve(__dirname, 'types.json'), JSON.stringify(definitions, null, 2));

    const nextTypes: TypeMeta[] = [];

    const cleanUpDefinitionEnums = (def: TJS.Definition): number[] | string[] | undefined => {
        // IF all enums are numerical, fix numerical sorting
        if (def.enum?.every((e) => typeof e === 'number')) {
            def.enum.sort((a, b) => a - b);
            return def.enum;
        }

        const defEnum = def.enum?.flatMap((e) => (typeof e === 'string' ? e : e?.toString() || []));
        if (!defEnum || !defEnum.length) return undefined;

        if (defEnum.some((e) => ENUM_SIZE_ORDER.includes(e)))
            defEnum.sort((a, b) => ENUM_SIZE_ORDER.indexOf(a) - ENUM_SIZE_ORDER.indexOf(b));

        return defEnum;
    };

    /** `string & {}` or `number & {}`: the type it widens to, or undefined for any other definition. */
    const widenedHint = (def: TJS.Definition): string | undefined => {
        const parts = def.allOf?.filter((part): part is TJS.Definition => typeof part === 'object');
        if (parts?.length !== 2) return undefined;
        const empty = parts.find((part) => part.type === 'object' && !Object.keys(part.properties ?? {}).length);
        const widened = parts.find((part) => part !== empty && typeof part.type === 'string' && !part.enum);
        return empty && widened ? (widened.type as string) : undefined;
    };

    const typeName = (def: TJS.Definition): string => {
        if (def.$ref) return refToName(def.$ref);
        if (def.type === 'array' && def.items && typeof def.items === 'object' && !Array.isArray(def.items)) {
            const item = typeName(def.items);
            return item.includes(' ') ? `(${item})[]` : `${item}[]`;
        }
        if (Array.isArray(def.type)) return def.type.join(' | ');
        if (def.allOf) {
            return def.allOf.flatMap((part) => (typeof part === 'object' ? typeName(part) : [])).join(' & ');
        }
        return def.type ?? 'unknown';
    };

    /**
     * Reads a union the generator leaves as `anyOf`, such as `SizingPixels | SizingPixels[]` or
     * `CSSProperties['alignItems']`. Its literal members become the options, the same as a plain literal union, and
     * every other member is named in the type. An array of literals takes the options of one literal.
     *
     * Csstype and React's `AriaRole` add `string & {}` to their keyword unions only so editors keep suggesting the
     * keywords while accepting any string. Next to literals it is read as that hint, not as "any string", so the docs
     * and the MCP validator list and check the keywords. A member that intersects another member (`A | (A & B)`, as in
     * `style`) adds nothing to the description and is left out.
     */
    const describeUnion = (members: TJS.DefinitionOrBoolean[]): Pick<TypeProperty, 'options' | 'type'> => {
        const definitionsOnly = members.filter((member): member is TJS.Definition => typeof member === 'object');
        const literals = new Set<boolean | number | string>();
        const names: string[] = [];
        const hints: string[] = [];
        const intersections: TJS.Definition[] = [];

        for (const member of definitionsOnly) {
            const referenced =
                member.$ref && definitions?.[typeName(member)] && typeof definitions[typeName(member)] === 'object'
                    ? (definitions[typeName(member)] as TJS.Definition)
                    : undefined;
            const item =
                member.type === 'array' &&
                member.items &&
                typeof member.items === 'object' &&
                !Array.isArray(member.items)
                    ? member.items
                    : undefined;
            const values = member.enum ?? referenced?.enum ?? item?.enum;
            const hint = widenedHint(member);

            if (values) {
                for (const value of values) if (value !== null && typeof value !== 'object') literals.add(value);
            } else if (hint) hints.push(hint);
            else if (member.allOf) intersections.push(member);
            else if (Array.isArray(member.type)) names.push(...member.type);
            else names.push(typeName(member));
        }

        for (const intersection of intersections) {
            const parts = intersection.allOf!.flatMap((part) => (typeof part === 'object' ? typeName(part) : []));
            if (!parts.some((part) => names.includes(part))) names.push(typeName(intersection));
        }

        const options = literals.size ? cleanUpDefinitionEnums({ enum: [...literals] }) : undefined;
        // A widening hint stands for its type only when there are no literals for it to keep suggesting.
        if (!options) names.push(...hints);
        const unique = names.filter((name, index) => names.indexOf(name) === index);

        if (!options) return { type: unique.join(' | ') || undefined };
        if (!unique.length) return { type: options.map((option) => option.toString()), options };

        return {
            type: [...options.map((option) => `'${option}'`), ...unique].join(' | '),
            // A plain string member accepts any value, so there is no closed set to check.
            options: unique.includes('string') ? undefined : options,
        };
    };

    const defineProperty = (
        name: string,
        definition: TJS.Definition,
        required: string[],
        context: {
            componentFile: ComponentFile | null;
            parent: string;
        },
    ): TypeProperty | undefined => {
        // The generator keeps a prop's description and @default but drops custom tags (@example, @exampleType,
        // @options), so they are read back from the JSDoc that carries the same description. A prop merged in from
        // another component's type (TextareaField's props from Textarea) has that JSDoc in the other component's file,
        // so every component file is searched after the type's own.
        const descriptionId = definition.description ? kebabCase(definition.description) : undefined;
        const jsDoc = descriptionId
            ? (context.componentFile?.jsDocs?.find(({ id }) => id === descriptionId) ??
              componentFiles.flatMap((file) => file.jsDocs ?? []).find(({ id }) => id === descriptionId))
            : undefined;

        // A JSDoc @type keeps its braces. A braced union, such as `{'off' | 'on' | string}`, is the short list of common
        // values a prop with a huge union shows instead (autoComplete), so the braces go; an object type keeps them.
        const type = definition.type?.toString().replace(/^\{([^:]*\|[^:]*)\}$/, '$1');

        const arrayType = type?.match(/Array<(.+)>/)?.[1];

        const next: TypeProperty = {
            name,
            required: required?.includes(name),
            ...splitMoreInfo(jsDoc?.description || definition.description),
            default: definition.default === 'undefined' ? undefined : definition.default,
            type,
            exampleType: jsDoc?.exampleType,
            minimum: definition.minimum,
            maximum: definition.maximum,
            options: jsDoc?.options?.split(',').map((o) => o.trim()),
            example: jsDoc?.example,
            arrayType,
        };

        if (next.name.match(/^on[A-Z]/)) next.type = 'function';

        const defEnum = cleanUpDefinitionEnums(definition);

        if (defEnum) {
            next.type = defEnum?.map((e) => e?.toString());
            next.options = defEnum;
        }

        if (definition.$ref) {
            next.type = refToName(definition.$ref);

            if (definitions && definitions[next.type] && typeof definitions[next.type] !== 'boolean') {
                next.options = cleanUpDefinitionEnums(definitions[next.type] as TJS.Definition) || next.options;
            }
        }

        if (next.type === undefined && definition.anyOf) {
            const union = describeUnion(definition.anyOf);
            next.type = union.type;
            if (union.options) next.options = union.options;
        }

        next.signature = signatures.get(context.parent)?.get(name);
        // The schema calls a function an object.
        if (next.signature && (next.type === undefined || next.type === 'object')) next.type = 'function';

        return next;
    };

    if (definitions)
        Object.entries(definitions).forEach(([definitionName, definition]) => {
            if (typeof definition !== 'object') return;

            let componentFile: ComponentFile | null = null;
            // only care about ComponentProps
            if (definitionName.endsWith('Props')) {
                componentFile = componentFiles.find((f) => f.name === definitionName.replace(/Props$/, '')) || null;
            }

            const context = { componentFile, parent: definitionName };

            if (!definition?.properties && !definition?.allOf) return;

            if (['React', 'Omit<'].some((n) => definitionName.startsWith(n))) return;

            let properties: TypeProperty[] = [];

            if (definition.allOf) {
                properties = definition.allOf.flatMap((ofDefinition) => {
                    if (typeof ofDefinition !== 'object') return [];

                    if (ofDefinition.properties) {
                        return Object.entries(ofDefinition.properties).flatMap(([refName, refDefinition]) =>
                            typeof refDefinition !== 'object'
                                ? []
                                : defineProperty(refName, refDefinition, ofDefinition.required || [], context) || [],
                        );
                    }

                    if (!ofDefinition['$ref']) return [];

                    const reference = refToName(ofDefinition['$ref']);

                    const defReference = definitions[reference];

                    if (!defReference || typeof defReference === 'boolean') return [];

                    return Object.entries(defReference.properties || {}).flatMap(([refName, refDefinition]) => {
                        return typeof refDefinition !== 'object'
                            ? []
                            : defineProperty(refName, refDefinition, defReference.required || [], context) || [];
                    });
                });
            }

            if (definition.properties) {
                const props = definition.properties as Record<string, TJS.Definition>;
                const hasDescription = Object.values(props).some((p) => p.description);
                if (!hasDescription) {
                    // probably a type that is only used as a reference
                    // console.error(`${definitionName} has no description`);
                    return;
                }
                properties = Object.entries(props).flatMap(
                    ([propName, prop]) => defineProperty(propName, prop, definition.required || [], context) || [],
                );
            }

            nextTypes.push({
                file: componentFile?.filePath.split(srcDir)[1] || '',
                name: definitionName,
                properties,
                id: kebabCase(definitionName),
                description: definition.description,
                components: componentFile?.name ? [componentFile.name] : [],
            });
        });

    // we don't reference types that have names less than 3 characters long
    const nextTypeNames = nextTypes.flatMap((t) => (t.name.length > 3 ? t.name : []));

    nextTypes.forEach((nextType) => {
        const references = nextType.properties
            ?.flatMap((prop) =>
                nextTypeNames.filter((name) => prop.description?.includes(name) || prop.type?.includes(name)),
            )
            ?.filter((name, index, arr) => arr.indexOf(name) === index);

        if (!references || references.length === 0) return;

        nextType.references = references;

        if (!nextType.components || nextType.components.length === 0) return;

        nextTypes
            .filter((t) => references.includes(t.name))
            .forEach((t) => {
                t.components = t.components || [];
                t.components.push(...nextType.components!);
            });
    });

    const duplicateIds = nextTypes.flatMap((t) => t.id).filter((id, index, arr) => arr.indexOf(id) !== index);

    if (duplicateIds.length > 0) {
        console.error(`Duplicate IDs found: ${duplicateIds.join(', ')}`);
        console.error('Please fix the IDs in the components.');
        process.exit(1);
    }

    return nextTypes;
}

let componentsMeta: ComponentMeta[] = [];
async function createMeta() {
    componentsMeta = componentFiles
        .flatMap((component) => generateComponentMeta(component) || [])
        // filter out dependencies that aren't components
        .map((m, _, arr): ComponentMeta => {
            return {
                ...m,
                dependencies: m.dependencies?.filter((d) => arr.find((c) => c.name === d)),
            };
        });

    for (const component of componentsMeta) {
        const file = componentFiles.find((f) => f.name === component.name);
        if (file) component.spec = await loadSpec(file.dir, component.name);
    }

    // A generated field wrapper (OTPInputField) is ptrn only when the control it wraps (OTPInput) is, and is like the same
    // USWDS components. One wrapping a USWDS component (InputField) shares its USWDS page.
    for (const component of componentsMeta) {
        if (!component.generated || !component.name.endsWith('Field')) continue;
        const control = componentsMeta.find((c) => `${c.name}Field` === component.name);
        if (control?.uswds && !component.uswds) component.uswds = control.uswds;
        if (!control?.ptrnOnly) continue;
        component.ptrnOnly = true;
        if (control.uswdsSimilar) component.uswdsSimilar = control.uswdsSimilar;
    }

    componentsMeta.sort((a, b) => a.name.localeCompare(b.name));

    const hookFiles = fs.readdirSync(hooksDir).flatMap((f) => {
        if (!f.endsWith('.tsx') && !f.endsWith('.ts')) return [];

        const filePath = path.resolve(hooksDir, f);

        return filePath;
    });

    const metaComponentNames: string[] = componentsMeta.map((m) => m.name);

    const utilitiesMeta: UtilityMeta[] = [];
    for (const hookFile of hookFiles) {
        const elementMeta = await generateUtilityMeta(hookFile);
        if (elementMeta) utilitiesMeta.push(elementMeta);
    }
    utilitiesMeta.sort((a, b) => a.name.localeCompare(b.name));

    const typesMeta = generateTypes();
    typesMeta.sort((a, b) => a.name.localeCompare(b.name));

    const componentImport = (name: string) =>
        `${name}: React.lazy(() => import('@ptrn/react/${name}').then((module) => ({ default: module.${name} })))`;

    const uiVersion = (
        JSON.parse(fs.readFileSync(path.resolve(rootPath, 'package.json'), 'utf-8')) as { version: string }
    ).version;

    console.info(`${ORANGE}${mode} meta build.${RESET}`);

    const metaJsonPath = path.join(outDirectory, 'data.json');

    fs.writeFileSync(
        metaJsonPath,
        JSON.stringify(
            {
                VERSION: uiVersion,
                UI_HASH: uiHash,
                BUILD: build,
                MODE: mode,
                componentsMeta,
                utilitiesMeta,
                typesMeta,
            },
            null,
            2,
        ),
    );

    const metaFilePath = path.join(outDirectory, 'index.ts');

    fs.writeFileSync(
        metaFilePath,
        [
            target === 'local'
                ? `import meta from './data.json';`
                : `import React from 'react';\nimport meta from 'src/meta/data.json';\n\n`,
            `export const componentsMeta = meta.componentsMeta as ComponentMeta[];
export const utilitiesMeta = meta.utilitiesMeta as UtilityMeta[];
export const typesMeta = meta.typesMeta as TypeMeta[];
export const MODE = meta.MODE as 'development' | 'production' | 'test';
export const UI_HASH = meta.UI_HASH as string;
export const VERSION = meta.VERSION as string;
export const BUILD = meta.BUILD as string;`,

            fs.readFileSync(path.resolve(__dirname, './src/types/meta.ts'), { encoding: 'utf-8' }),

            `export type MetaComponentName = '${metaComponentNames.join("' | '")}';`,

            target === 'local'
                ? ''
                : `export const components: Partial<Record<MetaComponentName, React.LazyExoticComponent<any>>> = {${metaComponentNames.map(componentImport).join(',')}\n};`,
        ].join('\n\n'),
    );

    pretty(metaFilePath);

    console.info('Create meta complete.');

    return {
        componentsMeta,
        utilitiesMeta,
        typesMeta,
    };
}

function createExamples() {
    if (target === 'local') return;

    const examplesFilePath = path.join(outDirectory, 'examples.ts');

    const componentsWithExamples = componentFiles.filter(({ name }) =>
        fs.existsSync(path.resolve(__dirname, `src/components/${name}/${name}Example.tsx`)),
    );

    fs.writeFileSync(
        examplesFilePath,
        `${componentsWithExamples
            .map(({ name }) => `import { ${name}Example as ${name} } from '@ptrn/react/${name}/${name}Example';`)
            .join('\n')}
import { ComponentExample, ComponentExampleFn } from '@ptrn/react/utils/demo';
import { MetaComponentName } from 'src/meta';

export const examples: Partial<Record<MetaComponentName, ComponentExample<any> | ComponentExampleFn<any>>> = {
${componentsWithExamples.map(({ name }) => `    ${name},`).join('\n')}
}`,
    );

    pretty(examplesFilePath);
}

async function main() {
    console.log(`${BLUE}Building ptrn UI meta...${RESET}`);

    await createMeta();

    createExamples();

    console.log(`${GREEN}ptrn UI meta build completed successfully${RESET}`);
    process.exit(0);
}

main();
