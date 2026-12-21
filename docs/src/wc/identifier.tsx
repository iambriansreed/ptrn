import '@ptrn/web/Identifier';
import { IdentifierProps } from '@ptrn/react/Identifier';
import { ComponentType, createElement, Fragment, isValidElement, ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { version as webVersion } from '../../../packages/web/package.json';
import { attrs, flag } from 'src/wc/demo-html';
import { WebComponentDemo } from 'src/wc/types';

/** The element as a React component for the demo. */
const PtrnIdentifier = 'ptrn-identifier' as unknown as ComponentType<any>;
const PtrnIdentifierAgency = 'ptrn-identifier-agency' as unknown as ComponentType<any>;
const PtrnIdentifierLink = 'ptrn-identifier-link' as unknown as ComponentType<any>;

type Props = Partial<IdentifierProps>;

/** The React props as attributes: `usaGov` (default true) is inverted to `hide-usa-gov`. */
const attributes = ({ domain, lang, usaGov, usaGovTarget, taxpayerDisclaimer }: Props) => ({
    domain: domain || undefined,
    lang: lang && lang !== 'en' ? lang : undefined,
    'hide-usa-gov': flag(usaGov === false),
    'usa-gov-target': usaGovTarget || undefined,
    'taxpayer-disclaimer': flag(taxpayerDisclaimer),
});

/** A logo's markup, filling the slot the element sizes, as the React identifier sizes the logo itself. */
const logoMarkup = (logo: ReactNode) =>
    renderToStaticMarkup(createElement(Fragment, null, logo)).replace(/\b(width|height)="\d+"/g, '$1="100%"');

/** The React demo state rendered as the element: agencies and links become child elements, logos the `logo` slot. */
function IdentifierWc(props: Props) {
    const { agencies = [], links = [] } = props;
    return (
        // A new key re-creates the element when a preset changes the items, as the React demo remounts.
        <PtrnIdentifier key={JSON.stringify([agencies.map((a) => a.name), links.length])} {...attributes(props)}>
            {/* A wrapper carries the slot, since a logo component need not pass one through. */}
            {agencies.map((agency, index) =>
                agency.logo ? (
                    <span
                        dangerouslySetInnerHTML={{ __html: logoMarkup(agency.logo) }}
                        key={`logo-${index}`}
                        slot="logo"
                    />
                ) : null,
            )}
            {agencies.map((agency, index) => (
                <PtrnIdentifierAgency href={agency.href} key={`agency-${index}`} name={agency.name} />
            ))}
            {links.map((link, index) => (
                <PtrnIdentifierLink href={link.href} key={`link-${index}`} label={link.label} />
            ))}
        </PtrnIdentifier>
    );
}

/** The markup a Web Component user writes for the current demo state. */
function identifierToHtml(props: Props) {
    const { agencies = [], links = [] } = props;
    const logos = agencies
        .map((agency) =>
            isValidElement(agency.logo) ? `<span slot="logo">${renderToStaticMarkup(agency.logo)}</span>` : '',
        )
        .filter(Boolean);
    const children = [
        ...logos,
        ...agencies.map(
            (agency) =>
                `<ptrn-identifier-agency${attrs({ name: agency.name, href: agency.href })}></ptrn-identifier-agency>`,
        ),
        ...links.map(
            (link) => `<ptrn-identifier-link${attrs({ label: link.label, href: link.href })}></ptrn-identifier-link>`,
        ),
    ];
    return `<ptrn-identifier${attrs(attributes(props))}>\n${children.join('\n')}\n</ptrn-identifier>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-identifier domain="domain.gov" usa-gov-target="_blank">
    <img slot="logo" src="/agency-seal.svg" alt="" width="40" height="40" />
    <ptrn-identifier-agency name="Federal Agency Name" href="#agency"></ptrn-identifier-agency>
    <ptrn-identifier-link label="About Federal Agency Name" href="#about"></ptrn-identifier-link>
    <ptrn-identifier-link label="Accessibility support" href="#accessibility"></ptrn-identifier-link>
    <ptrn-identifier-link label="FOIA requests" href="#foia"></ptrn-identifier-link>
    <ptrn-identifier-link label="No FEAR Act data" href="#no-fear"></ptrn-identifier-link>
    <ptrn-identifier-link label="Office of the Inspector General" href="#oig"></ptrn-identifier-link>
    <ptrn-identifier-link label="Performance reports" href="#performance"></ptrn-identifier-link>
    <ptrn-identifier-link label="Privacy policy" href="#privacy"></ptrn-identifier-link>
</ptrn-identifier>`;

export const identifierWc: WebComponentDemo = {
    tag: 'ptrn-identifier',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. Each agency is a `ptrn-identifier-agency` and each required link a `ptrn-identifier-link`; logos go in the `logo` slot with an empty `alt`, since the agency name is in the text beside them.',
    Wrapper: IdentifierWc,
    toHtml: (props) => identifierToHtml(props as Props),
};
