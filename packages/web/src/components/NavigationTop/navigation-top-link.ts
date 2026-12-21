import { LitElement } from 'lit';
import { define } from '../../utils/define';

/**
 * A link of a `ptrn-navigation-top`, the React `NavigationTopLink`. Inside a `ptrn-navigation-top-item` it is a link of
 * that item's dropdown; as a child of the header itself it is a secondary link, such as Contact or Sign in. It renders
 * nothing itself: the header reads it.
 *
 * @element ptrn-navigation-top-link
 */
export class PtrnNavigationTopLink extends LitElement {
    static properties = {
        label: { type: String, reflect: true },
        href: { type: String, reflect: true },
        current: { type: Boolean, reflect: true },
    };

    /** The text of the link. */
    declare label: string;
    /** Where the link goes. */
    declare href: string;
    /** Whether the link is the current page. It gets `aria-current="page"`. */
    declare current: boolean;

    constructor() {
        super();
        this.label = '';
        this.href = '';
        this.current = false;
    }

    createRenderRoot() {
        // No shadow root: the link is data for its header, which hides it.
        return this;
    }
}

define('ptrn-navigation-top-link', PtrnNavigationTopLink);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-navigation-top-link': PtrnNavigationTopLink;
    }
}
