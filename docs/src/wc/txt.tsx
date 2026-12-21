import '@ptrn/web/Txt';
import { TxtProps } from '@ptrn/react/Txt';
import { ComponentType, ReactElement, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { version as webVersion } from '../../../packages/web/package.json';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. A boolean attribute is '' for on and undefined for off. */
const PtrnTxt = 'ptrn-txt' as unknown as ComponentType<any>;

/** The demo state as attributes, in the order the markup shows them; defaults are left out. */
const attributes = ({ as, variant, skeletonLines, inherit, id }: Partial<TxtProps>) => ({
    id: id || undefined,
    as: typeof as === 'string' && as !== 'span' ? as : undefined,
    variant: variant && variant !== 'body-base' ? variant : undefined,
    'skeleton-lines': skeletonLines ? skeletonLines : undefined,
    inherit: inherit ? '' : undefined,
});

/** The React demo state (the props table) rendered as the element. */
function TxtWc({ children, ...props }: Partial<TxtProps>) {
    return <PtrnTxt {...attributes(props)}>{children as ReactNode}</PtrnTxt>;
}

function nodeToHtml(node: unknown): string {
    if (node === null || node === undefined || typeof node === 'boolean') return '';
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    return renderToStaticMarkup(node as ReactElement);
}

/** The markup a Web Component user writes for the current demo state. */
function txtToHtml({ children, ...props }: Partial<TxtProps>) {
    const attrs = Object.entries(attributes(props))
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => (value === '' ? key : `${key}="${String(value).replace(/"/g, '&quot;')}"`));
    return `<ptrn-txt${attrs.map((attr) => ` ${attr}`).join('')}>${nodeToHtml(children)}</ptrn-txt>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-txt as="h2" variant="heading-h2">Example heading</ptrn-txt>
<ptrn-txt as="p">Example text, with <code>code</code> inside.</ptrn-txt>
<!-- While the text loads: two skeleton lines in its size. -->
<ptrn-txt as="p" skeleton-lines="2"></ptrn-txt>`;

export const txtWc: WebComponentDemo = {
    tag: 'ptrn-txt',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens.',
    Wrapper: TxtWc,
    toHtml: txtToHtml,
};
