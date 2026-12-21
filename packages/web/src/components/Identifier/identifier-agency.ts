import { LitElement } from 'lit';
import { define } from '../../utils/define';

/**
 * One agency of a `ptrn-identifier`, the React `agencies[]` entry. It renders nothing itself: the identifier reads its
 * `name` and `href` and writes "An official website of the" line. Name the parent agency first.
 *
 * @element ptrn-identifier-agency
 */
export class PtrnIdentifierAgency extends LitElement {
    static properties = {
        name: { type: String, reflect: true },
        href: { type: String, reflect: true },
    };

    /** The agency's full name. */
    declare name: string;
    /** The agency's home page. Without it the name is text, not a link. */
    declare href: string;

    constructor() {
        super();
        this.name = '';
        this.href = '';
    }

    createRenderRoot() {
        // No shadow root: the item is data for its identifier, which hides it.
        return this;
    }
}

define('ptrn-identifier-agency', PtrnIdentifierAgency);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-identifier-agency': PtrnIdentifierAgency;
    }
}
