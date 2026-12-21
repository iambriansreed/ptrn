import { PropertyDeclarations, html } from 'lit';
import { define } from '../../utils/define';
import { PtrnTabListBase } from '../SegmentedControl/tab-list';
import './tab-group-item';
import styles from './tab-group.scss';

/**
 * Navigation tool that organizes content across different screens and views.
 *
 * A row of tabs, one selected at a time. Selecting one sets `value` and fires `ptrn-change`. Each `ptrn-tab-group-item`
 * is the tab itself, so give it `aria-controls` to point at the panel it shows. With fewer than two items nothing
 * renders.
 *
 * How the React props carry over:
 *
 * - `options` becomes `ptrn-tab-group-item` child elements (`value`, `label`, `disabled`, `badge`; `icon` and
 *   `iconSelected` are the `icon` and `icon-selected` slots)
 * - `value` becomes the `value` attribute
 * - `onChange` becomes the `ptrn-change` event
 * - `label` becomes the `label` attribute
 * - `size` becomes the `size` attribute
 * - `width` becomes the `width` attribute
 * - `showTrail` becomes the `show-trail` attribute
 *
 * @element ptrn-tab-group
 * @slot - `ptrn-tab-group-item` elements.
 */
export class PtrnTabGroup extends PtrnTabListBase {
    static properties: PropertyDeclarations = {
        showTrail: { type: Boolean, attribute: 'show-trail', reflect: true },
    };

    static styles = styles;

    /** With `width="hug"`, extends the underline across the full width. Not applicable with `width="fill"`. */
    declare showTrail: boolean;

    constructor() {
        super();
        this.showTrail = false;
    }

    protected get itemTag() {
        return 'ptrn-tab-group-item';
    }

    protected syncItems() {
        super.syncItems();
        const trail = this.showTrail && this.width !== 'fill';
        for (const item of this.items) item.toggleAttribute('data-trail', trail);
    }

    render() {
        // React renders nothing for fewer than two options; the slot stays so the list notices new items.
        if (this.items.length < 2) return html`<slot hidden @slotchange=${() => this.requestUpdate()}></slot>`;
        return this.renderList();
    }
}

define('ptrn-tab-group', PtrnTabGroup);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-tab-group': PtrnTabGroup;
    }
}
