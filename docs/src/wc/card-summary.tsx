import '@ptrn/web/CardSummary';
import '@ptrn/web/Link';
import { CardSummaryProps } from '@ptrn/react/CardSummary';
import { Link } from '@ptrn/react/Link';
import { Children, cloneElement, ComponentType, createElement, isValidElement, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { version as webVersion } from '../../../packages/web/package.json';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. */
const PtrnCardSummary = 'ptrn-card-summary' as unknown as ComponentType<any>;

const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/** The React demo's body with each Link swapped for `ptrn-link`, so the preview and the markup use the element. */
function asElements(node: ReactNode): ReactNode {
    return Children.map(node, (child) => {
        if (!isValidElement(child)) return child;
        const props = child.props as { children?: ReactNode; href?: string; label?: string };
        if (child.type === Link) return createElement('ptrn-link', { href: props.href, label: props.label });
        return props.children === undefined ? child : cloneElement(child, undefined, asElements(props.children));
    });
}

/** The React demo state rendered as the element, with the same body markup. */
function CardSummaryWc({ heading, headingLevel, children }: Partial<CardSummaryProps>) {
    return (
        <PtrnCardSummary heading={heading} heading-level={headingLevel}>
            {asElements(children)}
        </PtrnCardSummary>
    );
}

/** The HTML a Web Component user writes for the current demo state. */
function cardSummaryToHtml({ heading, headingLevel, children }: Partial<CardSummaryProps>) {
    const attrs = [
        heading ? `heading="${escapeAttr(heading)}"` : '',
        headingLevel && headingLevel !== 2 ? `heading-level="${headingLevel}"` : '',
    ].filter(Boolean);
    const inner =
        typeof children === 'string' ? children : children ? renderToStaticMarkup(<>{asElements(children)}</>) : '';
    return `<ptrn-card-summary ${attrs.join(' ')}>\n${inner}\n</ptrn-card-summary>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-card-summary heading="Key information">
    <ul>
        <li>Applications close on March 31.</li>
        <li>You need a photo ID and proof of address.</li>
        <li>Apply online or at any field office.</li>
    </ul>
</ptrn-card-summary>`;

export const cardSummaryWc: WebComponentDemo = {
    tag: 'ptrn-card-summary',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. The body stays in the page, so links inside it take the page’s link styles.',
    Wrapper: CardSummaryWc,
    toHtml: (props) => cardSummaryToHtml(props as Partial<CardSummaryProps>),
};
