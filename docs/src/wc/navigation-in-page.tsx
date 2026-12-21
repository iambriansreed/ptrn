import '@ptrn/web/NavigationInPage';
import { NavigationInPageProps } from '@ptrn/react/NavigationInPage';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { WebComponentDemo } from 'src/wc/types';

/** The elements as React components for the demo. */
const PtrnNavigationInPage = 'ptrn-navigation-in-page' as unknown as ComponentType<any>;
const PtrnNavigationInPageItem = 'ptrn-navigation-in-page-item' as unknown as ComponentType<any>;

const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

// Heading sizes for a page of body copy, not the docs site's display headings.
const h2 = { fontSize: 22, lineHeight: 1.3, margin: '24px 0 8px' };
const h3 = { fontSize: 18, lineHeight: 1.3, margin: '20px 0 8px' };

const paragraph = (
    <p style={{ margin: '0 0 16px', maxWidth: '60ch', lineHeight: 1.6 }}>
        Plan for at least six weeks from the day you apply to the day your passport arrives. Expedited service shortens
        that to two or three weeks for an added fee, and an urgent trip within 14 days can be booked at an agency.
    </p>
);

/**
 * The same scrolling guide as the React demo, with the element beside it reading its headings. Only one framework's
 * demo is on the page at a time, so the heading ids do not clash.
 */
function NavigationInPageWc({
    items,
    headingSelector,
    title,
    titleLevel,
    scrollOffset,
}: Partial<NavigationInPageProps>) {
    return (
        <div style={{ display: 'flex', gap: 32, width: '100%', alignItems: 'flex-start' }}>
            <div
                aria-label="Apply for a passport"
                data-demo-article="wc"
                role="region"
                style={{ flex: '1 1 0', minWidth: 0, height: 380, overflowY: 'auto', paddingRight: 16 }}
                // A region that scrolls must take focus, so keyboard users can scroll it.
                // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
                tabIndex={0}
            >
                <h2 id="before-you-apply" style={{ ...h2, marginTop: 0 }}>
                    Before you apply
                </h2>
                {paragraph}
                {paragraph}
                <h2 id="apply-in-person" style={h2}>
                    Apply in person
                </h2>
                {paragraph}
                <h3 id="gather-your-documents" style={h3}>
                    Gather your documents
                </h3>
                {paragraph}
                <h3 id="pay-the-fees" style={h3}>
                    Pay the fees
                </h3>
                {paragraph}
                <h2 id="track-your-application" style={h2}>
                    Track your application
                </h2>
                {paragraph}
                {paragraph}
                {paragraph}
            </div>
            <div style={{ flex: '0 0 220px' }}>
                <PtrnNavigationInPage
                    content-selector='[data-demo-article="wc"]'
                    heading={title || undefined}
                    heading-level={titleLevel || undefined}
                    heading-selector={headingSelector || undefined}
                    scroll-offset={scrollOffset || undefined}
                    static=""
                >
                    {items?.map(({ label, href, level }) => (
                        <PtrnNavigationInPageItem href={href} key={href} label={label} level={level} />
                    ))}
                </PtrnNavigationInPage>
            </div>
        </div>
    );
}

/** The markup a Web Component user writes for the current demo state. */
function navigationInPageToHtml({
    items,
    headingSelector,
    title,
    titleLevel,
    scrollOffset,
}: Partial<NavigationInPageProps>) {
    const attrs = [
        headingSelector && headingSelector !== 'h2, h3' && `heading-selector="${escapeAttr(headingSelector)}"`,
        title && title !== 'On this page' && `heading="${escapeAttr(title)}"`,
        titleLevel && titleLevel !== 'h2' && `heading-level="${titleLevel}"`,
        scrollOffset && `scroll-offset="${scrollOffset}"`,
    ].filter(Boolean);
    const open = `<ptrn-navigation-in-page${attrs.length ? ` ${attrs.join(' ')}` : ''}>`;
    if (!items?.length) return `${open}</ptrn-navigation-in-page>`;
    const children = items
        .map(
            ({ label, href, level }) =>
                `    <ptrn-navigation-in-page-item label="${escapeAttr(label)}" href="${escapeAttr(href)}"${level === 3 ? ' level="3"' : ''}></ptrn-navigation-in-page-item>`,
        )
        .join('\n');
    return `${open}\n${children}\n</ptrn-navigation-in-page>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<div style="display: flex; gap: 32px; align-items: flex-start">
    <main style="flex: 1">
        <h1>Apply for a passport</h1>
        <h2>Before you apply</h2>
        <h2>Apply in person</h2>
        <h3>Gather your documents</h3>
        <h2>Track your application</h2>
    </main>
    <ptrn-navigation-in-page style="width: 220px"></ptrn-navigation-in-page>
</div>`;

export const navigationInPageWc: WebComponentDemo = {
    tag: 'ptrn-navigation-in-page',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. The element reads the `h2` and `h3` headings from `main` and stays in view as the page scrolls; put it in a column beside the content.',
    Wrapper: NavigationInPageWc,
    toHtml: navigationInPageToHtml,
};
