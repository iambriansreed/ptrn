import { LitElement } from 'lit';
import { define } from '../../utils/define';

/** The `detail` of `ptrn-select`. */
export type MenuButtonSelectDetail = { label: string; index: number };

/**
 * One action of a `ptrn-menu-button`, the React `items[]` entry. It renders nothing itself: the menu button reads its
 * attributes and draws the menu. Put an icon inside it to show before the label (the React `leading`).
 *
 * Choosing the item fires `ptrn-select` on this element, after the menu has closed and focus is back on the button: the
 * React `onClick`.
 *
 * @fires {CustomEvent<MenuButtonSelectDetail>} ptrn-select - The item was chosen.
 * @element ptrn-menu-button-item
 * @slot - An icon to show before the label, decorative.
 */
export class PtrnMenuButtonItem extends LitElement {
    static properties = {
        label: { type: String, reflect: true },
        href: { type: String, reflect: true },
        subText: { type: String, reflect: true, attribute: 'sub-text' },
        disabled: { type: Boolean, reflect: true },
    };

    /** The text of the item. */
    declare label: string;
    /** Makes the item a link to this address. */
    declare href: string;
    /** A second line under the label. */
    declare subText: string;
    /** The item cannot be chosen, and the arrows skip it. */
    declare disabled: boolean;

    constructor() {
        super();
        this.label = '';
        this.href = '';
        this.subText = '';
        this.disabled = false;
    }

    createRenderRoot() {
        // No shadow root: the item is data for its menu button, which hides it.
        return this;
    }
}

define('ptrn-menu-button-item', PtrnMenuButtonItem);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-menu-button-item': PtrnMenuButtonItem;
    }
}
