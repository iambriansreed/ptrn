import { LitElement } from 'lit';
import { define } from '../../utils/define';

/**
 * One required link of a `ptrn-identifier`, the React `links[]` entry. It renders nothing itself: the identifier reads
 * its `label` and `href` and lists the links in its "Important links" navigation.
 *
 * @element ptrn-identifier-link
 */
export class PtrnIdentifierLink extends LitElement {
    static properties = {
        label: { type: String, reflect: true },
        href: { type: String, reflect: true },
    };

    /** The text of the link. */
    declare label: string;
    /** Where the link goes. */
    declare href: string;

    constructor() {
        super();
        this.label = '';
        this.href = '';
    }

    createRenderRoot() {
        // No shadow root: the item is data for its identifier, which hides it.
        return this;
    }
}

define('ptrn-identifier-link', PtrnIdentifierLink);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-identifier-link': PtrnIdentifierLink;
    }
}
