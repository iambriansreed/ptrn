import { LitElement, html, nothing, type TemplateResult } from 'lit';
import { define } from '../../utils/define';
import './navigation-side-item';
import styles from './navigation-side.scss';

type Page = { label: string; href: string; current: boolean; items: Page[] };

/** The deepest level rendered, as USWDS recommends. */
const MAX_DEPTH = 3;

const ITEM = 'ptrn-navigation-side-item';

function readPages(parent: Element): Page[] {
    return [...parent.children]
        .filter((child) => child.localName === ITEM)
        .map((item) => ({
            label: item.getAttribute('label') ?? '',
            href: item.getAttribute('href') ?? '',
            current: item.hasAttribute('current'),
            items: readPages(item),
        }));
}

const holdsCurrent = (page: Page): boolean => page.items.some((child) => child.current || holdsCurrent(child));

/** The detail of the `ptrn-navigation-side` event. */
export type NavigationSideDetail = { label: string; href: string };

/**
 * A vertical list of the pages in a section of a site, nested up to three levels, with the reader's page marked. Only
 * the branch that holds the current page opens, so a long section stays short.
 *
 * How the React props carry over:
 *
 * - `items` becomes nested `ptrn-navigation-side-item` children, each with `label`, `href` and `current`
 * - `aria-label` becomes the `label` attribute, "Side navigation" by default
 * - `expandAll` becomes the `expand-all` attribute
 * - `onNavigate` becomes the cancelable `ptrn-navigation-side` event; `preventDefault()` stops the link
 *
 * @fires ptrn-navigation-side - When a link is followed, with `{ label, href }`. Cancel it to route in a single-page
 *   app.
 * @element ptrn-navigation-side
 * @slot - `ptrn-navigation-side-item` elements, top level first.
 */
export class PtrnNavigationSide extends LitElement {
    static properties = {
        label: { type: String },
        expandAll: { type: Boolean, attribute: 'expand-all', reflect: true },
        _pages: { state: true },
    };

    static styles = styles;

    /** Names the navigation landmark. Give each one a distinct name when a page has more than one. */
    declare label: string;
    /** Shows every level at once instead of only the branch that holds the current page. */
    declare expandAll: boolean;
    declare _pages: Page[];

    private readonly _observer = new MutationObserver(() => (this._pages = readPages(this)));

    constructor() {
        super();
        this.label = 'Side navigation';
        this.expandAll = false;
        this._pages = [];
    }

    connectedCallback() {
        super.connectedCallback();
        this._observer.observe(this, {
            subtree: true,
            childList: true,
            attributes: true,
            attributeFilter: ['label', 'href', 'current'],
        });
        this._pages = readPages(this);
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this._observer.disconnect();
    }

    private _onClick(page: Page, event: MouseEvent) {
        const detail: NavigationSideDetail = { label: page.label, href: page.href };
        const allowed = this.dispatchEvent(
            new CustomEvent('ptrn-navigation-side', { bubbles: true, composed: true, cancelable: true, detail }),
        );
        if (!allowed) event.preventDefault();
    }

    private _list(pages: Page[], depth: number): TemplateResult {
        return html`<ul data-level=${depth}>
            ${pages.map((page) => {
                const inBranch = holdsCurrent(page);
                const open = depth < MAX_DEPTH && page.items.length > 0 && (this.expandAll || page.current || inBranch);
                return html`<li>
                    <a
                        aria-current=${page.current ? 'page' : nothing}
                        data-current-branch=${inBranch || nothing}
                        href=${page.href}
                        @click=${(event: MouseEvent) => this._onClick(page, event)}
                        >${page.label}</a
                    >
                    ${open ? this._list(page.items, depth + 1) : nothing}
                </li>`;
            })}
        </ul>`;
    }

    render() {
        if (!this._pages.length) return nothing;
        return html`<nav aria-label=${this.label || 'Side navigation'} data-ptrn="navigation-side">
            ${this._list(this._pages, 1)}
        </nav>`;
    }
}

define('ptrn-navigation-side', PtrnNavigationSide);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-navigation-side': PtrnNavigationSide;
    }
}
