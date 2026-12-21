// cspell:ignore Español Tiếng Việt
import check from '@ptrn/icons/Check.svg';
import { html, nothing } from 'lit';
import { define } from '../../utils/define';
import { icon } from '../../utils/icon';
import { MenuButtonElement } from '../../utils/menu-button';
import './menu-language-item';
import styles from './menu-language.scss';

type Language = { label: string; lang: string; description: string; href: string; current: boolean };

/** The `detail` of `ptrn-change`. */
export type MenuLanguageChangeDetail = { lang: string; label: string; href: string };

/**
 * Lets readers switch the page to another language. Each language is written in its own script and marked with its
 * `lang`, so a reader finds their language without knowing the current one, and a screen reader pronounces it.
 *
 * With two languages it is one button that names the other language; with three or more, a button that opens a menu of
 * them with the current one checked.
 *
 * How the React props carry over:
 *
 * | React                      | Web Component                      | Note                                               |
 * | -------------------------- | ---------------------------------- | -------------------------------------------------- |
 * | `languages[]`              | child `<ptrn-menu-language-item>`s | `label`, `lang`, `description`, `href`, `current`. |
 * | `label`, `size`, `variant` | attributes of the same name        |                                                    |
 * | `placement`                | `placement` attribute              | `bottom-end` (default) or `bottom-start`.          |
 * | `onChange`                 | `ptrn-change` event                | Cancelable: cancel it to stop a link loading.      |
 *
 * @fires {CustomEvent<MenuLanguageChangeDetail>} ptrn-change - A language was chosen. Cancel it to keep a link from
 *   loading.
 * @element ptrn-menu-language
 * @slot - `ptrn-menu-language-item` elements, one per language, the current one included.
 */
export class PtrnMenuLanguage extends MenuButtonElement {
    static properties = {
        ...MenuButtonElement.properties,
        label: { type: String },
        size: { type: String, reflect: true },
        variant: { type: String, reflect: true },
        _languages: { state: true },
    };

    static styles = styles;

    /** The text on the menu's button. Write it in the page's language. */
    declare label: string;
    /** The size of the button. */
    declare size: 'large' | 'medium' | 'small' | 'x-small';
    /** The color variant of the button. */
    declare variant: 'primary' | 'secondary' | 'tertiary';
    declare _languages: Language[];

    private readonly _observer = new MutationObserver(() => this._readItems());

    constructor() {
        super();
        this.label = 'Languages';
        this.size = 'medium';
        this.variant = 'primary';
        this.placement = 'bottom-end';
        this._languages = [];
    }

    connectedCallback() {
        super.connectedCallback();
        this._observer.observe(this, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ['label', 'lang', 'description', 'href', 'current'],
        });
        this._readItems();
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this._observer.disconnect();
    }

    private _readItems() {
        this._languages = [...this.querySelectorAll(':scope > ptrn-menu-language-item')].map((item) => ({
            label: item.getAttribute('label') ?? '',
            lang: item.getAttribute('lang') ?? '',
            description: item.getAttribute('description') ?? '',
            href: item.getAttribute('href') ?? '',
            current: item.hasAttribute('current'),
        }));
    }

    protected _entries() {
        return this._languages;
    }

    /** Fires `ptrn-change`; returns false when a listener canceled it. */
    private _emit(language: Language) {
        return this.dispatchEvent(
            new CustomEvent<MenuLanguageChangeDetail>('ptrn-change', {
                bubbles: true,
                composed: true,
                cancelable: true,
                detail: { lang: language.lang, label: language.label, href: language.href },
            }),
        );
    }

    private _onToggleClick(event: MouseEvent, language: Language) {
        if (!this._emit(language)) event.preventDefault();
    }

    private _onItemClick(event: MouseEvent, language: Language) {
        const allowed = this._emit(language);
        // A link the event lets through loads the other page; keep the menu until it does. Otherwise close it.
        if (language.href && allowed) return;
        event.preventDefault();
        this._choose();
    }

    private _onItemKeyDown(event: KeyboardEvent) {
        if (event.key !== ' ') return;
        // Space chooses a link item too, as Enter does.
        event.preventDefault();
        (event.currentTarget as HTMLElement).click();
    }

    private _renderToggle(languages: Language[]) {
        const other = languages.find((language) => !language.current) ?? languages[1];
        const content = html`<span data-button-label>${other.label}</span
            ><span aria-hidden="true" data-touch-target></span>`;
        return other.href
            ? html`<a
                  data-size=${this.size}
                  data-toggle
                  data-variant=${this.variant}
                  href=${other.href}
                  hreflang=${other.lang}
                  lang=${other.lang}
                  @click=${(event: MouseEvent) => this._onToggleClick(event, other)}
                  >${content}</a
              >`
            : html`<button
                  data-size=${this.size}
                  data-toggle
                  data-variant=${this.variant}
                  lang=${other.lang}
                  type="button"
                  @click=${(event: MouseEvent) => this._onToggleClick(event, other)}
              >
                  ${content}
              </button>`;
    }

    private _renderItem(language: Language, index: number) {
        const { active, tabindex } = this._itemState(index);
        const inner = html`<span data-leading
                >${language.current ? icon(check) : html`<span data-check-space></span>`}</span
            >
            <span data-item-label><span data-text lang=${language.lang}>${language.label}</span></span>
            ${
                language.description
                    ? html`<span data-trailing><span data-description>${language.description}</span></span>`
                    : nothing
            }`;
        return language.href
            ? html`<a
                  aria-checked=${language.current ? 'true' : 'false'}
                  data-action
                  ?data-active=${active}
                  data-list-item
                  data-menu-item
                  href=${language.href}
                  hreflang=${language.lang}
                  role="menuitemradio"
                  tabindex=${tabindex}
                  @click=${(event: MouseEvent) => this._onItemClick(event, language)}
                  @keydown=${this._onItemKeyDown}
                  >${inner}</a
              >`
            : html`<button
                  aria-checked=${language.current ? 'true' : 'false'}
                  data-action
                  ?data-active=${active}
                  data-list-item
                  data-menu-item
                  role="menuitemradio"
                  tabindex=${tabindex}
                  type="button"
                  @click=${(event: MouseEvent) => this._onItemClick(event, language)}
              >
                  ${inner}
              </button>`;
    }

    render() {
        const languages = this._languages;
        const slot = html`<slot hidden @slotchange=${() => this._readItems()}></slot>`;
        if (languages.length < 2) return slot;
        if (languages.length === 2) return html`${this._renderToggle(languages)}${slot}`;
        return html`${this._renderTrigger({ label: this.label, size: this.size, variant: this.variant })}
        ${this._renderMenu(
            this.label,
            languages.map((language, index) => this._renderItem(language, index)),
        )}${slot}`;
    }
}

define('ptrn-menu-language', PtrnMenuLanguage);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-menu-language': PtrnMenuLanguage;
    }
}
