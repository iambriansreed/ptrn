import '@ptrn/web/Breadcrumb';
import { BreadcrumbProps } from '@ptrn/react/Breadcrumb';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { WebComponentDemo } from 'src/wc/types';

/** The elements as React components for the demo. */
const PtrnBreadcrumb = 'ptrn-breadcrumb' as unknown as ComponentType<any>;
const PtrnBreadcrumbItem = 'ptrn-breadcrumb-item' as unknown as ComponentType<any>;

const escapeAttr = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');

const variantAttr = (variant: BreadcrumbProps['variant']) => (variant && variant !== 'default' ? variant : undefined);

/** The React demo state (`items`, `variant`, `scrollLimit`) rendered as the `ptrn-breadcrumb` element tree. */
function BreadcrumbWc({ items = [], variant, scrollLimit }: Partial<BreadcrumbProps>) {
    return (
        <PtrnBreadcrumb scroll-limit={scrollLimit || undefined} variant={variantAttr(variant)}>
            {items.map(({ label, href }, index) => (
                <PtrnBreadcrumbItem href={href} key={index} label={label} />
            ))}
        </PtrnBreadcrumb>
    );
}

/** The markup a Web Component user writes for the current demo state. */
function breadcrumbToHtml({ items = [], variant, scrollLimit }: Partial<BreadcrumbProps>) {
    const attrs = [
        variantAttr(variant) && `variant="${variantAttr(variant)}"`,
        scrollLimit && `scroll-limit="${scrollLimit}"`,
    ].filter(Boolean);
    const itemsHtml = items
        .map(
            ({ label, href }) =>
                `<ptrn-breadcrumb-item label="${escapeAttr(label)}" href="${escapeAttr(href)}"></ptrn-breadcrumb-item>`,
        )
        .join('\n');
    return `<ptrn-breadcrumb${attrs.length ? ` ${attrs.join(' ')}` : ''}>\n${itemsHtml}\n</ptrn-breadcrumb>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-breadcrumb scroll-limit="5">
    <ptrn-breadcrumb-item label="Brioche" href="#brioche"></ptrn-breadcrumb-item>
    <ptrn-breadcrumb-item label="Whole wheat" href="#whole-wheat"></ptrn-breadcrumb-item>
    <ptrn-breadcrumb-item label="Sourdough" href="#sourdough"></ptrn-breadcrumb-item>
    <ptrn-breadcrumb-item label="Rye" href="#rye"></ptrn-breadcrumb-item>
    <ptrn-breadcrumb-item label="Multigrain" href="#multigrain"></ptrn-breadcrumb-item>
    <ptrn-breadcrumb-item label="Baguette" href="#baguette"></ptrn-breadcrumb-item>
    <ptrn-breadcrumb-item label="Focaccia" href="#focaccia"></ptrn-breadcrumb-item>
    <ptrn-breadcrumb-item label="Ciabatta" href="#ciabatta"></ptrn-breadcrumb-item>
    <ptrn-breadcrumb-item label="Pita" href="#pita"></ptrn-breadcrumb-item>
    <ptrn-breadcrumb-item label="Naan" href="#naan"></ptrn-breadcrumb-item>
    <ptrn-breadcrumb-item label="Flatbread" href="#flatbread"></ptrn-breadcrumb-item>
</ptrn-breadcrumb>`;

export const breadcrumbWc: WebComponentDemo = {
    tag: 'ptrn-breadcrumb',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens.',
    Wrapper: BreadcrumbWc,
    toHtml: breadcrumbToHtml,
};
