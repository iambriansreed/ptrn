/**
 * ESLint rule: a component demo may not use a native control (`<a>`, `<button>`, `<input>`, `<select>`, `<textarea>`)
 * where a ptrn component exists. Use `Button`/`ptrn-button`, `Link`/`ptrn-link`, `Input`/`ptrn-input`,
 * `Select`/`ptrn-select` or `Textarea`/`ptrn-textarea` instead.
 *
 * Why: the demos are the design system's showcase and the code people copy. A plain browser button next to a badge or a
 * tooltip looks broken and teaches the wrong markup.
 *
 * The rule checks JSX elements, and the HTML inside string and template literals (the Web Component usage samples and
 * the code samples shown with `Syntax`). Native `<form>`, `<label>` and `<option>` are not flagged: ptrn has no
 * replacement for them (`ptrn-form` sits inside a native form, `ptrn-combo-box` takes `<option>` children, and elements
 * without a `label` attribute are named with a `<label>`).
 *
 * A demo that has to show the native element (the Link demo shows how plain anchors are styled, Prose styles plain
 * HTML) turns the rule off on that line with `eslint-disable-next-line` and a reason.
 */

const CONTROLS = ['a', 'button', 'input', 'select', 'textarea'];

const REPLACEMENT = {
    a: 'Link (ptrn-link)',
    button: 'Button (ptrn-button)',
    input: 'Input (ptrn-input)',
    select: 'Select (ptrn-select)',
    textarea: 'Textarea (ptrn-textarea)',
};

/** An opening tag of a control in HTML text, e.g. `<button type="button">` or `<a href="#">`. */
const TAG = new RegExp(`<(${CONTROLS.join('|')})(?=[\\s>/])`, 'g');

const rule = {
    meta: {
        type: 'problem',
        docs: { description: 'Use ptrn components instead of native controls in component demos.' },
        messages: {
            native: 'Native <{{tag}}> in a demo. Use {{replacement}} so the demo shows the design system.',
        },
        schema: [],
    },
    create(context) {
        const reportText = (node, text) => {
            for (const match of text.matchAll(TAG)) {
                const tag = match[1];
                context.report({ node, messageId: 'native', data: { tag, replacement: REPLACEMENT[tag] } });
            }
        };

        return {
            JSXOpeningElement(node) {
                if (node.name.type !== 'JSXIdentifier' || !CONTROLS.includes(node.name.name)) return;
                const tag = node.name.name;
                context.report({ node, messageId: 'native', data: { tag, replacement: REPLACEMENT[tag] } });
            },
            Literal(node) {
                if (typeof node.value === 'string') reportText(node, node.value);
            },
            TemplateElement(node) {
                reportText(node, node.value.cooked ?? node.value.raw);
            },
        };
    },
};

export default {
    meta: { name: 'ptrn-demos' },
    rules: { 'no-native-controls': rule },
};
