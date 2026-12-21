import { LitElement } from 'lit';
import { define } from '../../utils/define';

/**
 * One section of a `ptrn-navigation-in-page` given by hand. It renders nothing itself: the navigation reads its
 * `label`, `href` and `level`.
 *
 * @element ptrn-navigation-in-page-item
 */
export class PtrnNavigationInPageItem extends LitElement {
    static properties = {
        label: { type: String, reflect: true },
        href: { type: String, reflect: true },
        level: { type: Number, reflect: true },
    };

    /** The link text, usually the heading's text. */
    declare label: string;
    /** The section's fragment, such as `#eligibility`. */
    declare href: string;
    /** The heading level, 2 or 3. Level 3 sections nest under the level 2 section before them. */
    declare level: 2 | 3;

    constructor() {
        super();
        this.label = '';
        this.href = '';
        this.level = 2;
    }

    createRenderRoot() {
        return this;
    }
}

define('ptrn-navigation-in-page-item', PtrnNavigationInPageItem);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-navigation-in-page-item': PtrnNavigationInPageItem;
    }
}
