import { useLayoutEffect, useRef } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { escapeAttr, USAGE_DESCRIPTION } from 'src/wc/field-demo';
import { WebComponentDemo } from 'src/wc/types';

/**
 * The docs demo of a React field wrapper (InputField, PasswordField and the rest) on the Web Component tab. There is no
 * element for a wrapper: every `@ptrn/web` form control renders its own field from `label`, `helper-text`,
 * `error-message` and `label-trailing`, so the wrapper's demo is the control's demo with those attributes added.
 */

/** The field props of a React wrapper and the attribute each becomes on the control. */
const FIELD_ATTRIBUTES = {
    label: 'label',
    helperText: 'helper-text',
    errorMessage: 'error-message',
    labelTrailing: 'label-trailing',
} as const;

type FieldKey = keyof typeof FIELD_ATTRIBUTES;

const text = (value: unknown) => (typeof value === 'string' && value ? value : undefined);

/** The field attributes for the demo state, in a stable order, without the unset ones. */
function fieldAttributes(props: Record<string, unknown>): [string, string][] {
    return (Object.keys(FIELD_ATTRIBUTES) as FieldKey[]).flatMap((key) => {
        const value = text(props[key]);
        return value === undefined ? [] : [[FIELD_ATTRIBUTES[key], value] as [string, string]];
    });
}

/** The demo state less the field props, which the control's own demo does not read. */
function controlProps(props: Record<string, unknown>) {
    const rest = { ...props };
    for (const key of Object.keys(FIELD_ATTRIBUTES)) delete rest[key];
    // An error message marks the control invalid, as the React wrapper does.
    if (text(props.errorMessage)) rest.invalid = true;
    return rest;
}

type Options = {
    /** The usage markup. */
    usage: string;
    /** What the wrapper is on the Web Component tab, after the shared description. */
    description: string;
};

/** The control's demo, with the wrapper's label, helper text and error message as attributes on the element. */
export function fieldWrapperDemo(control: WebComponentDemo, { usage, description }: Options): WebComponentDemo {
    function Wrapper(props: Record<string, unknown>) {
        const host = useRef<HTMLDivElement>(null);
        const attributes = fieldAttributes(props);

        // After every render: the control's demo may remount the element under a new key.
        useLayoutEffect(() => {
            const element = host.current?.querySelector(control.tag);
            if (!element) return;
            for (const name of Object.values(FIELD_ATTRIBUTES)) element.removeAttribute(name);
            for (const [name, value] of attributes) element.setAttribute(name, value);
        });

        return (
            <div ref={host} style={{ display: 'contents' }}>
                <control.Wrapper {...controlProps(props)} />
            </div>
        );
    }

    async function toHtml(props: Record<string, unknown>) {
        const html = await control.toHtml(controlProps(props));
        const added = fieldAttributes(props)
            .map(([name, value]) => ` ${name}="${escapeAttr(value)}"`)
            .join('');
        return html.replace(new RegExp(`<${control.tag}(?=[\\s>])`), `<${control.tag}${added}`);
    }

    return {
        tag: control.tag,
        usage,
        usageDescription: `${USAGE_DESCRIPTION} ${description}`,
        Wrapper,
        toHtml,
    };
}

/** The hosted script line every usage sample starts with. */
export const SCRIPT = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>`;

/** "InputField is `ptrn-input` with a `label`: ..." */
export const wrapperDescription = (name: string, tag: string) =>
    `${name} has no element of its own: it is \`${tag}\` with a \`label\`, and the element renders the label, the helper text or error message, and the control together.`;
