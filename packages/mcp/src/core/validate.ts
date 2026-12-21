import ts from 'typescript';

import { closest } from './search.js';
import type { Catalog, Component, Token } from './types.js';

/**
 * Every rule `validate_code` reports, with its severity and what it checks. The validator takes each issue's severity
 * from here, and DESIGN.md and llms.txt list the rules from here, so the published rules are the enforced ones.
 */
export const RULES = {
    syntax: {
        severity: 'error',
        description: 'The code does not parse as TSX. Stylesheets are checked without parsing.',
    },
    'unknown-import': {
        severity: 'error',
        description:
            "An import that does not resolve: the `@ptrn/react` package root, a component path that is not a component, or the library's internal `-/` alias.",
    },
    'unknown-icon': {
        severity: 'error',
        description: 'An `@ptrn/icons/<Name>` import of an icon that does not exist.',
    },
    'wrong-icon-export': {
        severity: 'error',
        description: 'An icon imported under any name but its `Svg` export: `SvgPerson` from `@ptrn/icons/Person`.',
    },
    'missing-import': { severity: 'error', description: 'A ptrn component used without importing it.' },
    'unknown-prop': { severity: 'warning', description: 'A prop the component does not have.' },
    'invalid-prop-value': { severity: 'error', description: "A literal value outside a prop's allowed set." },
    'missing-required-prop': { severity: 'error', description: 'A required prop left out.' },
    'raw-html': {
        severity: 'warning',
        description: 'A raw HTML element that has a ptrn component: `<button>` for `Button`, `<a>` for `Link`.',
    },
    'hardcoded-color': {
        severity: 'warning',
        description:
            'A hex, `rgb()` or `hsl()` color, which breaks theming and dark mode. Use a `--theme-color-*` token.',
    },
    'unknown-token': {
        severity: 'error',
        description:
            "A `var()` of a ptrn custom property (`--theme-*`, `--usa-*`, `--component-*`, `--z-index-*` and the like) that does not exist, so the browser drops the declaration. Custom properties of other names are the app's own and are not checked.",
    },
    'hardcoded-spacing': {
        severity: 'warning',
        description: 'A pixel padding, margin or gap that has a `--usa-spacing-*` token.',
    },
} as const satisfies Record<string, { severity: 'error' | 'warning'; description: string }>;

export type Rule = keyof typeof RULES;

export type Issue = {
    rule: Rule;
    severity: 'error' | 'warning';
    /** 1-based. */
    line: number;
    /** 1-based. */
    column: number;
    message: string;
    fix?: string;
};

export type ValidationResult = {
    version: string;
    ok: boolean;
    issues: Issue[];
    /** How many issues were found, when more than `MAX_ISSUES` were and only the first are listed. */
    total?: number;
    /** `true` when `issues` stops at `MAX_ISSUES`. Fix those and validate again to see the rest. */
    truncated?: boolean;
};

/** The most issues one result lists, so a pathological file cannot produce an unbounded response. */
export const MAX_ISSUES = 200;

export type ValidateOptions = {
    /** `css` checks a stylesheet (CSS or SCSS): token names, colors and spacing. Default `tsx`. */
    language?: 'css' | 'tsx';
};

/** Attributes that pass straight through to the DOM element, so they are not listed as component props. */
const PASSTHROUGH = new Set(['key', 'ref', 'style', 'className', 'class', 'id', 'role', 'title', 'tabIndex', 'slot']);
/**
 * HTML attributes a component passes on to its element when the catalog names that element (`element`), as React spells
 * them: the global ones, then each element's own. A component without `element` gets none of these, since its catalog
 * predates the field or it does not pass attributes on.
 */
const GLOBAL_ATTRIBUTES = [
    'accessKey',
    'autoCapitalize',
    'autoFocus',
    'contentEditable',
    'dir',
    'draggable',
    'enterKeyHint',
    'hidden',
    'inert',
    'inputMode',
    'lang',
    'nonce',
    'popover',
    'spellCheck',
    'translate',
];
const ELEMENT_ATTRIBUTES: Record<string, readonly string[]> = {
    a: ['download', 'href', 'hrefLang', 'ping', 'referrerPolicy', 'rel', 'target', 'type'],
    button: [
        'disabled',
        'form',
        'formAction',
        'formEncType',
        'formMethod',
        'formNoValidate',
        'formTarget',
        'name',
        'popoverTarget',
        'popoverTargetAction',
        'type',
        'value',
    ],
    img: [
        'alt',
        'crossOrigin',
        'decoding',
        'fetchPriority',
        'height',
        'loading',
        'referrerPolicy',
        'sizes',
        'src',
        'srcSet',
        'useMap',
        'width',
    ],
    input: [
        'accept',
        'autoComplete',
        'capture',
        'checked',
        'defaultChecked',
        'defaultValue',
        'disabled',
        'form',
        'list',
        'max',
        'maxLength',
        'min',
        'minLength',
        'multiple',
        'name',
        'pattern',
        'placeholder',
        'readOnly',
        'required',
        'size',
        'step',
        'type',
        'value',
    ],
};

function isNativeAttribute(element: string | undefined, name: string) {
    if (!element) return false;
    return GLOBAL_ATTRIBUTES.includes(name) || (ELEMENT_ATTRIBUTES[element]?.includes(name) ?? false);
}

/** Attributes whose string value is not styling, so `href="#bad"` is not read as a color. */
const NON_STYLE_ATTRIBUTES = new Set(['href', 'to', 'id', 'htmlFor', 'for', 'src', 'name', 'key']);
const NON_ICON_PATHS = new Set(['SvgIcon', 'meta', 'index']);
const HEX = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b/gi;
const FUNCTIONAL_COLOR = /\b(?:rgba?|hsla?)\(/gi;
const SPACING_PROPERTY = /^(?:padding|margin)(?:[A-Z]\w*)?$|^(?:gap|rowGap|columnGap)$/;
/** Ptrn's own custom properties. A `var()` of any other name belongs to the app and is not checked. */
const PTRN_PROPERTY = /^--(?:usa|general-usa|spacing-usa|theme|component|z-index)-/;
const VAR_REFERENCE = /var\(\s*(--[\w-]+)/g;
/** A custom property the code declares itself: `--gap: 4px` in CSS, `'--gap': 4` in a style object. */
const PROPERTY_DECLARATION = /(--[\w-]+)['"]?\s*:/g;
/** A declaration in a stylesheet, for checking its value (not the selector) for colors. */
const CSS_DECLARATION = /([\w-]+)\s*:\s*([^;{}]+)/g;
const SPACING_IN_CSS = /\b(?:padding|margin|gap|row-gap|column-gap)(?:-[a-z]+)*\s*:\s*([^;'"`}]+)/gi;

const RAW_ELEMENTS: Record<string, string> = {
    button: 'Button',
    a: 'Link',
    hr: 'Divider',
    table: 'Table',
    textarea: 'Textarea',
    select: 'Select',
    progress: 'ProgressBar',
};

const RAW_INPUT_TYPES: Record<string, string> = {
    text: 'Input',
    email: 'Input',
    search: 'Input',
    url: 'Input',
    checkbox: 'Checkbox',
    radio: 'Radio',
    number: 'InputNumber',
    password: 'Password',
    tel: 'InputPhone',
    file: 'FileUpload',
    range: 'Slider',
};

/** `#abc` and `#aabbcc` compare equal. */
function normalizeHex(hex: string): string {
    const body = hex.slice(1).toLowerCase();
    return `#${body.length <= 4 ? [...body].map((c) => c + c).join('') : body}`;
}

/** A token value as a normalized hex color, for an opaque `#hex` or `rgb(r g b)` value. */
function tokenHex(value: string): string | undefined {
    if (value.startsWith('#')) return normalizeHex(value);
    const rgb = value.match(/^rgb\((\d+) (\d+) (\d+)\)$/);
    return rgb
        ? `#${rgb
              .slice(1)
              .map((n) => Number(n).toString(16).padStart(2, '0'))
              .join('')}`
        : undefined;
}

function attributeName(attribute: ts.JsxAttribute): string {
    return ts.isIdentifier(attribute.name) ? attribute.name.text : attribute.name.getText();
}

function literalValue(attribute: ts.JsxAttribute): string | undefined {
    const init = attribute.initializer;
    if (!init) return undefined;
    if (ts.isStringLiteral(init)) return init.text;
    if (ts.isJsxExpression(init) && init.expression && ts.isStringLiteralLike(init.expression)) {
        return init.expression.text;
    }
    return undefined;
}

export function validateCode(catalog: Catalog, code: string, options: ValidateOptions = {}): ValidationResult {
    const issues: Issue[] = [];
    const lineStarts = [0, ...[...code.matchAll(/\n/g)].map((m) => (m.index ?? 0) + 1)];
    let source: ts.SourceFile | undefined;

    const add = (node: ts.Node | number, rule: Rule, message: string, fix?: string) => {
        const position = typeof node === 'number' ? node : node.getStart(source);
        // The last line that starts at or before `position`, by binary search over the sorted line starts.
        let low = 0;
        let high = lineStarts.length - 1;
        while (low < high) {
            const middle = (low + high + 1) >> 1;
            if (lineStarts[middle] <= position) low = middle;
            else high = middle - 1;
        }
        const line = low;
        const issue: Issue = {
            rule,
            severity: RULES[rule].severity,
            line: line + 1,
            column: position - lineStarts[line] + 1,
            message,
        };
        if (fix) issue.fix = fix;
        issues.push(issue);
    };

    const finish = (): ValidationResult => {
        issues.sort((a, b) => a.line - b.line || a.column - b.column);
        const result: ValidationResult = {
            version: catalog.meta.version,
            // Every issue counts toward `ok`, including the ones past the cap.
            ok: !issues.some((i) => i.severity === 'error'),
            issues,
        };
        if (issues.length > MAX_ISSUES) {
            // Sorted first, so the listed issues are the first ones in the file.
            result.issues = issues.slice(0, MAX_ISSUES);
            result.total = issues.length;
            result.truncated = true;
        }
        return result;
    };

    const spacingTokens = catalog.tokens.filter((t) => t.kind === 'spacing');
    const colorTokens = catalog.tokens.filter((t) => tokenHex(t.value) !== undefined);
    const tokenNames = catalog.tokens.map((t) => t.name);
    const knownProperties = new Set([...tokenNames, ...[...code.matchAll(PROPERTY_DECLARATION)].map((m) => m[1])]);

    const spacingToken = (px: number): Token | undefined => spacingTokens.find((t) => t.value === `${px}px`);

    /** Each problem in a piece of CSS text (a stylesheet, or a string in TSX), at its index in that text. */
    const styleFindings = (text: string) => {
        const found: { index: number; rule: Rule; message: string; fix: string }[] = [];
        for (const match of text.matchAll(VAR_REFERENCE)) {
            const name = match[1];
            if (!PTRN_PROPERTY.test(name) || knownProperties.has(name)) continue;
            // Every color family's base step is -medium, and the bare name is the usual first guess.
            const suggestion = tokenNames.includes(`${name}-medium`)
                ? `${name}-medium`
                : closest(name, tokenNames, 1)[0];
            found.push({
                index: match.index ?? 0,
                rule: 'unknown-token',
                message: `${name} is not a ptrn token, so the browser drops this declaration.`,
                fix: suggestion ? `Did you mean var(${suggestion})?` : 'See get_tokens.',
            });
        }
        return found;
    };
    const colorFindings = (text: string) => {
        const found: { index: number; message: string; fix: string }[] = [];
        for (const match of text.matchAll(HEX)) {
            const wanted = normalizeHex(match[0]);
            const names = colorTokens
                .filter((t) => tokenHex(t.value) === wanted)
                .slice(0, 3)
                .map((t) => `var(${t.name})`);
            found.push({
                index: match.index ?? 0,
                message: `Hardcoded color ${match[0]} breaks theming and dark mode.`,
                fix: names.length > 0 ? `Use ${names.join(' or ')}.` : 'Use a --theme-color-* token. See get_tokens.',
            });
        }
        for (const match of text.matchAll(FUNCTIONAL_COLOR)) {
            found.push({
                index: match.index ?? 0,
                message: `Hardcoded ${match[0]}...) color breaks theming and dark mode.`,
                fix: 'Use a --theme-color-* token. See get_tokens.',
            });
        }
        return found;
    };
    const spacingFindings = (text: string) => {
        const found: { index: number; written: string; token: Token }[] = [];
        for (const match of text.matchAll(SPACING_IN_CSS)) {
            const valueStart = (match.index ?? 0) + match[0].length - match[1].length;
            for (const px of match[1].matchAll(/(\d+(?:\.\d+)?)px/g)) {
                const token = spacingToken(Number(px[1]));
                if (token) found.push({ index: valueStart + (px.index ?? 0), written: px[0], token });
            }
        }
        return found;
    };
    const spacingFix = (token: Token) => `Use var(${token.name}) (${token.value}).`;

    if (options.language === 'css') {
        // Comments are blanked to spaces, so positions still match the stylesheet as written.
        const css = code.replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ' '));
        for (const finding of styleFindings(css)) add(finding.index, finding.rule, finding.message, finding.fix);
        for (const declaration of css.matchAll(CSS_DECLARATION)) {
            const valueStart = (declaration.index ?? 0) + declaration[0].length - declaration[2].length;
            for (const finding of colorFindings(declaration[2])) {
                add(valueStart + finding.index, 'hardcoded-color', finding.message, finding.fix);
            }
        }
        for (const finding of spacingFindings(css)) {
            add(
                finding.index,
                'hardcoded-spacing',
                `Hardcoded spacing ${finding.written} has a token.`,
                spacingFix(finding.token),
            );
        }
        return finish();
    }

    source = ts.createSourceFile('input.tsx', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const syntaxErrors = (source as unknown as { parseDiagnostics: ts.Diagnostic[] }).parseDiagnostics;
    if (syntaxErrors.length > 0) {
        for (const diagnostic of syntaxErrors) {
            add(diagnostic.start ?? 0, 'syntax', ts.flattenDiagnosticMessageText(diagnostic.messageText, ' '));
        }
        return finish();
    }

    const components = new Map(catalog.components.map((c) => [c.name, c]));
    const iconNames = catalog.icons.map((i) => i.name);
    const icons = new Set(iconNames);
    /** Local name to the ptrn component it was imported as. */
    const bound = new Map<string, Component>();
    /** Every name the file declares itself, so a local `Button` is not reported as a missing import. */
    const declared = new Set<string>();
    const reportedMissing = new Set<string>();

    const checkImport = (node: ts.ImportDeclaration) => {
        if (!ts.isStringLiteral(node.moduleSpecifier)) return;
        const specifier = node.moduleSpecifier.text;
        const named = node.importClause?.namedBindings;
        const specifiers = named && ts.isNamedImports(named) ? named.elements : [];

        if (specifier.startsWith('-/')) {
            // `-/components/Button` is how @ptrn/react's own source imports its modules; an app has no such alias.
            const [, area = '', ...rest] = specifier.split('/');
            const target = `@ptrn/react/${area === 'components' ? rest.join('/') : [area, ...rest].join('/')}`;
            const component = area === 'components' ? components.get(rest[0] ?? '') : undefined;
            if (component) {
                for (const element of specifiers) {
                    if ((element.propertyName ?? element.name).text === component.name) {
                        bound.set(element.name.text, component);
                    }
                }
            }
            add(
                node,
                'unknown-import',
                `${specifier} is the alias @ptrn/react uses inside its own source. It does not resolve in an app.`,
                `Import from '${target}' instead.`,
            );
        } else if (specifier === '@ptrn/react') {
            add(
                node,
                'unknown-import',
                '@ptrn/react has no root export.',
                "Import each component from its own path, for example import { Button } from '@ptrn/react/Button'.",
            );
        } else if (specifier.startsWith('@ptrn/react/')) {
            const segment = specifier.slice('@ptrn/react/'.length).split('/')[0];
            const component = components.get(segment);
            if (component) {
                for (const element of specifiers) {
                    if ((element.propertyName ?? element.name).text === component.name) {
                        bound.set(element.name.text, component);
                    }
                }
            } else if (/^[A-Z]/.test(segment)) {
                const [suggestion] = closest(
                    segment,
                    catalog.components.map((c) => c.name),
                    1,
                );
                add(
                    node,
                    'unknown-import',
                    `There is no ptrn component at ${specifier}.`,
                    suggestion
                        ? `Did you mean '@ptrn/react/${suggestion}'?`
                        : 'Use search_components to find the right component.',
                );
            }
        } else if (specifier.startsWith('@ptrn/icons/')) {
            const segment = specifier.slice('@ptrn/icons/'.length).split('/')[0];
            if (NON_ICON_PATHS.has(segment)) return;
            if (icons.has(segment)) {
                for (const element of specifiers) {
                    const imported = (element.propertyName ?? element.name).text;
                    if (imported !== `Svg${segment}`) {
                        add(
                            element,
                            'wrong-icon-export',
                            `${specifier} exports Svg${segment}, not ${imported}.`,
                            `import { Svg${segment} } from '${specifier}';`,
                        );
                    }
                }
            } else {
                const [suggestion] = closest(segment, iconNames, 1);
                add(
                    node,
                    'unknown-icon',
                    `There is no icon named ${segment}.`,
                    suggestion
                        ? `Did you mean ${suggestion}? import { Svg${suggestion} } from '@ptrn/icons/${suggestion}';`
                        : 'Use search_icons to find an icon.',
                );
            }
        }
    };

    const collectDeclarations = (node: ts.Node) => {
        if (
            (ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node) || ts.isVariableDeclaration(node)) &&
            node.name &&
            ts.isIdentifier(node.name)
        ) {
            declared.add(node.name.text);
        }
        if (ts.isParameter(node) && ts.isIdentifier(node.name)) declared.add(node.name.text);
        if (ts.isImportDeclaration(node)) {
            const clause = node.importClause;
            if (clause?.name) declared.add(clause.name.text);
            const named = clause?.namedBindings;
            if (named && ts.isNamedImports(named)) for (const el of named.elements) declared.add(el.name.text);
            if (named && ts.isNamespaceImport(named)) declared.add(named.name.text);
        }
        ts.forEachChild(node, collectDeclarations);
    };

    const checkProps = (
        node: ts.JsxOpeningElement | ts.JsxSelfClosingElement,
        component: Component,
        hasChildren: boolean,
    ) => {
        const attributes = node.attributes.properties;
        const hasSpread = attributes.some((a) => ts.isJsxSpreadAttribute(a));
        const propsByName = new Map(component.props.map((p) => [p.name, p]));
        const given = new Set<string>();

        for (const attribute of attributes) {
            if (!ts.isJsxAttribute(attribute)) continue;
            const name = attributeName(attribute);
            given.add(name);
            const prop = propsByName.get(name);

            if (!prop) {
                const passthrough =
                    PASSTHROUGH.has(name) ||
                    isNativeAttribute(component.element, name) ||
                    name.startsWith('data-') ||
                    name.startsWith('aria-') ||
                    /^on[A-Z]/.test(name);
                if (passthrough || component.props.length === 0) continue;
                const [suggestion] = closest(
                    name,
                    component.props.map((p) => p.name),
                    1,
                );
                add(
                    attribute,
                    'unknown-prop',
                    `${component.name} has no prop "${name}".`,
                    suggestion
                        ? `Did you mean "${suggestion}"?`
                        : `Use get_component ${component.name} to see its props.`,
                );
                continue;
            }

            const value = literalValue(attribute);
            if (value !== undefined && prop.options && !prop.options.includes(value)) {
                add(
                    attribute,
                    'invalid-prop-value',
                    `${component.name} ${name} must be one of ${prop.options.map((o) => `'${o}'`).join(', ')}, not '${value}'.`,
                );
            }
        }

        if (hasSpread) return;
        for (const prop of component.props) {
            if (!prop.required || given.has(prop.name)) continue;
            if (prop.name === 'children' && hasChildren) continue;
            add(node, 'missing-required-prop', `${component.name} requires the "${prop.name}" prop.`);
        }
    };

    // Prose exists to style plain HTML (articles, CMS content, a fee table), so raw elements inside it are expected.
    const insideProse = (node: ts.Node) => {
        for (let current = node.parent; current; current = current.parent) {
            if (!ts.isJsxElement(current)) continue;
            const tagName = current.openingElement.tagName;
            if (!ts.isIdentifier(tagName)) continue;
            const component = bound.get(tagName.text) ?? components.get(tagName.text);
            if (component?.name === 'Prose') return true;
        }
        return false;
    };

    const checkRawElement = (node: ts.JsxOpeningElement | ts.JsxSelfClosingElement, tag: string) => {
        if (insideProse(node)) return;
        let target = RAW_ELEMENTS[tag];
        if (tag === 'input') {
            const type = node.attributes.properties.find(
                (a): a is ts.JsxAttribute => ts.isJsxAttribute(a) && attributeName(a) === 'type',
            );
            target = RAW_INPUT_TYPES[type ? (literalValue(type) ?? '') : 'text'];
        }
        if (!target || !components.has(target)) return;
        add(
            node,
            'raw-html',
            `<${tag}> has a ptrn equivalent.`,
            `Use <${target}> from '@ptrn/react/${target}'. Look it up with get_component.`,
        );
    };

    const checkString = (node: ts.Node, text: string) => {
        const parent = node.parent;
        if (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent) || ts.isLiteralTypeNode(parent)) return;
        if (ts.isJsxAttribute(parent)) {
            const name = attributeName(parent);
            if (NON_STYLE_ATTRIBUTES.has(name) || name.startsWith('aria-')) return;
        }

        for (const finding of styleFindings(text)) add(node, finding.rule, finding.message, finding.fix);
        for (const finding of colorFindings(text)) add(node, 'hardcoded-color', finding.message, finding.fix);
        for (const finding of spacingFindings(text)) reportSpacing(node, finding.written, finding.token);
    };

    function reportSpacing(node: ts.Node, written: string, token: Token) {
        add(node, 'hardcoded-spacing', `Hardcoded spacing ${written} has a token.`, spacingFix(token));
    }

    const checkSpacingProperty = (node: ts.PropertyAssignment) => {
        const key = ts.isIdentifier(node.name) ? node.name.text : ts.isStringLiteral(node.name) ? node.name.text : '';
        if (!SPACING_PROPERTY.test(key)) return;
        const value = node.initializer;
        if (ts.isNumericLiteral(value)) {
            const token = spacingToken(Number(value.text));
            if (token && Number(value.text) > 0) reportSpacing(value, `${value.text}px`, token);
        } else if (ts.isStringLiteralLike(value)) {
            for (const px of value.text.matchAll(/(\d+(?:\.\d+)?)px/g)) {
                const token = spacingToken(Number(px[1]));
                if (token) reportSpacing(value, px[0], token);
            }
        }
    };

    const visit = (node: ts.Node) => {
        if (ts.isImportDeclaration(node)) checkImport(node);

        if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
            if (ts.isIdentifier(node.tagName)) {
                const tag = node.tagName.text;
                let component = bound.get(tag);
                if (!component && components.has(tag) && !declared.has(tag)) {
                    component = components.get(tag);
                    if (!reportedMissing.has(tag)) {
                        reportedMissing.add(tag);
                        add(
                            node,
                            'missing-import',
                            `${tag} is not imported.`,
                            `import { ${tag} } from '@ptrn/react/${tag}';`,
                        );
                    }
                }
                if (component) {
                    const parent = node.parent;
                    const hasChildren =
                        ts.isJsxElement(parent) &&
                        parent.children.some((c) => !(ts.isJsxText(c) && c.containsOnlyTriviaWhiteSpaces));
                    checkProps(node, component, hasChildren);
                } else if (/^[a-z]/.test(tag)) {
                    checkRawElement(node, tag);
                }
            }
        }

        if (ts.isPropertyAssignment(node)) checkSpacingProperty(node);

        if (
            ts.isStringLiteralLike(node) ||
            ts.isTemplateHead(node) ||
            ts.isTemplateMiddle(node) ||
            ts.isTemplateTail(node)
        ) {
            checkString(node, node.text);
        }

        ts.forEachChild(node, visit);
    };

    collectDeclarations(source);
    visit(source);
    return finish();
}
