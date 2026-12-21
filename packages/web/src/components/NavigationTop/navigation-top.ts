import close from '@ptrn/icons/Close.svg';
import expandMore from '@ptrn/icons/ExpandMore.svg';
import menu from '@ptrn/icons/Menu.svg';
import search from '@ptrn/icons/Search.svg';
import { LitElement, html, nothing } from 'lit';
import { define } from '../../utils/define';
import { emit } from '../../utils/emit';
import { icon } from '../../utils/icon';
import './navigation-top-item';
import './navigation-top-link';
import styles from './navigation-top.scss';

type Link = { label: string; href: string; current: boolean };
type NavSection = Link & { items: Link[] };

/**
 * Whether the wide, one-row bar cannot fit its site name, items and secondary links and search. It measures content
 * widths, which are the same in either layout, so switching to the crowded layout does not switch it back. In the
 * narrow layout (behind the menu button) it is never crowded.
 */
function isCrowded(root: Element) {
    const primary = root.querySelector<HTMLElement>('[data-primary]');
    if (!primary || getComputedStyle(primary).display !== 'flex') return false;
    const width = (element: Element | null | undefined) => element?.getBoundingClientRect().width ?? 0;
    const items = [...primary.children].reduce((total, item) => total + width(item), 0);
    const needed =
        width(root.querySelector('[data-identity] a')) + items + width(root.querySelector('[data-secondary]'));
    return needed > root.getBoundingClientRect().width + 1;
}

export type NavigationTopSearchDetail = { query: string };

const readLink = (element: Element): Link => ({
    label: element.getAttribute('label') ?? '',
    href: element.getAttribute('href') ?? '',
    current: element.hasAttribute('current'),
});

/**
 * The header of a site: the site name and logo, the primary navigation with dropdowns or megamenus, and optional
 * secondary links and search. Below 48rem of its own width the navigation folds behind one button.
 *
 * How the React props carry over:
 *
 * - `title` becomes `site-title` (a `title` attribute would show the browser's tooltip over the whole header).
 * - `items` becomes `ptrn-navigation-top-item` child elements (`label`, `href`, `current`); an item's `items` are
 *   `ptrn-navigation-top-link` elements inside it.
 * - `secondaryItems` becomes `ptrn-navigation-top-link` children of the header itself.
 * - `logo` is the `logo` slot.
 * - `onSearch` becomes the `search` attribute, which shows the search form, and the `ptrn-search` event.
 * - `menuLabel` and `searchLabel` become `menu-label` and `search-label`; `href`, `variant`, `megamenu` and `label` keep
 *   their names.
 *
 * @fires {CustomEvent<{ query: string }>} ptrn-search - When the search form is sent, with the query.
 * @element ptrn-navigation-top
 * @slot logo - A logo shown before the site name, such as an agency seal. Give it an empty alt: the name follows it.
 */
export class PtrnNavigationTop extends LitElement {
    static properties = {
        siteTitle: { type: String, attribute: 'site-title' },
        href: { type: String },
        variant: { type: String, reflect: true },
        megamenu: { type: Boolean, reflect: true },
        search: { type: Boolean, reflect: true },
        label: { type: String },
        menuLabel: { type: String, attribute: 'menu-label' },
        searchLabel: { type: String, attribute: 'search-label' },
        _items: { state: true },
        _secondary: { state: true },
        _menuOpen: { state: true },
        _openIndex: { state: true },
        _hasLogo: { state: true },
        _crowded: { state: true },
    };

    static styles = styles;

    /** The name of the site, which links home. */
    declare siteTitle: string;
    /** Where the site name links. */
    declare href: string;
    /**
     * `basic` puts the navigation on the same row as the site name. `extended` gives the navigation its own row under a
     * taller identity row, with room for secondary links and search.
     */
    declare variant: 'basic' | 'extended';
    /** Opens dropdowns as a full-width panel with the links in columns, for sites with many pages per section. */
    declare megamenu: boolean;
    /** Shows a search form, which fires `ptrn-search` with the query. */
    declare search: boolean;
    /** The accessible name of the navigation landmark. */
    declare label: string;
    /** The text of the button that opens the navigation on narrow screens. */
    declare menuLabel: string;
    /** The accessible name of the search field and its button. */
    declare searchLabel: string;
    declare _items: NavSection[];
    declare _secondary: Link[];
    declare _menuOpen: boolean;
    declare _openIndex: number | null;
    declare _hasLogo: boolean;

    private readonly _observer = new MutationObserver(() => this._readItems());

    /** A pointer down anywhere outside the header closes an open dropdown. */
    private readonly _onDocumentPointerDown = (event: PointerEvent) => {
        if (this._openIndex !== null && !event.composedPath().includes(this)) this._openIndex = null;
    };

    constructor() {
        super();
        this.siteTitle = '';
        this.href = '/';
        this.variant = 'basic';
        this.megamenu = false;
        this.search = false;
        this.label = 'Primary';
        this.menuLabel = 'Menu';
        this.searchLabel = 'Search';
        this._items = [];
        this._secondary = [];
        this._menuOpen = false;
        this._openIndex = null;
        this._hasLogo = false;
        this._crowded = false;
        this.addEventListener('keydown', (event) => this._onKeyDown(event));
        this.addEventListener('focusout', (event) => {
            // Focus leaving the header closes an open dropdown. A target in the shadow root is retargeted to the host.
            if (!this._contains(event.relatedTarget)) this._openIndex = null;
        });
    }

    /** Whether the basic bar's navigation takes a row of its own, because one row cannot hold everything. */
    declare _crowded: boolean;
    private _resizeObserver: ResizeObserver | undefined;

    private _measure = () => {
        const header = this.renderRoot.querySelector('header');
        this._crowded = !!header && this.variant !== 'extended' && isCrowded(header);
    };

    protected firstUpdated() {
        this._resizeObserver = new ResizeObserver(this._measure);
        this._resizeObserver.observe(this);
    }

    protected updated(changed: Map<PropertyKey, unknown>) {
        if (!changed.has('_crowded')) this._measure();
    }

    connectedCallback() {
        super.connectedCallback();
        this._observer.observe(this, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ['label', 'href', 'current'],
        });
        this._readItems();
        document.addEventListener('pointerdown', this._onDocumentPointerDown);
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this._observer.disconnect();
        this._resizeObserver?.disconnect();
        document.removeEventListener('pointerdown', this._onDocumentPointerDown);
    }

    /** Whether a node is inside the header, its shadow root included. */
    private _contains(node: EventTarget | null) {
        return node instanceof Node && (this.contains(node) || !!this.shadowRoot?.contains(node));
    }

    private _readItems() {
        this._items = [...this.querySelectorAll(':scope > ptrn-navigation-top-item')].map((item) => ({
            ...readLink(item),
            items: [...item.querySelectorAll(':scope > ptrn-navigation-top-link')].map(readLink),
        }));
        this._secondary = [...this.querySelectorAll(':scope > ptrn-navigation-top-link')].map(readLink);
    }

    private _onKeyDown(event: KeyboardEvent) {
        if (event.key !== 'Escape') return;
        if (this._openIndex !== null) {
            this.shadowRoot?.querySelector<HTMLButtonElement>(`#item-${this._openIndex}`)?.focus();
            this._openIndex = null;
            return;
        }
        if (this._menuOpen) {
            this._menuOpen = false;
            this.shadowRoot?.querySelector<HTMLButtonElement>('[data-menu-button]')?.focus();
        }
    }

    private _onSubmit(event: SubmitEvent) {
        event.preventDefault();
        const form = event.currentTarget as HTMLFormElement;
        const query = new FormData(form).get('query');
        emit<NavigationTopSearchDetail>(this, 'ptrn-search', { query: typeof query === 'string' ? query : '' });
        form.reset();
    }

    private _renderItem(item: NavSection, index: number) {
        const current = item.current || item.items.some((link) => link.current);
        if (!item.items.length) {
            return html`<li>
                <a
                    aria-current=${item.current ? 'page' : nothing}
                    ?data-current=${current}
                    data-item
                    href=${item.href || nothing}
                    >${item.label}</a
                >
            </li>`;
        }
        const open = this._openIndex === index;
        return html`<li ?data-open=${open}>
            <button
                aria-controls=${`submenu-${index}`}
                aria-expanded=${String(open)}
                ?data-current=${current}
                data-item
                id=${`item-${index}`}
                type="button"
                @click=${() => {
                    this._openIndex = open ? null : index;
                }}
            >
                <span>${item.label}</span>${icon(expandMore)}
            </button>
            <div data-submenu ?hidden=${!open} id=${`submenu-${index}`}>
                <ul>
                    ${item.items.map(
                        (link) =>
                            html`<li>
                                <a aria-current=${link.current ? 'page' : nothing} href=${link.href}>${link.label}</a>
                            </li>`,
                    )}
                </ul>
            </div>
        </li>`;
    }

    render() {
        const hasSecondary = this._secondary.length > 0 || this.search;
        return html`<header
            ?data-crowded=${this._crowded}
            ?data-megamenu=${this.megamenu}
            ?data-menu-open=${this._menuOpen}
            data-variant=${this.variant}
        >
            <div data-layout>
                <div data-identity>
                    <a href=${this.href}
                        ><span data-logo ?hidden=${!this._hasLogo}
                            ><slot
                                name="logo"
                                @slotchange=${(event: Event) => {
                                    this._hasLogo = (event.target as HTMLSlotElement).assignedElements().length > 0;
                                }}
                            ></slot></span
                        ><span data-title>${this.siteTitle}</span></a
                    >
                </div>
                <button
                    aria-controls="menu"
                    aria-expanded=${String(this._menuOpen)}
                    data-menu-button
                    type="button"
                    @click=${() => {
                        this._menuOpen = !this._menuOpen;
                    }}
                >
                    ${icon(this._menuOpen ? close : menu)}<span>${this.menuLabel}</span>
                </button>
                <div data-menu id="menu">
                    <nav aria-label=${this.label}>
                        <ul data-primary>
                            ${this._items.map((item, index) => this._renderItem(item, index))}
                        </ul>
                    </nav>
                    ${
                        hasSecondary
                            ? html`<div data-secondary>
                                  ${
                                      this._secondary.length
                                          ? html`<ul data-secondary-links>
                                                ${this._secondary.map(
                                                    (link) =>
                                                        html`<li>
                                                            <a
                                                                aria-current=${link.current ? 'page' : nothing}
                                                                href=${link.href}
                                                                >${link.label}</a
                                                            >
                                                        </li>`,
                                                )}
                                            </ul>`
                                          : nothing
                                  }
                                  ${
                                      this.search
                                          ? html`<form
                                                aria-label=${this.searchLabel}
                                                data-search
                                                role="search"
                                                @submit=${this._onSubmit}
                                            >
                                                <input aria-label=${this.searchLabel} name="query" type="search" />
                                                <button aria-label=${this.searchLabel} type="submit">
                                                    ${icon(search)}
                                                </button>
                                            </form>`
                                          : nothing
                                  }
                              </div>`
                            : nothing
                    }
                </div>
            </div>
        </header>`;
    }
}

define('ptrn-navigation-top', PtrnNavigationTop);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-navigation-top': PtrnNavigationTop;
    }
}
