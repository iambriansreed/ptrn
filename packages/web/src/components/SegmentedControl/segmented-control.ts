import { PropertyDeclarations } from 'lit';
import { define } from '../../utils/define';
import { PtrnTabListBase } from './tab-list';
import './segmented-control-item';
import styles from './segmented-control.scss';

/**
 * Navigation tool that organizes content across different screens and views.
 *
 * A compact row of segments, one selected at a time. Selecting one sets `value` and fires `ptrn-change`.
 *
 * How the React props carry over:
 *
 * - `options` becomes `ptrn-segmented-control-item` child elements (`value`, `label`, `disabled`; `icon` and
 *   `iconSelected` are the `icon` and `icon-selected` slots)
 * - `value` becomes the `value` attribute
 * - `onChange` becomes the `ptrn-change` event
 * - `label` becomes the `label` attribute
 * - `size` becomes the `size` attribute
 * - `width` becomes the `width` attribute
 * - `iconsOnly` becomes the `icons-only` attribute
 *
 * @element ptrn-segmented-control
 * @slot - `ptrn-segmented-control-item` elements.
 */
export class PtrnSegmentedControl extends PtrnTabListBase {
    static properties: PropertyDeclarations = {
        iconsOnly: { type: Boolean, attribute: 'icons-only', reflect: true },
    };

    static styles = styles;

    /**
     * Hides the labels and shows each as a tooltip instead. Ignored unless every item has an icon (the `icon` slot) and
     * a label.
     */
    declare iconsOnly: boolean;

    constructor() {
        super();
        this.iconsOnly = false;
    }

    protected get itemTag() {
        return 'ptrn-segmented-control-item';
    }

    protected syncItems() {
        super.syncItems();
        const items = this.items;
        const iconsOnly = this.iconsOnly && items.every((item) => item.hasIcon && !!item.label);
        for (const item of items) item.toggleAttribute('data-icons-only', iconsOnly);
    }
}

define('ptrn-segmented-control', PtrnSegmentedControl);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-segmented-control': PtrnSegmentedControl;
    }
}
