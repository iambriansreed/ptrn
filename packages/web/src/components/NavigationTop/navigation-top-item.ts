import { LitElement } from 'lit';
import { define } from '../../utils/define';

/**
 * One primary item of a `ptrn-navigation-top`, the React `items[]` entry. It renders nothing itself: the header reads
 * it. With `ptrn-navigation-top-link` elements inside it, the item is a button that opens them as a dropdown (or a
 * megamenu panel); without, it is a link to `href`.
 *
 * @element ptrn-navigation-top-item
 * @slot - `ptrn-navigation-top-link` elements: the links the item opens.
 */
export class PtrnNavigationTopItem extends LitElement {
    static properties = {
        label: { type: String, reflect: true },
        href: { type: String, reflect: true },
        current: { type: Boolean, reflect: true },
    };

    /** The text of the item. */
    declare label: string;
    /** Where the item goes. Leave it out when the item opens links instead. */
    declare href: string;
    /** Whether the item is the current page, or the section the current page is in. */
    declare current: boolean;

    constructor() {
        super();
        this.label = '';
        this.href = '';
        this.current = false;
    }

    createRenderRoot() {
        // No shadow root: the item is data for its header, which hides it.
        return this;
    }
}

define('ptrn-navigation-top-item', PtrnNavigationTopItem);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-navigation-top-item': PtrnNavigationTopItem;
    }
}
