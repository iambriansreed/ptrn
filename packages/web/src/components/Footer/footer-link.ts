import { LitElement } from 'lit';
import { define } from '../../utils/define';

/**
 * One link of a `ptrn-footer`, the React `links[]` entry. It renders nothing itself: the footer reads its `label` and
 * `href`, and in the big footer the `ptrn-footer-link` elements inside it become the links of its column.
 *
 * @element ptrn-footer-link
 * @slot - `ptrn-footer-link` elements: the links under this one, the React `links`.
 */
export class PtrnFooterLink extends LitElement {
    static properties = {
        label: { type: String, reflect: true },
        href: { type: String, reflect: true },
    };

    /** The text of the link, or the heading of its column in the big footer. */
    declare label: string;
    /** Where the link goes. */
    declare href: string;

    constructor() {
        super();
        this.label = '';
        this.href = '';
    }

    createRenderRoot() {
        // No shadow root: the link is data for its footer, which hides it.
        return this;
    }
}

define('ptrn-footer-link', PtrnFooterLink);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-footer-link': PtrnFooterLink;
    }
}
