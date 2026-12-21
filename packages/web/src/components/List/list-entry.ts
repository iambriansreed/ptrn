import { LitElement } from 'lit';
import { define } from '../../utils/define';

/**
 * One item of a `ptrn-list`. It renders nothing itself: the list reads its attributes, and an `svg` inside it as its
 * icon, and draws the items in its own `ul` or `ol`.
 *
 * @element ptrn-list-entry
 */
export class PtrnListEntry extends LitElement {
    static properties = {
        label: { type: String, reflect: true },
        description: { type: String, reflect: true },
        iconColor: { type: String, reflect: true, attribute: 'icon-color' },
        iconLabel: { type: String, reflect: true, attribute: 'icon-label' },
    };

    /** The text of the item. With a description it reads as the item's title. */
    declare label: string;
    /** Supporting text under the label. */
    declare description: string | undefined;
    /** The color of this item's icon. It overrides the list's icon-color. */
    declare iconColor: string | undefined;
    /** What the icon means, read by screen readers before the label. */
    declare iconLabel: string | undefined;

    constructor() {
        super();
        this.label = '';
        this.description = undefined;
        this.iconColor = undefined;
        this.iconLabel = undefined;
    }

    createRenderRoot() {
        // Nothing to render, and no shadow root: the entry is data for its list and hidden by it.
        return this;
    }
}

define('ptrn-list-entry', PtrnListEntry);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-list-entry': PtrnListEntry;
    }
}
