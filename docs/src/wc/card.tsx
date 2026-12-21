import '@ptrn/web/Button';
import '@ptrn/web/Card';
import { CardProps } from '@ptrn/react/Card';
import { ComponentType, Fragment, ReactElement, ReactNode, cloneElement, createElement, isValidElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { version as webVersion } from '../../../packages/web/package.json';
import { WebComponentDemo } from 'src/wc/types';

/** The elements as React components for the demo. */
const PtrnCard = 'ptrn-card' as unknown as ComponentType<any>;
const PtrnButton = 'ptrn-button' as unknown as ComponentType<any>;

const escape = (value: string) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

/** The React example's footer is a Button; the element version is a ptrn-button with its label. */
const footerLabel = (footer: ReactNode) =>
    isValidElement(footer) ? String((footer as ReactElement<{ label?: string }>).props.label ?? '') : '';

const attributes = ({ variant, mediaEdge, headerFirst, layout, mediaRight }: Partial<CardProps>) => ({
    variant,
    'media-edge': mediaEdge && mediaEdge !== 'flush' ? mediaEdge : undefined,
    'header-first': headerFirst ? '' : undefined,
    layout: layout && layout !== 'stacked' ? layout : undefined,
    'media-right': layout === 'flag' && mediaRight ? '' : undefined,
});

const toAttrs = (attrs: Record<string, string | undefined>) =>
    Object.entries(attrs)
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => (value === '' ? ` ${key}` : ` ${key}="${escape(value!)}"`))
        .join('');

/** The React demo state rendered as the element, with the same content as the React example. */
function CardWc({ children, heading, headingLevel = 3, media, footer, ...props }: Partial<CardProps>) {
    const Heading = `h${headingLevel}` as const;
    // The same frame as the React demo: a third of a page wide, two thirds for a flag card.
    return (
        <div style={{ width: '100%', maxWidth: props.layout === 'flag' ? '640px' : '320px', margin: '0 auto' }}>
            <PtrnCard {...attributes(props)}>
                {heading ? <Heading slot="heading">{heading}</Heading> : null}
                {isValidElement(media)
                    ? cloneElement(media as ReactElement<{ slot?: string }>, { slot: 'media' })
                    : null}
                {children}
                {footer ? <PtrnButton slot="footer">{footerLabel(footer)}</PtrnButton> : null}
            </PtrnCard>
        </div>
    );
}

/** The markup a Web Component user writes for the current demo state. */
function cardToHtml({ children, heading, headingLevel = 3, media, footer, ...props }: Partial<CardProps>) {
    const lines = [
        heading ? `    <h${headingLevel} slot="heading">${escape(String(heading))}</h${headingLevel}>` : '',
        isValidElement(media)
            ? `    ${renderToStaticMarkup(cloneElement(media as ReactElement<{ slot?: string }>, { slot: 'media' }))}`
            : '',
        children ? `    ${renderToStaticMarkup(createElement(Fragment, null, children))}` : '',
        footer ? `    <ptrn-button slot="footer">${escape(footerLabel(footer))}</ptrn-button>` : '',
    ].filter(Boolean);
    return `<ptrn-card${toAttrs(attributes(props))}>\n${lines.join('\n')}\n</ptrn-card>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-card variant="outlined" style="max-width: 320px">
    <h3 slot="heading">Project report</h3>
    <img slot="media" src="/chart.png" alt="Revenue by quarter" />
    <p>The latest numbers are ready for your review.</p>
    <ptrn-button slot="footer">Read the report</ptrn-button>
</ptrn-card>`;

export const cardWc: WebComponentDemo = {
    tag: 'ptrn-card',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. The element is the card: style it, and give it a role and aria-labelledby, directly. Slot a heading, media and a footer to get the USWDS card parts; with only content it stays a plain surface.',
    Wrapper: CardWc,
    toHtml: (props) => cardToHtml(props as Partial<CardProps>),
};
