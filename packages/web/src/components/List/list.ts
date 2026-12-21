import { LitElement, html, nothing } from 'lit';
import { unsafeSVG } from 'lit/directives/unsafe-svg.js';
import { html as staticHtml, unsafeStatic } from 'lit/static-html.js';
import { define } from '../../utils/define';
import './list-entry';
import styles from './list.scss';

type Entry = { label: string; description?: string; icon?: string; iconColor?: string; iconLabel?: string };

/** An svg's markup, hidden from assistive technology like the React icons. */
const iconMarkup = (svg: Element | null) => svg?.outerHTML.replace('<svg', '<svg aria-hidden="true"');

/**
 * A bulleted or numbered list, styled to the type scale. Give it an icon and the bullets become icons: a checklist of
 * what to bring, the dos and don'ts of a form, the steps of a process.
 *
 * How the React props carry over:
 *
 * - `items` becomes `ptrn-list-entry` child elements, each with `label`, `description`, `icon-color` and `icon-label`; an
 *   `svg` inside an entry is its icon.
 * - `icon` becomes an `svg` child of the list in the `icon` slot, copied to every entry without its own.
 * - `ordered` becomes the `ordered` boolean attribute; `variant`, `size` and `iconColor` become `variant`, `size` and
 *   `icon-color`.
 *
 * @element ptrn-list
 * @slot - `ptrn-list-entry` elements, first item first.
 * @slot icon - An svg in place of every bullet.
 */
export class PtrnList extends LitElement {
    static properties = {
        ordered: { type: Boolean, reflect: true },
        variant: { type: String, reflect: true },
        size: { type: String, reflect: true },
        iconColor: { type: String, reflect: true, attribute: 'icon-color' },
        _items: { state: true },
        _icon: { state: true },
    };

    static styles = styles;

    /** Numbers the items (an `ol`) instead of bulleting them. */
    declare ordered: boolean;
    /** `unstyled` drops the bullets or numbers and the indent. */
    declare variant: 'default' | 'unstyled';
    /** The size of the icons and the text beside them. */
    declare size: 'large' | 'medium' | 'small';
    /** The color of the icons: a theme color family such as `success` or `error`. */
    declare iconColor: string;
    declare _items: Entry[];
    declare _icon: string | undefined;

    private readonly _observer = new MutationObserver(() => this._read());

    constructor() {
        super();
        this.ordered = false;
        this.variant = 'default';
        this.size = 'medium';
        this.iconColor = 'primary';
        this._items = [];
        this._icon = undefined;
    }

    connectedCallback() {
        super.connectedCallback();
        this._observer.observe(this, { subtree: true, childList: true, attributes: true, characterData: true });
        this._read();
    }

    disconnectedCallback() {
        super.disconnectedCallback();
        this._observer.disconnect();
    }

    private _read() {
        this._icon = iconMarkup(this.querySelector(':scope > svg[slot="icon"]'));
        this._items = [...this.querySelectorAll(':scope > ptrn-list-entry')].map((entry) => ({
            label: entry.getAttribute('label') ?? '',
            description: entry.getAttribute('description') ?? undefined,
            icon: iconMarkup(entry.querySelector('svg')),
            iconColor: entry.getAttribute('icon-color') ?? undefined,
            iconLabel: entry.getAttribute('icon-label') ?? undefined,
        }));
    }

    render() {
        const hasIcons = Boolean(this._icon) || this._items.some((item) => item.icon);
        const tag = unsafeStatic(this.ordered ? 'ol' : 'ul');
        const items = this._items.map((item) => {
            const icon = item.icon ?? this._icon;
            return html`<li data-color=${hasIcons ? (item.iconColor ?? this.iconColor) : nothing}>
                ${hasIcons ? html`<span aria-hidden="true" data-list-icon>${icon ? unsafeSVG(icon) : nothing}</span>` : nothing}
                <span data-list-content>
                    ${item.iconLabel ? html`<span data-sr-only>${item.iconLabel}: </span>` : nothing}
                    <span data-list-label ?data-title=${Boolean(item.description)}>${item.label}</span>
                    ${item.description ? html`<span data-list-description>${item.description}</span>` : nothing}
                </span>
            </li>`;
        });
        return staticHtml`<${tag} part="list" ?data-icons=${hasIcons}>${items}</${tag}>`;
    }
}

define('ptrn-list', PtrnList);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-list': PtrnList;
    }
}
