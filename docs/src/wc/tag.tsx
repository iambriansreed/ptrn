import '@ptrn/web/Tag';
import { TagProps } from '@ptrn/react/Tag';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. */
const PtrnTag = 'ptrn-tag' as unknown as ComponentType<any>;

/** The demo state as attributes, in the order the markup shows them; defaults are left out. */
const attributes = ({ label, color, size, variant }: Partial<TagProps>) => ({
    label: label || undefined,
    color: color && color !== 'base' ? color : undefined,
    size: size && size !== 'small' ? size : undefined,
    variant: variant && variant !== 'flat' ? variant : undefined,
});

/** The React demo state (the props table) rendered as the element. */
function TagWc(props: Partial<TagProps>) {
    return <PtrnTag {...attributes(props)} />;
}

/** The markup a Web Component user writes for the current demo state. */
function tagToHtml(props: Partial<TagProps>) {
    const attrs = Object.entries(attributes(props))
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => `${key}="${String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`);
    return `<ptrn-tag${attrs.map((attr) => ` ${attr}`).join('')}></ptrn-tag>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-tag label="Draft"></ptrn-tag>
<ptrn-tag label="Published" color="success" variant="pill"></ptrn-tag>
<ptrn-tag label="New" color="info" size="x-small" variant="corner-wrap"></ptrn-tag>`;

export const tagWc: WebComponentDemo = {
    tag: 'ptrn-tag',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens.',
    Wrapper: TagWc,
    toHtml: tagToHtml,
};
