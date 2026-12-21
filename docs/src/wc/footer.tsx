import '@ptrn/web/Button';
import '@ptrn/web/Footer';
import '@ptrn/web/Input';
import { ExampleSeal } from '@ptrn/react/ExamplePlaceholder';
import { FooterLink, FooterProps, FooterSocialLink } from '@ptrn/react/Footer';
import { ComponentType, createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { version as webVersion } from '../../../packages/web/package.json';
import { attrs, escapeAttr, flag } from 'src/wc/demo-html';
import { WebComponentDemo } from 'src/wc/types';

/** The elements as React components for the demo. */
const PtrnFooter = 'ptrn-footer' as unknown as ComponentType<any>;
const PtrnFooterLink = 'ptrn-footer-link' as unknown as ComponentType<any>;
const PtrnFooterSocial = 'ptrn-footer-social' as unknown as ComponentType<any>;

type Props = Partial<FooterProps>;

/** The seal the React demo passes as `logo`, filling the slot the element sizes. */
const SEAL = renderToStaticMarkup(createElement(ExampleSeal)).replace(/\b(width|height)="\d+"/g, '$1="100%"');

/** The big footer's sign-up form, as the React demo's `children`. */
const SIGN_UP = `<form aria-labelledby="footer-sign-up" style="display: flex; flex-direction: column; gap: var(--usa-spacing-1)">
    <h2 id="footer-sign-up" style="margin: 0; font: inherit; font-weight: 700">Sign up for email updates</h2>
    <ptrn-input label="Your email address" type="email"></ptrn-input>
    <div><ptrn-button label="Sign up" type="submit"></ptrn-button></div>
</form>`;

/** The footer's own attributes, each left out at its default. */
const footerAttributes = (props: Props) => ({
    variant: props.variant && props.variant !== 'medium' ? props.variant : undefined,
    agency: props.agency || undefined,
    'contact-heading': props.contactHeading || undefined,
    phone: props.phone || undefined,
    email: props.email || undefined,
    'hide-return-to-top': flag(props.returnToTop === false),
    'return-to-top-label':
        props.returnToTopLabel && props.returnToTopLabel !== 'Return to top' ? props.returnToTopLabel : undefined,
    'heading-level': props.headingLevel && props.headingLevel !== 2 ? props.headingLevel : undefined,
    label: props.label && props.label !== 'Footer' ? props.label : undefined,
});

/** The React demo state rendered as the element: links and social links become child elements. */
function FooterWc(props: Props) {
    const { links = [], social = [] } = props;
    return (
        <PtrnFooter {...footerAttributes(props)}>
            {links.map((link: FooterLink, index) => (
                <PtrnFooterLink href={link.href} key={`${link.label}-${index}`} label={link.label}>
                    {link.links?.map((child, childIndex) => (
                        <PtrnFooterLink href={child.href} key={`${child.label}-${childIndex}`} label={child.label} />
                    ))}
                </PtrnFooterLink>
            ))}
            {social.map((entry: FooterSocialLink, index) => (
                <PtrnFooterSocial
                    href={entry.href}
                    key={`${entry.network}-${index}`}
                    label={entry.label}
                    network={entry.network}
                />
            ))}
            <span dangerouslySetInnerHTML={{ __html: SEAL }} slot="logo" />
            {props.variant === 'big' && <div dangerouslySetInnerHTML={{ __html: SIGN_UP }} />}
        </PtrnFooter>
    );
}

/** The markup a Web Component user writes for the current demo state. */
function footerToHtml(props: Props) {
    const { links = [], social = [] } = props;
    const linkHtml = (link: Omit<FooterLink, 'links'> & { links?: FooterLink['links'] }, indent = '    '): string => {
        const open = `${indent}<ptrn-footer-link label="${escapeAttr(link.label)}" href="${escapeAttr(link.href)}">`;
        if (!link.links?.length) return `${open}</ptrn-footer-link>`;
        const children = link.links.map((child) => linkHtml(child, `${indent}    `)).join('\n');
        return `${open}\n${children}\n${indent}</ptrn-footer-link>`;
    };
    const lines = [
        ...links.map((link) => linkHtml(link)),
        ...social.map(
            (entry) =>
                `    <ptrn-footer-social${attrs({ network: entry.network, href: entry.href, label: entry.label })}></ptrn-footer-social>`,
        ),
        '    <img slot="logo" src="/agency-seal.svg" alt="" />',
        ...(props.variant === 'big' ? SIGN_UP.split('\n').map((line) => `    ${line}`) : []),
    ];
    return `<ptrn-footer${attrs(footerAttributes(props))}>\n${lines.join('\n')}\n</ptrn-footer>`;
}

const USAGE = `<script type="module" src="https://cdn.jsdelivr.net/npm/@ptrn/web@${webVersion}/dist/cdn/ptrn-web.min.js"></script>

<ptrn-footer agency="Federal Agency Name" contact-heading="Agency Contact Center" phone="(800) 555-0100" email="info@agency.gov">
    <ptrn-footer-link label="Topics" href="/topics"></ptrn-footer-link>
    <ptrn-footer-link label="Services" href="/services"></ptrn-footer-link>
    <ptrn-footer-link label="About us" href="/about"></ptrn-footer-link>
    <ptrn-footer-social network="facebook" href="https://www.facebook.com/agency"></ptrn-footer-social>
    <ptrn-footer-social network="youtube" href="https://www.youtube.com/agency"></ptrn-footer-social>
    <img slot="logo" src="/agency-seal.svg" alt="" />
</ptrn-footer>`;

export const footerWc: WebComponentDemo = {
    tag: 'ptrn-footer',
    usage: USAGE,
    usageDescription:
        'No React needed. Load the elements from the hosted script as shown, or run `npm install @ptrn/web` and import the component you need. Also load the `@ptrn/styles` tokens and a theme on the page so the elements pick up the design tokens. Each link is a `ptrn-footer-link`; in the big footer, the `ptrn-footer-link` elements inside one become its column. Social links are `ptrn-footer-social`, the logo goes in the `logo` slot with an empty `alt`, and any other content (a sign-up form) sits beside the links.',
    Wrapper: FooterWc,
    toHtml: (props) => footerToHtml(props as Props),
};
