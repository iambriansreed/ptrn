import { LitElement, html, nothing } from 'lit';
import { define } from '../../utils/define';
import './identifier-agency';
import './identifier-link';
import styles from './identifier.scss';

type Agency = { name: string; href: string };
type Link = { label: string; href: string };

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
 * How the React props carry over:
 *
 * | React                | Web Component                     | Note                                            |
 * | -------------------- | --------------------------------- | ----------------------------------------------- |
 * | `domain`, `lang`     | `domain`, `lang` attributes       | `lang` keeps its HTML meaning.                  |
 * | `agencies[]`         | child `<ptrn-identifier-agency>`s | `name` and `href` on each, parent agency first. |
 * | `agencies[].logo`    | elements in the `logo` slot       | Decorative: give an `img` an empty `alt`.       |
 * | `links[]`            | child `<ptrn-identifier-link>`s   | `label` and `href` on each.                     |
 * | `usaGov` (true)      | `hide-usa-gov` attribute          | A boolean attribute cannot default to true.     |
 * | `usaGovTarget`       | `usa-gov-target` attribute        | `_blank` adds `rel="noopener noreferrer"`.      |
 * | `taxpayerDisclaimer` | `taxpayer-disclaimer` attribute   |                                                 |
 *
 * @element ptrn-identifier
 * @slot logo - The agency logos or seals, in the order of the agencies. They are decorative.
 */
export class PtrnIdentifier extends LitElement {
    static properties = {
        domain: { type: String, reflect: true },
        lang: { type: String, reflect: true },
        hideUsaGov: { type: Boolean, reflect: true, attribute: 'hide-usa-gov' },
        usaGovTarget: { type: String, attribute: 'usa-gov-target' },
        taxpayerDisclaimer: { type: Boolean, reflect: true, attribute: 'taxpayer-disclaimer' },
        _agencies: { state: true },
        _links: { state: true },
        _hasLogo: { state: true },
    };

    static styles = styles;

    /** The site's domain, such as `domain.gov`. */
    declare domain: string;
    /** The language of the fixed text around the agency names and links, `en` or `es`. */
    declare lang: string;
    /** Hides the line that points to USA.gov, or USAGov en Español. */
    declare hideUsaGov: boolean;
    /** Where the USA.gov link opens. `_blank` opens a new tab and adds `rel="noopener noreferrer"`. */
    declare usaGovTarget: '_blank' | '_parent' | '_self' | '_top' | undefined;
    /** Says the site was produced and published at taxpayer expense, which some agencies must. */
    declare taxpayerDisclaimer: boolean;
    declare _agencies: Agency[];
    declare _links: Link[];
    declare _hasLogo: boolean;

    private readonly _observer = new MutationObserver(() => this._readItems());

    constructor() {
        super();
        this.domain = '';
        this.lang = 'en';
        this.hideUsaGov = false;
        this.usaGovTarget = undefined;
        this.taxpayerDisclaimer = false;
        this._agencies = [];
        this._links = [];
        this._hasLogo = false;
    }

    connectedCallback() {
        super.connectedCallback();
        this._observer.observe(this, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ['name', 'label', 'href'],
        });
        this._readItems();
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this._observer.disconnect();
    }

    private _readItems() {
        this._agencies = [...this.querySelectorAll(':scope > ptrn-identifier-agency')].map((item) => ({
            name: item.getAttribute('name') ?? '',
            href: item.getAttribute('href') ?? '',
        }));
        this._links = [...this.querySelectorAll(':scope > ptrn-identifier-link')].map((item) => ({
            label: item.getAttribute('label') ?? '',
            href: item.getAttribute('href') ?? '',
        }));
    }

    private _onLogoChange(event: Event) {
        this._hasLogo = (event.target as HTMLSlotElement).assignedElements().length > 0;
    }

    private _renderAgencies(text: (typeof COPY)['en' | 'es']) {
        return this._agencies.map(
            (agency, index) =>
                html`${index > 0 ? ` ${text.and} ` : ''}${
                    agency.href ? html`<a href=${agency.href}>${agency.name}</a>` : html`<span>${agency.name}</span>`
                }`,
        );
    }

    render() {
        const text = COPY[this.lang === 'es' ? 'es' : 'en'];
        const blank = this.usaGovTarget === '_blank';
        return html`<div data-ptrn="identifier">
            <section aria-label=${text.masthead} data-masthead>
                <div data-logos ?hidden=${!this._hasLogo}>
                    <slot name="logo" @slotchange=${this._onLogoChange}></slot>
                </div>
                <div data-identity>
                    <p data-domain>${this.domain}</p>
                    <p data-official>
                        ${text.officialOf}
                        ${this._renderAgencies(text)}${
                            this.taxpayerDisclaimer ? html`. <span data-disclaimer>${text.disclaimer}</span>` : nothing
                        }
                    </p>
                </div>
            </section>
            ${
                this._links.length
                    ? html`<nav aria-label=${text.links} data-links>
                          <ul>
                              ${this._links.map((link) => html`<li><a href=${link.href}>${link.label}</a></li>`)}
                          </ul>
                      </nav>`
                    : nothing
            }
            ${
                this.hideUsaGov
                    ? nothing
                    : html`<section aria-label=${text.usaGovLabel} data-usagov>
                          <p>
                              ${text.usaGovText}
                              <a
                                  href=${text.usaGovHref}
                                  rel=${blank ? 'noopener noreferrer' : nothing}
                                  target=${this.usaGovTarget ?? nothing}
                                  >${text.usaGovLink}</a
                              >
                          </p>
                      </section>`
            }
        </div>`;
    }
}

define('ptrn-identifier', PtrnIdentifier);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-identifier': PtrnIdentifier;
    }
}
