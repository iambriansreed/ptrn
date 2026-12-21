import './footer.scss';
import { SvgArrowUpward } from '@ptrn/icons/ArrowUpward';
import { SvgFacebook } from '@ptrn/icons/Facebook';
import { SvgGithub } from '@ptrn/icons/Github';
import { SvgInstagram } from '@ptrn/icons/Instagram';
import { SvgLinkedin } from '@ptrn/icons/Linkedin';
import { SvgRssFeed } from '@ptrn/icons/RssFeed';
import { SvgX } from '@ptrn/icons/X';
import { SvgYoutube } from '@ptrn/icons/Youtube';
import { ComponentType, ReactNode, SVGProps } from 'react';
import { ElementProps } from '-/types/common';

export type FooterLink = {
    /**
     * The text of the link, or the heading of its column in the big footer.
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
    /**
     * The links under this one. The big footer sets them in a column headed by this link; the slim and medium footers
     * show only this link.
     *
     * @type Array<FooterLink>
     */
    links?: Omit<FooterLink, 'links'>[];
};

export type FooterSocialNetwork = 'facebook' | 'github' | 'instagram' | 'linkedin' | 'rss' | 'x' | 'youtube';

export type FooterSocialLink = {
    /**
     * The network, which picks the icon.
     *
     * @required
     */
    network: FooterSocialNetwork;
    /**
     * The agency's page on the network.
     *
     * @required
     */
    href: string;
    /** The accessible name of the link. Defaults to the network's name, such as "Facebook". */
    label?: string;
};

export type FooterProps = {
    /**
     * `slim` is one row of links with the contact details beside them. `medium` gives the links more room. `big` sets
     * the links in columns under headings, with room for `children` such as a sign-up form.
     *
     * @default medium
     */
    variant?: 'big' | 'medium' | 'slim';
    /**
     * The footer navigation. In the big footer, links with `links` become columns.
     *
     * @example
     *     [
     *         { label: 'Topics', href: '#topics' },
     *         { label: 'Services', href: '#services' },
     *         { label: 'Data', href: '#data' },
     *         { label: 'About us', href: '#about' },
     *     ];
     *
     * @type Array<FooterLink>
     * @required
     */
    links: FooterLink[];
    /**
     * The name of the agency, shown with the logo.
     *
     * @example
     *     Federal Agency Name
     */
    agency?: string;
    /** The agency's logo or seal. It is decorative: the agency name sits beside it. */
    logo?: ReactNode;
    /**
     * Links to the agency on social networks, shown as icons.
     *
     * @type Array<FooterSocialLink>
     */
    social?: FooterSocialLink[];
    /**
     * The heading over the phone number and email, such as "Agency Contact Center".
     *
     * @example
     *     Agency Contact Center
     */
    contactHeading?: string;
    /**
     * A phone number, linked with tel:.
     *
     * @example
     *     (800) 555-0100
     */
    phone?: string;
    /**
     * An email address, linked with mailto:.
     *
     * @example
     *     info@agency.gov
     */
    email?: string;
    /**
     * Whether to show a "Return to top" link above the footer.
     *
     * @default true
     */
    returnToTop?: boolean;
    /**
     * The text of the return to top link.
     *
     * @default Return to top
     */
    returnToTopLabel?: string;
    /**
     * The heading level of the column headings in the big footer.
     *
     * @default 2
     */
    headingLevel?: 2 | 3 | 4 | 5 | 6;
    /**
     * The accessible name of the footer navigation.
     *
     * @default Footer
     */
    label?: string;
    /** Extra content beside the links, such as a newsletter sign-up form. */
    children?: ReactNode;
};

const SOCIAL: Record<FooterSocialNetwork, { name: string; Icon: ComponentType<SVGProps<SVGSVGElement>> }> = {
    facebook: { name: 'Facebook', Icon: SvgFacebook },
    github: { name: 'GitHub', Icon: SvgGithub },
    instagram: { name: 'Instagram', Icon: SvgInstagram },
    linkedin: { name: 'LinkedIn', Icon: SvgLinkedin },
    rss: { name: 'RSS', Icon: SvgRssFeed },
    x: { name: 'X', Icon: SvgX },
    youtube: { name: 'YouTube', Icon: SvgYoutube },
};

/**
 * The bottom of a site: a "Return to top" link, the footer navigation, and the agency's name, logo, social links and
 * contact details. Pick how much room the links get with `variant`.
 *
 * @example
 *     import { Footer } from '@ptrn/react/Footer';
 *
 *     <div style={{ width: '100%' }}>
 *         <Footer
 *             variant="medium"
 *             agency="Federal Agency Name"
 *             links={[
 *                 { label: 'Topics', href: '#topics' },
 *                 { label: 'Services', href: '#services' },
 *                 { label: 'About us', href: '#about' },
 *             ]}
 *             social={[
 *                 { network: 'facebook', href: '#facebook' },
 *                 { network: 'youtube', href: '#youtube' },
 *             ]}
 *             contactHeading="Agency Contact Center"
 *             phone="(800) 555-0100"
 *             email="info@agency.gov"
 *         />
 *     </div>;
 *
 * @uswds Footer
 * @name Footer
 * @phase Stable
 */
export function Footer({
    variant = 'medium',
    links = [],
    agency,
    logo,
    social = [],
    contactHeading,
    phone,
    email,
    returnToTop = true,
    returnToTopLabel = 'Return to top',
    headingLevel = 2,
    label = 'Footer',
    children,
    ...props
}: ElementProps<FooterProps, 'footer'>) {
    const Heading = `h${headingLevel}` as 'h2';
    const hasContact = !!(contactHeading || phone || email);

    const contact = hasContact && (
        <div data-contact>
            {contactHeading && <p data-contact-heading>{contactHeading}</p>}
            {(phone || email) && (
                <address>
                    {phone && (
                        <a data-no-link href={`tel:${phone.replace(/[^\d+]/g, '')}`}>
                            {phone}
                        </a>
                    )}
                    {email && (
                        <a data-no-link href={`mailto:${email}`}>
                            {email}
                        </a>
                    )}
                </address>
            )}
        </div>
    );

    return (
        <footer data-ptrn="footer" data-variant={variant} {...props}>
            {returnToTop && (
                <div data-return>
                    <a data-no-link href="#top">
                        <SvgArrowUpward aria-hidden />
                        {returnToTopLabel}
                    </a>
                </div>
            )}
            <div data-primary>
                <nav aria-label={label}>
                    {variant === 'big' ? (
                        <div data-columns>
                            {links.map((link, index) => (
                                <section key={`${link.label}-${index}`}>
                                    <Heading data-heading>
                                        <a data-no-link href={link.href}>
                                            {link.label}
                                        </a>
                                    </Heading>
                                    {!!link.links?.length && (
                                        <ul>
                                            {link.links.map((child, childIndex) => (
                                                <li key={`${child.label}-${childIndex}`}>
                                                    <a data-no-link href={child.href}>
                                                        {child.label}
                                                    </a>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </section>
                            ))}
                        </div>
                    ) : (
                        <ul data-links>
                            {links.map((link, index) => (
                                <li key={`${link.label}-${index}`}>
                                    <a data-no-link href={link.href}>
                                        {link.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}
                </nav>
                {variant === 'slim' && contact}
                {children && <div data-aside>{children}</div>}
            </div>
            {(agency || logo || social.length > 0 || (variant !== 'slim' && hasContact)) && (
                <div data-secondary>
                    {(agency || logo) && (
                        <div data-agency>
                            {logo && <span data-logo>{logo}</span>}
                            {agency && <span data-agency-name>{agency}</span>}
                        </div>
                    )}
                    {(social.length > 0 || (variant !== 'slim' && hasContact)) && (
                        <div data-reach>
                            {social.length > 0 && (
                                <ul data-social>
                                    {social.map(({ network, href, label: socialLabel }, index) => {
                                        const { name, Icon } = SOCIAL[network];
                                        return (
                                            <li key={`${network}-${index}`}>
                                                <a aria-label={socialLabel || name} data-no-link href={href}>
                                                    <Icon aria-hidden />
                                                </a>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                            {variant !== 'slim' && contact}
                        </div>
                    )}
                </div>
            )}
        </footer>
    );
}
