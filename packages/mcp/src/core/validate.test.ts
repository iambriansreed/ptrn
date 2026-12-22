import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { fixture } from './fixture.js';
import type { Catalog } from './types.js';
import { MAX_ISSUES, validateCode } from './validate.js';

const catalog: Catalog = {
    ...fixture,
    components: [
        ...fixture.components,
        {
            name: 'Link',
            slug: 'link',
            phase: 'Stable',
            description: 'A link.',
            import: '@ptrn/react/Link',
            dependencies: [],
            props: [{ name: 'href', required: true, description: 'Where to.', type: 'string' }],
        },
        {
            name: 'Prose',
            slug: 'prose',
            phase: 'Stable',
            description: 'Styles plain HTML content.',
            import: '@ptrn/react/Prose',
            dependencies: [],
            props: [],
        },
    ],
};

function rules(code: string) {
    return validateCode(catalog, code).issues.map((i) => i.rule);
}

describe('validateCode: clean code', () => {
    test('accepts valid ptrn code', () => {
        const result = validateCode(
            catalog,
            `import { Button } from '@ptrn/react/Button';
import { SvgPerson } from '@ptrn/icons/Person';

export function Save() {
    return <Button label="Save" variant="primary" id="save" data-testid="x" aria-label="Save" onClick={() => {}} />;
}`,
        );
        assert.deepEqual(result.issues, []);
        assert.equal(result.ok, true);
        assert.equal(result.version, '1.2.3');
    });

    test('accepts a bare snippet with no imports for non-ptrn elements', () => {
        assert.deepEqual(rules('<div><span>hi</span></div>'), []);
    });
});

describe('validateCode: imports', () => {
    test('flags a component path that does not exist', () => {
        const [issue] = validateCode(catalog, `import { Sidebar } from '@ptrn/react/Sidebar';`).issues;
        assert.equal(issue.rule, 'unknown-import');
        assert.equal(issue.severity, 'error');
    });

    test('suggests the closest component for a typo', () => {
        const [issue] = validateCode(catalog, `import { Button } from '@ptrn/react/Buton';`).issues;
        assert.match(issue.fix ?? '', /Button/);
    });

    // Docs examples copied from the library's source used its internal alias, which no app can resolve.
    test("flags the library's internal -/ alias and names the public path", () => {
        const { issues } = validateCode(
            catalog,
            `import { Button } from '-/components/Button';\nimport { useId } from '-/hooks/useId';\n<Button label="Save" />`,
        );
        assert.deepEqual(
            issues.map((i) => [i.rule, i.fix]),
            [
                ['unknown-import', "Import from '@ptrn/react/Button' instead."],
                ['unknown-import', "Import from '@ptrn/react/hooks/useId' instead."],
            ],
        );
    });

    test('still checks the props of a component imported through the alias', () => {
        assert.deepEqual(rules(`import { Button } from '-/components/Button';\n<Button />`), [
            'unknown-import',
            'missing-required-prop',
        ]);
    });

    test('does not flag lowercase paths such as hooks and utilities', () => {
        assert.deepEqual(rules(`import { useThing } from '@ptrn/react/hooks/useThing';`), []);
    });

    test('flags an import from the package root', () => {
        assert.deepEqual(rules(`import { Button } from '@ptrn/react';`), ['unknown-import']);
    });

    test('flags an icon that does not exist and suggests one', () => {
        const [issue] = validateCode(catalog, `import { SvgPersn } from '@ptrn/icons/Persn';`).issues;
        assert.equal(issue.rule, 'unknown-icon');
        assert.match(issue.fix ?? '', /Person/);
    });

    test('flags an icon imported without its Svg prefix', () => {
        const [issue] = validateCode(catalog, `import { Person } from '@ptrn/icons/Person';`).issues;
        assert.equal(issue.rule, 'wrong-icon-export');
        assert.match(issue.fix ?? '', /SvgPerson/);
    });

    test('flags a ptrn component used without importing it', () => {
        const [issue] = validateCode(catalog, `const a = <Button label="x" />;`).issues;
        assert.equal(issue.rule, 'missing-import');
        assert.match(issue.fix ?? '', /import \{ Button \} from '@ptrn\/react\/Button'/);
    });
});

describe('validateCode: props', () => {
    const imp = `import { Button } from '@ptrn/react/Button';\n`;

    test('flags a prop the component does not have', () => {
        const [issue] = validateCode(catalog, `${imp}const a = <Button label="x" colour="red" />;`).issues;
        assert.equal(issue.rule, 'unknown-prop');
        assert.equal(issue.severity, 'warning');
    });

    describe('on a component that passes native attributes to its element', () => {
        const onElement = (element: string | undefined): Catalog => ({
            ...catalog,
            components: catalog.components.map((c) => (c.name === 'Button' ? { ...c, element } : c)),
        });
        const check = (element: string | undefined, code: string) =>
            validateCode(onElement(element), `${imp}${code}`).issues.map((i) => `${i.rule}: ${i.message}`);

        // A submit button was flagged as `Button has no prop "type"`, though Button passes it on to its <button>.
        test("accepts that element's own attributes and the global ones", () => {
            assert.deepEqual(
                check('button', `const a = <Button label="x" type="submit" form="f" name="go" hidden lang="en" />;`),
                [],
            );
        });

        test('still flags an attribute that element does not have', () => {
            assert.deepEqual(check('button', `const a = <Button label="x" href="/" />;`), [
                'unknown-prop: Button has no prop "href".',
            ]);
        });

        test('still flags native attributes when the catalog does not name the element', () => {
            assert.deepEqual(check(undefined, `const a = <Button label="x" type="submit" />;`), [
                'unknown-prop: Button has no prop "type".',
            ]);
        });
    });

    test('flags a value outside the allowed set and lists the allowed values', () => {
        const [issue] = validateCode(catalog, `${imp}const a = <Button label="x" variant="huge" />;`).issues;
        assert.equal(issue.rule, 'invalid-prop-value');
        assert.equal(issue.severity, 'error');
        assert.match(issue.message, /primary/);
        assert.match(issue.message, /secondary/);
    });

    test('flags a missing required prop', () => {
        assert.deepEqual(rules(`${imp}const a = <Button />;`), ['missing-required-prop']);
    });

    // A spread may supply the prop, so absence proves nothing.
    test('does not flag a missing required prop when props are spread', () => {
        assert.deepEqual(rules(`${imp}const a = <Button {...props} />;`), []);
    });

    test('checks props through an import alias', () => {
        assert.deepEqual(
            rules(`import { Button as Btn } from '@ptrn/react/Button';\nconst a = <Btn label="x" variant="huge" />;`),
            ['invalid-prop-value'],
        );
    });

    test('does not check the value of a dynamic expression', () => {
        assert.deepEqual(rules(`${imp}const a = <Button label="x" variant={pick()} />;`), []);
    });

    test('counts JSX children as the children prop', () => {
        const withChildren: Catalog = {
            ...catalog,
            components: [
                {
                    name: 'Modal',
                    slug: 'modal',
                    phase: 'Stable',
                    description: '',
                    import: '@ptrn/react/Modal',
                    dependencies: [],
                    props: [{ name: 'children', required: true, description: '', type: 'ReactNode' }],
                },
            ],
        };
        const code = `import { Modal } from '@ptrn/react/Modal';\nconst a = <Modal>hi</Modal>;`;
        assert.deepEqual(validateCode(withChildren, code).issues, []);
    });
});

describe('validateCode: tokens', () => {
    test('flags a hardcoded hex color and names the matching token', () => {
        const [issue] = validateCode(catalog, `const s = { color: '#FFF' };`).issues;
        assert.equal(issue.rule, 'hardcoded-color');
        assert.match(issue.fix ?? '', /var\(--usa-color-white\)/);
    });

    test('flags a color inside a CSS string', () => {
        assert.deepEqual(rules('const c = `border: 1px solid #ccc`;'), ['hardcoded-color']);
    });

    test('does not treat an in-page anchor as a color', () => {
        assert.deepEqual(rules(`const a = <Link href="#bad" />;\nimport { Link } from '@ptrn/react/Link';`), []);
    });

    test('flags hardcoded spacing that has a token', () => {
        const [issue] = validateCode(catalog, `const s = <div style={{ padding: 16 }} />;`).issues;
        assert.equal(issue.rule, 'hardcoded-spacing');
        assert.match(issue.fix ?? '', /var\(--usa-spacing-2\)/);
    });

    test('flags spacing written as a px string', () => {
        assert.deepEqual(rules(`const s = <div style={{ gap: '8px' }} />;`), ['hardcoded-spacing']);
    });

    test('leaves spacing that has no matching token alone', () => {
        assert.deepEqual(rules(`const s = <div style={{ padding: 10 }} />;`), []);
    });

    // A token that does not exist resolves to nothing, so the browser drops the whole declaration and nothing says why.
    test('flags a ptrn token that does not exist and suggests the closest one', () => {
        const [issue] = validateCode(catalog, `const s = { color: 'var(--theme-color-inc)' };`).issues;
        assert.equal(issue.rule, 'unknown-token');
        assert.equal(issue.severity, 'error');
        assert.match(issue.message, /--theme-color-inc/);
        assert.match(issue.fix ?? '', /--theme-color-ink/);
    });

    test("points a color family's bare name at its -medium step", () => {
        const withPrimary: Catalog = {
            ...catalog,
            tokens: [
                ...catalog.tokens,
                { name: '--theme-color-primary-dark', kind: 'color', value: '#1a4480', description: '' },
                { name: '--theme-color-primary-medium', kind: 'color', value: '#005ea2', description: '' },
            ],
        };
        const [issue] = validateCode(withPrimary, `const s = { color: 'var(--theme-color-primary)' };`).issues;
        assert.match(issue.fix ?? '', /--theme-color-primary-medium/);
    });

    test("leaves the app's own custom properties alone", () => {
        assert.deepEqual(rules(`const s = { gap: 'var(--app-gap)', color: 'var(--theme-color-ink)' };`), []);
    });

    test('accepts a ptrn-prefixed name the file declares itself', () => {
        assert.deepEqual(rules(`const s = { '--theme-local': 'red', color: 'var(--theme-local)' };`), []);
    });
});

describe('validateCode: stylesheets', () => {
    const css = (code: string) => validateCode(catalog, code, { language: 'css' }).issues;

    // validate_code read TSX only, so a stylesheet came back as syntax errors and a wrong token name passed unseen.
    test('checks a stylesheet instead of parsing it as TSX', () => {
        assert.deepEqual(css(`.card {\n  color: var(--theme-color-ink);\n  padding: var(--usa-spacing-2);\n}`), []);
    });

    test('reports an unknown token at its line and column', () => {
        const [issue] = css(`.card {\n  color: var(--theme-color-inc);\n}`);
        assert.equal(issue.rule, 'unknown-token');
        assert.equal(issue.line, 2);
        assert.equal(issue.column, 10);
    });

    test('accepts a custom property the stylesheet declares itself', () => {
        assert.deepEqual(css(`:root { --theme-gutter: 4px; }\n.a { margin: var(--theme-gutter); }`), []);
    });

    test('flags hardcoded colors and spacing that has a token', () => {
        assert.deepEqual(
            css(`.a {\n  color: #fff;\n  padding: 16px;\n}`).map((i) => `${i.rule} ${i.line}`),
            ['hardcoded-color 2', 'hardcoded-spacing 3'],
        );
    });
});

describe('validateCode: raw HTML', () => {
    test('flags a raw element that has a ptrn component', () => {
        const [issue] = validateCode(catalog, `const a = <button>Save</button>;`).issues;
        assert.equal(issue.rule, 'raw-html');
        assert.match(issue.fix ?? '', /Button/);
    });

    test('flags a raw anchor and points at Link', () => {
        const [issue] = validateCode(catalog, `const a = <a href="/x">x</a>;`).issues;
        assert.match(issue.fix ?? '', /Link/);
    });

    test('does not flag raw elements inside Prose, which styles plain HTML', () => {
        const code = `import { Prose } from '@ptrn/react/Prose';\nconst a = <Prose><table><tbody><tr><td><a href="/fees">Fees</a></td></tr></tbody></table></Prose>;\nconst b = <a href="/x">x</a>;`;
        assert.deepEqual(
            validateCode(catalog, code).issues.map((i) => `${i.rule} ${i.line}`),
            ['raw-html 3'],
        );
    });

    test('does not flag an element with no ptrn equivalent in the catalog', () => {
        assert.deepEqual(rules(`const a = <hr />;`), []);
    });
});

describe('validateCode: robustness', () => {
    test('reports a syntax error as an issue instead of throwing', () => {
        const result = validateCode(catalog, `const a = <Button label=>;`);
        assert.equal(result.ok, false);
        assert.equal(result.issues[0].rule, 'syntax');
    });

    test('reports 1-based line and column', () => {
        const [issue] = validateCode(catalog, `\n\n  const a = <button>x</button>;`).issues;
        assert.equal(issue.line, 3);
        assert.equal(issue.column, 13);
    });

    test('handles empty input', () => {
        assert.equal(validateCode(catalog, '').ok, true);
    });
});

describe('validateCode: positions and the issue cap', () => {
    const css = (code: string) => validateCode(catalog, code, { language: 'css' });

    test('places issues on the first line, after blank lines and on the last line', () => {
        const result = css('a { color: #123456; }\n\n\nb { color: #654321; }\nc { color: #abcdef; }');
        assert.deepEqual(
            result.issues.map(({ line, column }) => [line, column]),
            [
                [1, 12],
                [4, 12],
                [5, 12],
            ],
        );
    });

    test('places an issue at the very start of a line and of the file', () => {
        const result = validateCode(catalog, 'import X from "@ptrn/react/Nope";\nimport Y from "@ptrn/react/Nada";');
        assert.deepEqual(
            result.issues.map(({ line, column }) => [line, column]),
            [
                [1, 1],
                [2, 1],
            ],
        );
    });

    test('lists no more than the cap, in file order, and says how many there were', () => {
        const lines = Array.from({ length: MAX_ISSUES + 50 }, () => 'a { color: #123456; }');
        const result = css(lines.join('\n'));
        assert.equal(result.issues.length, MAX_ISSUES);
        assert.equal(result.total, MAX_ISSUES + 50);
        assert.equal(result.truncated, true);
        assert.equal(result.issues[0].line, 1);
        assert.equal(result.issues.at(-1)?.line, MAX_ISSUES);
        assert.equal(result.ok, true);
    });

    test('still fails on an error past the cap', () => {
        const lines = Array.from({ length: MAX_ISSUES }, () => 'a { color: #123456; }');
        const result = css([...lines, 'b { color: var(--theme-nope); }'].join('\n'));
        assert.equal(result.truncated, true);
        assert.ok(result.issues.every((i) => i.severity === 'warning'));
        assert.equal(result.ok, false);
    });

    test('leaves total and truncated out at or under the cap', () => {
        const lines = Array.from({ length: MAX_ISSUES }, () => 'a { color: #123456; }');
        const result = css(lines.join('\n'));
        assert.equal(result.issues.length, MAX_ISSUES);
        assert.equal('total' in result, false);
        assert.equal('truncated' in result, false);
    });
});
