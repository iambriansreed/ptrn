import { PropertyDeclarations, html, nothing } from 'lit';
import { define } from '../../utils/define';
import { PtrnTabListItemBase } from '../SegmentedControl/tab-list';
import styles from './bottom-navigation-item.scss';

/**
 * One destination of a `ptrn-bottom-navigation`: the tab itself, an icon over its label (beside it from 640px wide),
 * with an optional badge count.
 *
 * @element ptrn-bottom-navigation-item
 * @slot icon - An icon shown while the destination is not selected. Slot the `<svg>` itself.
 * @slot icon-selected - An icon shown instead while the destination is selected.
 */
export class PtrnBottomNavigationItem extends PtrnTabListItemBase {
    static properties: PropertyDeclarations = {
        badge: { type: Number },
        badgeLabel: { type: String, attribute: 'badge-label' },
        href: { type: String },
    };

    static styles = styles;

    /** A count shown in a badge after the label, unless the destination is disabled. Above 99 it reads 99+. */
    declare badge: number | undefined;
    /**
     * What the badge counts, read after the number by assistive technology, such as `unread` for "Messages, 3 unread".
     * Without it the count is read on its own, after a pause.
     */
    declare badgeLabel: string;
    /** Where the destination goes. When every item has one the bar is a navigation landmark of links. */
    declare href: string | undefined;

    constructor() {
        super();
        this.badge = undefined;
        this.badgeLabel = '';
        this.href = undefined;
    }

    connectedCallback() {
        // A link is a list item holding an anchor, not a tab.
        if (this.hasAttribute('href') && !this.hasAttribute('role')) this.setAttribute('role', 'listitem');
        super.connectedCallback();
    }

    protected updated() {
        if (!this.href) {
            super.updated();
            return;
        }
        this.removeAttribute('aria-selected');
        if (this.disabled) this.setAttribute('aria-disabled', 'true');
        else this.removeAttribute('aria-disabled');
    }

    render() {
        const badge = this.badge && !this.disabled ? (this.badge > 99 ? '99+' : String(this.badge)) : '';
        const content = html`${this.renderIcons()}<span data-label>${this.label}</span>${
                // The count was read run together with the label ("Requests1").
                badge
                    ? html`<sup aria-hidden="true" data-badge>${badge}</sup
                          ><span data-sr-only>, ${this.badge}${this.badgeLabel ? ` ${this.badgeLabel}` : ''}</span>`
                    : nothing
            }`;
        if (this.href) {
            return html`<a
                aria-current=${this.selected ? 'page' : nothing}
                aria-disabled=${this.disabled ? 'true' : nothing}
                data-tab
                href=${this.disabled ? nothing : this.href}
                part="link"
                >${content}</a
            >`;
        }
        return html`<span data-tab>${content}</span>`;
    }
}

define('ptrn-bottom-navigation-item', PtrnBottomNavigationItem);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-bottom-navigation-item': PtrnBottomNavigationItem;
    }
}
