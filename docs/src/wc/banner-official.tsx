import '@ptrn/web/BannerOfficial';
import { BannerOfficialProps } from '@ptrn/react/BannerOfficial';
import { ComponentType } from 'react';
import { version as webVersion } from '../../../packages/web/package.json';
import { attrs, flag } from 'src/wc/demo-html';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. */
const PtrnBannerOfficial = 'ptrn-banner-official' as unknown as ComponentType<any>;

/** The React demo state rendered as the element. `defaultOpen` is the `open` attribute. */
function BannerOfficialWc({ defaultOpen, domain, lang }: Partial<BannerOfficialProps>) {
    return (
        <PtrnBannerOfficial
            domain={domain}
            // A new key re-creates the element when a preset changes the starting state, as the React demo remounts.
            key={`${domain}-${lang}-${defaultOpen}`}
            lang={lang}
            open={flag(defaultOpen)}
        />
    );
}

/** The markup a Web Component user writes for the current demo state. */
function bannerOfficialToHtml(props: Partial<BannerOfficialProps>) {
    const attributes = attrs({ domain: props.domain, lang: props.lang, open: !!props.defaultOpen });
    return `<ptrn-banner-official${attributes}></ptrn-banner-official>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-banner-official domain="gov" lang="en"></ptrn-banner-official>`;

export const bannerOfficialWc: WebComponentDemo = {
    tag: 'ptrn-banner-official',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. `open` starts the panel open and reflects it after; the toggle fires `ptrn-toggle`.',
    Wrapper: BannerOfficialWc,
    toHtml: (props) => bannerOfficialToHtml(props as Partial<BannerOfficialProps>),
};
