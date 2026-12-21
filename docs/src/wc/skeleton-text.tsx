import '@ptrn/web/SkeletonText';
import { SkeletonTextProps } from '@ptrn/react/SkeletonText';
import { SkeletonTextExample } from '@ptrn/react/SkeletonText/SkeletonTextExample';
import { ComponentType, ReactNode } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { useComponentContext } from 'src/components/ComponentProvider';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. */
const PtrnSkeletonText = 'ptrn-skeleton-text' as unknown as ComponentType<any>;

/** The demo state as attributes, in the order the markup shows them; defaults are left out. */
const attributes = ({ variant, lines }: Partial<SkeletonTextProps>) => ({
    variant: variant && variant !== 'body-base' ? variant : undefined,
    lines: lines !== undefined && lines !== 3 ? lines : undefined,
});

/** The element in place of the React SkeletonText; what the example passes as children is slotted in. */
function SkeletonTextElement({ children, ...props }: SkeletonTextProps) {
    return <PtrnSkeletonText {...attributes(props)}>{children as ReactNode}</PtrnSkeletonText>;
}

/**
 * The React demo state (the props table) rendered as the element, through the React example's own render, so the
 * "Loading transition" preset swaps the placeholder for text after three seconds on both tabs.
 */
function SkeletonTextWc(props: Partial<SkeletonTextProps>) {
    const { preset } = useComponentContext();
    return SkeletonTextExample.render!({
        props: props as SkeletonTextProps,
        preset,
        Component: SkeletonTextElement,
        setState: () => {},
        id: 'skeleton-text-wc',
    });
}

/** The markup a Web Component user writes for the current demo state. */
function skeletonTextToHtml(props: Partial<SkeletonTextProps>) {
    const attrs = Object.entries(attributes(props))
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => `${key}="${value}"`);
    return `<ptrn-skeleton-text${attrs.map((attr) => ` ${attr}`).join('')}></ptrn-skeleton-text>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<!-- While the text loads, the placeholder shows: one bar per line, in the size of the text. -->
<ptrn-skeleton-text variant="body-base" lines="2"></ptrn-skeleton-text>

<!-- Once the text is put inside the element, it shows instead. -->
<ptrn-skeleton-text variant="body-base" lines="2">
    <ptrn-txt as="p">This is the loaded text content that was previously loading.</ptrn-txt>
</ptrn-skeleton-text>`;

export const skeletonTextWc: WebComponentDemo = {
    tag: 'ptrn-skeleton-text',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens.',
    Wrapper: SkeletonTextWc,
    toHtml: skeletonTextToHtml,
};
