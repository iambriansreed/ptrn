import '@ptrn/web/NavigationSide';
import { NavigationSideItem, NavigationSideProps } from '@ptrn/react/NavigationSide';
import { ComponentType, ReactNode } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { WebComponentDemo } from 'src/wc/types';

/** The elements as React components for the demo. */
const PtrnNavigationSide = 'ptrn-navigation-side' as unknown as ComponentType<any>;
const PtrnNavigationSideItem = 'ptrn-navigation-side-item' as unknown as ComponentType<any>;

const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

function itemElements(items: NavigationSideItem[] = []): ReactNode {
    return items.map((item, index) => (
        <PtrnNavigationSideItem current={item.current ? '' : undefined} href={item.href} key={index} label={item.label}>
            {itemElements(item.items)}
        </PtrnNavigationSideItem>
    ));
}

/** The React demo state rendered as the `ptrn-navigation-side` element tree. */
function NavigationSideWc({ items, expandAll, 'aria-label': ariaLabel }: Partial<NavigationSideProps>) {
    return (
        <div style={{ width: '100%' }}>
            <PtrnNavigationSide expand-all={expandAll ? '' : undefined} label={ariaLabel || undefined}>
                {itemElements(items)}
            </PtrnNavigationSide>
        </div>
    );
}

function itemsToHtml(items: NavigationSideItem[] = [], indent = '    '): string {
    return items
        .map(({ label, href, current, items: children }) => {
            const open = `${indent}<ptrn-navigation-side-item label="${escapeAttr(label)}" href="${escapeAttr(href)}"${current ? ' current' : ''}>`;
            const close = '</ptrn-navigation-side-item>';
            return children?.length
                ? `${open}\n${itemsToHtml(children, `${indent}    `)}\n${indent}${close}`
                : `${open}${close}`;
        })
        .join('\n');
}

/** The markup a Web Component user writes for the current demo state. */
function navigationSideToHtml({ items, expandAll, 'aria-label': ariaLabel }: Partial<NavigationSideProps>) {
    const attrs = [expandAll && 'expand-all', ariaLabel && `label="${escapeAttr(ariaLabel)}"`].filter(Boolean);
    return `<ptrn-navigation-side${attrs.length ? ` ${attrs.join(' ')}` : ''}>\n${itemsToHtml(items)}\n</ptrn-navigation-side>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-navigation-side>
    <ptrn-navigation-side-item label="Benefits overview" href="/benefits"></ptrn-navigation-side-item>
    <ptrn-navigation-side-item label="Disability benefits" href="/benefits/disability">
        <ptrn-navigation-side-item label="Eligibility" href="/benefits/disability/eligibility" current></ptrn-navigation-side-item>
        <ptrn-navigation-side-item label="How to apply" href="/benefits/disability/apply"></ptrn-navigation-side-item>
    </ptrn-navigation-side-item>
    <ptrn-navigation-side-item label="Retirement benefits" href="/benefits/retirement"></ptrn-navigation-side-item>
</ptrn-navigation-side>`;

export const navigationSideWc: WebComponentDemo = {
    tag: 'ptrn-navigation-side',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens.',
    Wrapper: NavigationSideWc,
    toHtml: navigationSideToHtml,
};
