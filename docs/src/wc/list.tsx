import '@ptrn/web/List';
import { ListEntry, ListProps } from '@ptrn/react/List';
import { ComponentType, ReactNode } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { attrs, flag, iconHtml, slotted } from 'src/wc/demo-html';
import { WebComponentDemo } from 'src/wc/types';

/** The element and its entries as React components for the demo. */
const PtrnList = 'ptrn-list' as unknown as ComponentType<any>;
const PtrnListEntry = 'ptrn-list-entry' as unknown as ComponentType<any>;

const text = (node: ReactNode) => (typeof node === 'string' || typeof node === 'number' ? String(node) : '');

const listAttributes = ({ ordered, variant, size, iconColor }: Partial<ListProps>) => ({
    ordered: !!ordered,
    variant: variant && variant !== 'default' ? variant : undefined,
    size: size && size !== 'medium' ? size : undefined,
    'icon-color': iconColor && iconColor !== 'primary' ? iconColor : undefined,
});

const entryAttributes = (item: ListEntry) => ({
    label: text(item.label),
    description: text(item.description),
    'icon-color': item.iconColor,
    'icon-label': item.iconLabel,
});

/** The React demo state rendered as the element: items become entries, icons become svg children. */
function ListWc({ items = [], icon, ...props }: Partial<ListProps>) {
    const attributes = listAttributes(props);
    return (
        <PtrnList {...attributes} ordered={flag(attributes.ordered)}>
            {slotted(icon, 'icon')}
            {items.map((item, index) => (
                <PtrnListEntry key={index} {...entryAttributes(item)}>
                    {slotted(item.icon, '')}
                </PtrnListEntry>
            ))}
        </PtrnList>
    );
}

/** The markup a Web Component user writes for the current demo state. */
async function listToHtml(props: Record<string, unknown>) {
    const { items = [], icon, ...rest } = props as Partial<ListProps>;
    const listIcon = await iconHtml(props['icon:icon-name'] ?? icon, 'icon');
    const entries = await Promise.all(
        items.map(async (item) => {
            const svg = await iconHtml(item.icon, '');
            return `    <ptrn-list-entry${attrs(entryAttributes(item))}>${svg}</ptrn-list-entry>`;
        }),
    );
    const inner = [listIcon && `    ${listIcon}`, ...entries].filter(Boolean).join('\n');
    return `<ptrn-list${attrs(listAttributes(rest))}>\n${inner}\n</ptrn-list>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-list icon-color="success">
    <svg slot="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm-2 15-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9Z" /></svg>
    <ptrn-list-entry label="Your application number"></ptrn-list-entry>
    <ptrn-list-entry label="A government-issued photo ID"></ptrn-list-entry>
    <ptrn-list-entry label="Proof of address from the last 60 days"></ptrn-list-entry>
</ptrn-list>`;

export const listWc: WebComponentDemo = {
    tag: 'ptrn-list',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. Each item is a `ptrn-list-entry`; an `svg` in the list’s `icon` slot replaces every bullet, and an `svg` inside an entry is that item’s own icon.',
    Wrapper: ListWc,
    toHtml: listToHtml,
};
