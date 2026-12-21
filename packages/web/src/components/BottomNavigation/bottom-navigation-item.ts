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
    };

    static styles = styles;

    /** A count shown in a badge after the label, unless the destination is disabled. Above 99 it reads 99+. */
    declare badge: number | undefined;

    constructor() {
        super();
        this.badge = undefined;
    }

    render() {
        const badge = this.badge && !this.disabled ? (this.badge > 99 ? '99+' : String(this.badge)) : '';
        return html`<span data-tab
            >${this.renderIcons()}<span data-label>${this.label}</span>${
                badge ? html`<sup data-badge>${badge}</sup>` : nothing
            }</span
        >`;
    }
}

define('ptrn-bottom-navigation-item', PtrnBottomNavigationItem);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-bottom-navigation-item': PtrnBottomNavigationItem;
    }
}
