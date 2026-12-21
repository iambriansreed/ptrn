import '@ptrn/web/NavigationTop';
import { ExampleSeal } from '@ptrn/react/ExamplePlaceholder';
import { NavigationTopLink, NavigationTopProps } from '@ptrn/react/NavigationTop';
import { ComponentType, createElement, useEffect, useRef } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { version as webVersion } from '../../../packages/web/package.json';
import { action } from 'src/utils/actions';
import { attrs, flag } from 'src/wc/demo-html';
import { WebComponentDemo } from 'src/wc/types';

/** The elements as React components for the demo. */
const PtrnNavigationTop = 'ptrn-navigation-top' as unknown as ComponentType<any>;
const PtrnNavigationTopItem = 'ptrn-navigation-top-item' as unknown as ComponentType<any>;
const PtrnNavigationTopLink = 'ptrn-navigation-top-link' as unknown as ComponentType<any>;

type Props = Partial<NavigationTopProps>;

/** The seal the React demo passes as `logo`, filling the slot the element sizes. */
const SEAL = renderToStaticMarkup(createElement(ExampleSeal)).replace(/\b(width|height)="\d+"/g, '$1="100%"');

/** The header's own attributes, each left out at its default. Search shows in the extended header, as in React. */
const headerAttributes = (props: Props) => ({
    'site-title': props.title,
    href: props.href && props.href !== '/' ? props.href : undefined,
    variant: props.variant && props.variant !== 'basic' ? props.variant : undefined,
    megamenu: flag(props.megamenu),
    search: flag(props.variant === 'extended'),
    label: props.label && props.label !== 'Primary' ? props.label : undefined,
    'menu-label': props.menuLabel && props.menuLabel !== 'Menu' ? props.menuLabel : undefined,
    'search-label': props.searchLabel && props.searchLabel !== 'Search' ? props.searchLabel : undefined,
});

const linkAttributes = (link: NavigationTopLink) => ({
    label: link.label,
    href: link.href,
    current: flag(link.current),
});

/** The React demo state rendered as the element: items and secondary links become child elements. */
function NavigationTopWc(props: Props) {
    const ref = useRef<HTMLElement>(null);
    const { items = [], secondaryItems = [] } = props;

    useEffect(() => {
        const element = ref.current;
        const onSearch = (event: Event) =>
            action(`Searched for "${(event as CustomEvent<{ query: string }>).detail.query}"`);
        element?.addEventListener('ptrn-search', onSearch);
        return () => element?.removeEventListener('ptrn-search', onSearch);
    }, []);

    return (
        <PtrnNavigationTop ref={ref} {...headerAttributes(props)}>
            {items.map((item, index) => (
                <PtrnNavigationTopItem key={`${item.label}-${index}`} {...linkAttributes({ href: '', ...item })}>
                    {item.items?.map((link, linkIndex) => (
                        <PtrnNavigationTopLink key={`${link.label}-${linkIndex}`} {...linkAttributes(link)} />
                    ))}
                </PtrnNavigationTopItem>
            ))}
            {secondaryItems.map((link, index) => (
                <PtrnNavigationTopLink key={`${link.label}-${index}`} {...linkAttributes(link)} />
            ))}
            <span dangerouslySetInnerHTML={{ __html: SEAL }} slot="logo" />
        </PtrnNavigationTop>
    );
}

/** The markup a Web Component user writes for the current demo state. */
function navigationTopToHtml(props: Props) {
    const { items = [], secondaryItems = [] } = props;
    const lines = [
        ...items.map((item) => {
            const open = `    <ptrn-navigation-top-item${attrs(linkAttributes({ href: '', ...item }))}>`;
            if (!item.items?.length) return `${open}</ptrn-navigation-top-item>`;
            const links = item.items.map(
                (link) => `        <ptrn-navigation-top-link${attrs(linkAttributes(link))}></ptrn-navigation-top-link>`,
            );
            return [open, ...links, '    </ptrn-navigation-top-item>'].join('\n');
        }),
        ...secondaryItems.map(
            (link) => `    <ptrn-navigation-top-link${attrs(linkAttributes(link))}></ptrn-navigation-top-link>`,
        ),
        '    <img slot="logo" src="/agency-seal.svg" alt="" />',
    ];
    return `<ptrn-navigation-top${attrs(headerAttributes(props))}>\n${lines.join('\n')}\n</ptrn-navigation-top>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-navigation-top site-title="Federal Agency Name" variant="extended" search>
    <ptrn-navigation-top-item label="Services">
        <ptrn-navigation-top-link label="Apply for benefits" href="/apply"></ptrn-navigation-top-link>
        <ptrn-navigation-top-link label="Check your status" href="/status"></ptrn-navigation-top-link>
    </ptrn-navigation-top-item>
    <ptrn-navigation-top-item label="Resources" href="/resources" current></ptrn-navigation-top-item>
    <ptrn-navigation-top-item label="About us" href="/about"></ptrn-navigation-top-item>
    <ptrn-navigation-top-link label="Contact us" href="/contact"></ptrn-navigation-top-link>
    <img slot="logo" src="/agency-seal.svg" alt="" />
</ptrn-navigation-top>

<script type="module">
    document.querySelector('ptrn-navigation-top').addEventListener('ptrn-search', (event) => {
        location.href = \`/search?q=\${encodeURIComponent(event.detail.query)}\`;
    });
</script>`;

export const navigationTopWc: WebComponentDemo = {
    tag: 'ptrn-navigation-top',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. Each primary item is a `ptrn-navigation-top-item`, and the `ptrn-navigation-top-link` elements inside one make its dropdown; a `ptrn-navigation-top-link` directly in the header is a secondary link. The site name is `site-title`, and `search` shows a search form that fires `ptrn-search` with the query.',
    Wrapper: NavigationTopWc,
    toHtml: (props) => navigationTopToHtml(props as Props),
};
