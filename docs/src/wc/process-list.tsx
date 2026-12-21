import '@ptrn/web/ProcessList';
import { ProcessListProps } from '@ptrn/react/ProcessList';
import { ComponentType, Fragment, createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { version as webVersion } from '../../../packages/web/package.json';
import { WebComponentDemo } from 'src/wc/types';

/** The elements as React components for the demo. */
const PtrnProcessList = 'ptrn-process-list' as unknown as ComponentType<any>;
const PtrnProcessListItem = 'ptrn-process-list-item' as unknown as ComponentType<any>;

const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

const attributes = ({ headingLevel, size }: Partial<ProcessListProps>) => ({
    'heading-level': headingLevel !== undefined && headingLevel !== 3 ? String(headingLevel) : undefined,
    size: size && size !== 'default' ? size : undefined,
});

const toAttrs = (attrs: Record<string, string | undefined>) =>
    Object.entries(attrs)
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => ` ${key}="${escape(value!)}"`)
        .join('');

/** The React demo state (the props table) rendered as the elements. */
function ProcessListWc({ items = [], ...props }: Partial<ProcessListProps>) {
    return (
        <PtrnProcessList {...attributes(props)}>
            {items.map(({ heading, content }, index) => (
                <PtrnProcessListItem heading={String(heading)} key={index}>
                    {content}
                </PtrnProcessListItem>
            ))}
        </PtrnProcessList>
    );
}

/** The HTML a Web Component user writes for the current demo state. */
function processListToHtml({ items = [], ...props }: Partial<ProcessListProps>) {
    const children = items
        .map(({ heading, content }) => {
            const inner = content
                ? `\n        ${renderToStaticMarkup(createElement(Fragment, null, content))}\n    `
                : '';
            return `    <ptrn-process-list-item heading="${escape(String(heading))}">${inner}</ptrn-process-list-item>`;
        })
        .join('\n');
    return `<ptrn-process-list${toAttrs(attributes(props))}>\n${children}\n</ptrn-process-list>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-process-list>
    <ptrn-process-list-item heading="Start a process">
        <p>Check that you qualify.</p>
    </ptrn-process-list-item>
    <ptrn-process-list-item heading="Proceed to the second step">
        <p>Fill in the form.</p>
    </ptrn-process-list-item>
    <ptrn-process-list-item heading="Complete the step-by-step process">
        <p>Send it in.</p>
    </ptrn-process-list-item>
</ptrn-process-list>`;

export const processListWc: WebComponentDemo = {
    tag: 'ptrn-process-list',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the CDN as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. Each step is a `ptrn-process-list-item` with its heading in `heading` and its text inside.',
    Wrapper: ProcessListWc,
    toHtml: (props) => processListToHtml(props as Partial<ProcessListProps>),
};
