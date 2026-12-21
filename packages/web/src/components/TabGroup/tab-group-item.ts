import { PropertyDeclarations, html, nothing } from 'lit';
import { define } from '../../utils/define';
import { PtrnTabListItemBase } from '../SegmentedControl/tab-list';
import styles from './tab-group-item.scss';

/**
 * One tab of a `ptrn-tab-group`: the tab itself, with an optional icon and badge count.
 *
 * @element ptrn-tab-group-item
 * @slot icon - An icon shown before the label while the tab is not selected.
 * @slot icon-selected - An icon shown instead while the tab is selected.
 */
export class PtrnTabGroupItem extends PtrnTabListItemBase {
    static properties: PropertyDeclarations = {
        badge: { type: Number },
    };

    static styles = styles;

    /** A count shown in a badge after the label, unless the tab is disabled. Above 99 it reads 99+. */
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

define('ptrn-tab-group-item', PtrnTabGroupItem);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-tab-group-item': PtrnTabGroupItem;
    }
}
