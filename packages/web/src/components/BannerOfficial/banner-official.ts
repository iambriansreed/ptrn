import accountBalance from '@ptrn/icons/AccountBalance.svg';
import expandMore from '@ptrn/icons/ExpandMore.svg';
import lockIcon from '@ptrn/icons/Lock.svg';
import { LitElement, html, svg, TemplateResult } from 'lit';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { define } from '../../utils/define';
import { emit } from '../../utils/emit';
import { icon } from '../../utils/icon';
import { uniqueId } from '../../utils/id';
import styles from './banner-official.scss';

export type BannerOfficialDomain = 'gov' | 'mil';

type Copy = {
    label: string;
    official: string;
    toggle: string;
    domainHeading: string;
    domainBody: TemplateResult;
    httpsHeading: string;
    httpsBody: TemplateResult;
};

const US_FLAG = svg`<svg aria-hidden="true" data-flag height="11" viewBox="0 0 16 11" width="16">
    <rect fill="#b22234" height="11" width="16" />
    ${[1, 3, 5, 7, 9, 11].map(
        (stripe) => svg`<rect fill="#fff" height=${11 / 13} width="16" y=${(stripe * 11) / 13} />`,
    )}
    <rect fill="#3c3b6e" height=${(7 * 11) / 13} width="6.4" />
</svg>`;

const lock = (label: string) =>
    html`<span data-lock>${unsafeSVG(lockIcon.replace('<svg', `<svg role="img" aria-label="${label}"`))}</span>`;

/** The official wording, from the USWDS banner; the same text as the React component. */
function copy(lang: string, domain: BannerOfficialDomain): Copy {
    const tld = `.${domain}`;
    if (lang === 'es') {
        return {
            label: 'Un sitio oficial del Gobierno de Estados Unidos',
            official: 'Un sitio oficial del Gobierno de Estados Unidos',
            toggle: 'Así es como usted puede verificarlo',
            domainHeading: `Los sitios web oficiales usan ${tld}`,
            domainBody:
                domain === 'mil'
                    ? html`Un sitio web <strong>${tld}</strong> pertenece a una organización oficial del Departamento de
                          Defensa de EE. UU.`
                    : html`Un sitio web <strong>${tld}</strong> pertenece a una organización oficial del Gobierno de
                          Estados Unidos.`,
            httpsHeading: `Los sitios web seguros ${tld} usan HTTPS`,
            httpsBody: html`Un <strong>candado</strong> (${lock('Candado cerrado')}) o
                <strong>https://</strong> significa que usted se conectó de forma segura a un sitio web ${tld}. Comparta
                información sensible sólo en sitios web oficiales y seguros.`,
        };
    }
    return {
        label: 'Official website of the United States government',
        official: 'An official website of the United States government',
        toggle: "Here's how you know",
        domainHeading: `Official websites use ${tld}`,
        domainBody:
            domain === 'mil'
                ? html`A <strong>${tld}</strong> website belongs to an official U.S. Department of Defense organization.`
                : html`A <strong>${tld}</strong> website belongs to an official government organization in the United
                      States.`,
        httpsHeading: `Secure ${tld} websites use HTTPS`,
        httpsBody: html`A <strong>lock</strong> (${lock('Locked padlock')}) or <strong>https://</strong> means you’ve
            safely connected to the ${tld} website. Share sensitive information only on official, secure websites.`,
    };
}

/**
 * The bar at the very top of a U.S. government site that says it is official, with a "Here's how you know" panel that
 * explains the .gov or .mil domain and HTTPS. The wording is fixed by the government, so it is chosen with `domain` and
 * `lang`, not written by hand.
 *
 * How the React props carry over:
 *
 * - `domain` and `lang` become attributes of the same name. `lang` keeps its HTML meaning: the language of the element.
 * - `defaultOpen` becomes the `open` attribute, which also reflects the panel's state, as on `<details>`.
 *
 * @fires {CustomEvent<{ open: boolean }>} ptrn-toggle - The toggle opened or closed the panel.
 * @element ptrn-banner-official
 */
export class PtrnBannerOfficial extends LitElement {
    static properties = {
        domain: { type: String, reflect: true },
        lang: { type: String, reflect: true },
        open: { type: Boolean, reflect: true },
    };

    static styles = styles;

    /** The top-level domain of the site, `gov` or `mil`, which picks the wording. */
    declare domain: BannerOfficialDomain;
    /** The language of the banner, `en` or `es`. */
    declare lang: string;
    /** Whether the "Here's how you know" panel is open. */
    declare open: boolean;

    private readonly _panelId = uniqueId('ptrn-banner-official-panel');

    constructor() {
        super();
        this.domain = 'gov';
        this.lang = 'en';
        this.open = false;
    }

    private _toggle() {
        this.open = !this.open;
        emit(this, 'ptrn-toggle', { open: this.open });
    }

    render() {
        const text = copy(this.lang, this.domain === 'mil' ? 'mil' : 'gov');
        return html`<section
            aria-label=${text.label}
            data-domain=${this.domain}
            ?data-open=${this.open}
            data-ptrn="banner-official"
        >
            <div data-bar>
                ${US_FLAG}
                <span data-official>${text.official}</span>
                <button
                    aria-controls=${this._panelId}
                    aria-expanded=${this.open ? 'true' : 'false'}
                    data-toggle
                    type="button"
                    @click=${this._toggle}
                >
                    <span>${text.toggle}</span>${icon(expandMore)}
                </button>
            </div>
            <div data-panel ?hidden=${!this.open} id=${this._panelId}>
                <div data-guidance>
                    <span aria-hidden="true" data-icon>${unsafeSVG(accountBalance)}</span>
                    <p><strong>${text.domainHeading}</strong><br />${text.domainBody}</p>
                </div>
                <div data-guidance>
                    <span aria-hidden="true" data-icon>${unsafeSVG(lockIcon)}</span>
                    <p><strong>${text.httpsHeading}</strong><br />${text.httpsBody}</p>
                </div>
            </div>
        </section>`;
    }
}

define('ptrn-banner-official', PtrnBannerOfficial);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-banner-official': PtrnBannerOfficial;
    }
}
