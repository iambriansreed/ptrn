import arrowUpward from '@ptrn/icons/ArrowUpward.svg';
import facebook from '@ptrn/icons/Facebook.svg';
import github from '@ptrn/icons/Github.svg';
import instagram from '@ptrn/icons/Instagram.svg';
import linkedin from '@ptrn/icons/Linkedin.svg';
import rssFeed from '@ptrn/icons/RssFeed.svg';
import xIcon from '@ptrn/icons/X.svg';
import youtube from '@ptrn/icons/Youtube.svg';
import { LitElement, html, nothing } from 'lit';
import { literal, html as staticHtml } from 'lit/static-html.js';
import { define } from '../../utils/define';
import { icon } from '../../utils/icon';
import './footer-link';
import './footer-social';
import styles from './footer.scss';

type Link = { label: string; href: string; links: { label: string; href: string }[] };
type Social = { network: string; href: string; label: string };

const SOCIAL: Record<string, { name: string; svg: string }> = {
    facebook: { name: 'Facebook', svg: facebook },
    github: { name: 'GitHub', svg: github },
    instagram: { name: 'Instagram', svg: instagram },
    linkedin: { name: 'LinkedIn', svg: linkedin },
    rss: { name: 'RSS', svg: rssFeed },
    x: { name: 'X', svg: xIcon },
    youtube: { name: 'YouTube', svg: youtube },
};

const HEADINGS = { 2: literal`h2`, 3: literal`h3`, 4: literal`h4`, 5: literal`h5`, 6: literal`h6` };

/** `<ptrn-footer-link>` children of an element, as data. */
const readLinks = (parent: Element): Link[] =>
    [...parent.querySelectorAll(':scope > ptrn-footer-link')].map((item) => ({
        label: item.getAttribute('label') ?? '',
        href: item.getAttribute('href') ?? '',
        links: readLinks(item),
    }));

/**
 * The bottom of a site: a "Return to top" link, the footer navigation, and the agency's name, logo, social links and
 * contact details. Pick how much room the links get with `variant`.
 *
 * How the React props carry over:
 *
 * - `links` becomes `ptrn-footer-link` child elements (`label`, `href`); a link's `links` are `ptrn-footer-link` elements
 *   inside it.
 * - `social` becomes `ptrn-footer-social` child elements (`network`, `href`, `label`).
 * - `logo` is the `logo` slot, and `children` the default slot.
 * - `returnToTop` (default true) becomes `hide-return-to-top`; `returnToTopLabel`, `contactHeading` and `headingLevel`
 *   become `return-to-top-label`, `contact-heading` and `heading-level`.
 * - `variant`, `agency`, `phone`, `email` and `label` become attributes of the same name.
 *
 * @element ptrn-footer
 * @slot - Extra content beside the links, such as a newsletter sign-up form.
 * @slot logo - The agency's logo or seal. It is decorative: the agency name sits beside it.
 */
export class PtrnFooter extends LitElement {
    static properties = {
        variant: { type: String, reflect: true },
        agency: { type: String },
        contactHeading: { type: String, attribute: 'contact-heading' },
        phone: { type: String },
        email: { type: String },
        hideReturnToTop: { type: Boolean, attribute: 'hide-return-to-top' },
        returnToTopLabel: { type: String, attribute: 'return-to-top-label' },
        headingLevel: { type: Number, attribute: 'heading-level' },
        label: { type: String },
        _links: { state: true },
        _social: { state: true },
        _hasLogo: { state: true },
        _hasAside: { state: true },
    };

    static styles = styles;

    /**
     * `slim` is one row of links with the contact details beside them. `medium` gives the links more room. `big` sets
     * the links in columns under headings, with room for slotted content such as a sign-up form.
     */
    declare variant: 'big' | 'medium' | 'slim';
    /** The name of the agency, shown with the logo. */
    declare agency: string;
    /** The heading over the phone number and email, such as "Agency Contact Center". */
    declare contactHeading: string;
    /** A phone number, linked with tel:. */
    declare phone: string;
    /** An email address, linked with mailto:. */
    declare email: string;
    /** Hides the "Return to top" link above the footer. */
    declare hideReturnToTop: boolean;
    /** The text of the return to top link. */
    declare returnToTopLabel: string;
    /** The heading level of the column headings in the big footer. */
    declare headingLevel: 2 | 3 | 4 | 5 | 6;
    /** The accessible name of the footer navigation. */
    declare label: string;
    declare _links: Link[];
    declare _social: Social[];
    declare _hasLogo: boolean;
    declare _hasAside: boolean;

    private readonly _observer = new MutationObserver(() => this._readItems());

    constructor() {
        super();
        this.variant = 'medium';
        this.agency = '';
        this.contactHeading = '';
        this.phone = '';
        this.email = '';
        this.hideReturnToTop = false;
        this.returnToTopLabel = 'Return to top';
        this.headingLevel = 2;
        this.label = 'Footer';
        this._links = [];
        this._social = [];
        this._hasLogo = false;
        this._hasAside = false;
    }

    connectedCallback() {
        super.connectedCallback();
        this._observer.observe(this, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ['label', 'href', 'network'],
        });
        this._readItems();
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this._observer.disconnect();
    }

    private _readItems() {
        this._links = readLinks(this);
        this._social = [...this.querySelectorAll(':scope > ptrn-footer-social')].map((item) => ({
            network: item.getAttribute('network') ?? '',
            href: item.getAttribute('href') ?? '',
            label: item.getAttribute('label') ?? '',
        }));
    }

    private _renderLinks() {
        if (this.variant !== 'big') {
            return html`<ul data-links>
                ${this._links.map((link) => html`<li><a href=${link.href}>${link.label}</a></li>`)}
            </ul>`;
        }
        const heading = HEADINGS[this.headingLevel] ?? HEADINGS[2];
        return html`<div data-columns>
            ${this._links.map(
                (link) =>
                    html`<section>
                        ${staticHtml`<${heading} data-heading><a href=${link.href}>${link.label}</a></${heading}>`}
                        ${
                            link.links.length
                                ? html`<ul>
                                      ${link.links.map((child) => html`<li><a href=${child.href}>${child.label}</a></li>`)}
                                  </ul>`
                                : nothing
                        }
                    </section>`,
            )}
        </div>`;
    }

    private _renderContact() {
        const { contactHeading, phone, email } = this;
        if (!contactHeading && !phone && !email) return nothing;
        return html`<div data-contact>
            ${contactHeading ? html`<p data-contact-heading>${contactHeading}</p>` : nothing}
            ${
                phone || email
                    ? html`<address>
                          ${phone ? html`<a href=${`tel:${phone.replace(/[^\d+]/g, '')}`}>${phone}</a>` : nothing}
                          ${email ? html`<a href=${`mailto:${email}`}>${email}</a>` : nothing}
                      </address>`
                    : nothing
            }
        </div>`;
    }

    private _renderSocial() {
        if (!this._social.length) return nothing;
        return html`<ul data-social>
            ${this._social.map(({ network, href, label }) => {
                const entry = SOCIAL[network];
                return entry
                    ? html`<li><a aria-label=${label || entry.name} href=${href}>${icon(entry.svg)}</a></li>`
                    : nothing;
            })}
        </ul>`;
    }

    render() {
        const slim = this.variant === 'slim';
        const hasContact = !!(this.contactHeading || this.phone || this.email);
        const hasReach = this._social.length > 0 || (!slim && hasContact);
        // The logo slot stays in the tree so the footer notices a logo arriving; its row shows when there is one.
        const hasAgency = !!this.agency || this._hasLogo;
        return html`<footer data-variant=${this.variant}>
            ${
                this.hideReturnToTop
                    ? nothing
                    : html`<div data-return><a href="#top">${icon(arrowUpward)}${this.returnToTopLabel}</a></div>`
            }
            <div data-primary>
                <nav aria-label=${this.label}>${this._renderLinks()}</nav>
                ${slim ? this._renderContact() : nothing}
                <div data-aside ?hidden=${!this._hasAside}>
                    <slot
                        @slotchange=${(event: Event) => {
                            this._hasAside = (event.target as HTMLSlotElement)
                                .assignedNodes()
                                .some((node) => node instanceof Element && !node.localName.startsWith('ptrn-footer-'));
                        }}
                    ></slot>
                </div>
            </div>
            <div data-secondary ?hidden=${!hasAgency && !hasReach}>
                <div data-agency ?hidden=${!hasAgency}>
                    <span data-logo ?hidden=${!this._hasLogo}
                        ><slot
                            name="logo"
                            @slotchange=${(event: Event) => {
                                this._hasLogo = (event.target as HTMLSlotElement).assignedElements().length > 0;
                            }}
                        ></slot
                    ></span>
                    ${this.agency ? html`<span data-agency-name>${this.agency}</span>` : nothing}
                </div>
                ${
                    hasReach
                        ? html`<div data-reach>${this._renderSocial()}${slim ? nothing : this._renderContact()}</div>`
                        : nothing
                }
            </div>
        </footer>`;
    }
}

define('ptrn-footer', PtrnFooter);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-footer': PtrnFooter;
    }
}
