import './identifier.scss';
import { Fragment, ReactNode } from 'react';
import { ElementProps } from '-/types/common';

export type IdentifierAgency = {
    /**
     * The agency's full name.
     *
     * @required
     */
    name: string;
    /** The agency's home page. */
    href?: string;
    /** The agency's logo or seal. It is decorative: the agency name is in the text beside it. */
    logo?: ReactNode;
};

export type IdentifierLink = {
    /**
     * The text of the link.
     *
     * @required
     */
    label: string;
    /**
     * Where the link goes.
     *
     * @required
     */
    href: string;
};

export type IdentifierProps = {
    /**
     * The site's domain.
     *
     * @example
     *     domain.gov;
     *
     * @required
     */
    domain: string;
    /**
     * The agency or agencies the site belongs to. Name the parent agency first.
     *
     * @example
     *     [{ name: 'Federal Agency Name', href: '#agency' }];
     *
     * @type Array<IdentifierAgency>
     * @required
     */
    agencies: IdentifierAgency[];
    /**
     * The links every federal site must carry: About, Accessibility support, FOIA requests, No FEAR Act data, Office of
     * the Inspector General, Performance reports and Privacy policy.
     *
     * @example
     *     [
     *         { label: 'About Federal Agency Name', href: '#about' },
     *         { label: 'Accessibility support', href: '#accessibility' },
     *         { label: 'FOIA requests', href: '#foia' },
     *         { label: 'No FEAR Act data', href: '#no-fear' },
     *         { label: 'Office of the Inspector General', href: '#oig' },
     *         { label: 'Performance reports', href: '#performance' },
     *         { label: 'Privacy policy', href: '#privacy' },
     *     ];
     *
     * @type Array<IdentifierLink>
     * @required
     */
    links: IdentifierLink[];
    /**
     * The language of the fixed text around the agency names and links.
     *
     * @default en
     */
    lang?: 'en' | 'es';
    /**
     * Whether to show the line that points to USA.gov, or USAGov en Español.
     *
     * @default true
     */
    usaGov?: boolean;
    /**
     * Where the USA.gov link opens. `_blank` opens a new tab and adds `rel="noopener noreferrer"`.
     *
     * @default _self
     */
    usaGovTarget?: '_blank' | '_parent' | '_self' | '_top';
    /**
     * Whether to say the site was produced and published at taxpayer expense, which some agencies must.
     *
     * @default false
     */
    taxpayerDisclaimer?: boolean;
};

const COPY = {
    en: {
        masthead: 'Agency identifier',
        officialOf: 'An official website of the',
        and: 'and the',
        links: 'Important links',
        usaGovLabel: 'U.S. government information and services',
        usaGovText: 'Looking for U.S. government information and services?',
        usaGovLink: 'Visit USA.gov',
        usaGovHref: 'https://www.usa.gov/',
        disclaimer: 'Produced and published at taxpayer expense.',
    },
    es: {
        masthead: 'Identificador de la agencia',
        officialOf: 'Un sitio web oficial de',
        and: 'y de',
        links: 'Enlaces importantes',
        usaGovLabel: 'Información y servicios del Gobierno de EE. UU.',
        usaGovText: '¿Necesita información y servicios del Gobierno?',
        usaGovLink: 'Visite USAGov en Español',
        usaGovHref: 'https://www.usa.gov/es/',
        disclaimer: 'Producido y publicado con dinero de los contribuyentes de impuestos.',
    },
} as const;

/**
 * The band at the very bottom of a federal site that says which agency runs it, carries the links every federal site
 * must have, and points to USA.gov. Put it after the Footer.
 *
 * @example
 *     import { Identifier } from '@ptrn/react/Identifier';
 *
 *     <div style={{ width: '100%' }}>
 *         <Identifier
 *             domain="domain.gov"
 *             usaGovTarget="_blank"
 *             agencies={[{ name: 'Federal Agency Name', href: '#agency' }]}
 *             links={[
 *                 { label: 'About Federal Agency Name', href: '#about' },
 *                 { label: 'Accessibility support', href: '#accessibility' },
 *                 { label: 'FOIA requests', href: '#foia' },
 *                 { label: 'Privacy policy', href: '#privacy' },
 *             ]}
 *         />
 *     </div>;
 *
 * @uswds Identifier
 * @name Identifier
 * @phase Stable
 */
export function Identifier({
    domain,
    agencies = [],
    links = [],
    lang = 'en',
    usaGov = true,
    usaGovTarget,
    taxpayerDisclaimer = false,
    ...props
}: ElementProps<IdentifierProps, 'div'>) {
    const text = COPY[lang];
    const logos = agencies.filter((agency) => agency.logo);

    return (
        <div data-ptrn="identifier" lang={lang} {...props}>
            <section aria-label={text.masthead} data-masthead>
                {logos.length > 0 && (
                    <div data-logos>
                        {logos.map((agency, index) => (
                            <span data-logo key={`${agency.name}-${index}`}>
                                {agency.logo}
                            </span>
                        ))}
                    </div>
                )}
                <div data-identity>
                    <p data-domain>{domain}</p>
                    <p data-official>
                        {text.officialOf}{' '}
                        {agencies.map((agency, index) => (
                            <Fragment key={`${agency.name}-${index}`}>
                                {index > 0 && ` ${text.and} `}
                                {agency.href ? (
                                    <a data-no-link href={agency.href}>
                                        {agency.name}
                                    </a>
                                ) : (
                                    <span>{agency.name}</span>
                                )}
                            </Fragment>
                        ))}
                        {taxpayerDisclaimer && (
                            <>
                                {'. '}
                                <span data-disclaimer>{text.disclaimer}</span>
                            </>
                        )}
                    </p>
                </div>
            </section>
            {links.length > 0 && (
                <nav aria-label={text.links} data-links>
                    <ul>
                        {links.map((link, index) => (
                            <li key={`${link.label}-${index}`}>
                                <a data-no-link href={link.href}>
                                    {link.label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
            )}
            {usaGov && (
                <section aria-label={text.usaGovLabel} data-usagov>
                    <p>
                        {text.usaGovText}{' '}
                        <a
                            data-no-link
                            href={text.usaGovHref}
                            rel={usaGovTarget === '_blank' ? 'noopener noreferrer' : undefined}
                            target={usaGovTarget}
                        >
                            {text.usaGovLink}
                        </a>
                    </p>
                </section>
            )}
        </div>
    );
}
