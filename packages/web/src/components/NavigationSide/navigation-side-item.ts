import { LitElement } from 'lit';
import { define } from '../../utils/define';

/**
 * One page of a `ptrn-navigation-side`. It renders nothing itself: the navigation reads its `label`, `href` and
 * `current`, and its own `ptrn-navigation-side-item` children as the pages under it.
 *
 * @element ptrn-navigation-side-item
 * @slot - The `ptrn-navigation-side-item` pages under this one, up to three levels in all.
 */
export class PtrnNavigationSideItem extends LitElement {
    static properties = {
        label: { type: String, reflect: true },
        href: { type: String, reflect: true },
        current: { type: Boolean, reflect: true },
    };

    /** The link text. Keep it short: a shortened page title. */
    declare label: string;
    /** Where the link leads. */
    declare href: string;
    /** Marks the page the reader is on. Mark one item at most. */
    declare current: boolean;

    constructor() {
        super();
        this.label = '';
        this.href = '';
        this.current = false;
    }

    createRenderRoot() {
        // Data for its navigation, which hides it: no shadow root and nothing to render.
        return this;
    }
}

define('ptrn-navigation-side-item', PtrnNavigationSideItem);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-navigation-side-item': PtrnNavigationSideItem;
    }
}
