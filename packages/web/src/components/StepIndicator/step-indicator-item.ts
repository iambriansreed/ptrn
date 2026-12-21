import { LitElement } from 'lit';
import { define } from '../../utils/define';

/**
 * One step of a `ptrn-step-indicator`. It holds data and renders nothing itself: the indicator draws every step in its
 * own ordered list, so the list and its items stay one accessible structure.
 *
 * @element ptrn-step-indicator-item
 */
export class PtrnStepIndicatorItem extends LitElement {
    static properties = {
        label: { type: String },
    };

    /** The name of the step. */
    declare label: string;

    constructor() {
        super();
        this.label = '';
    }

    render() {
        return null;
    }

    updated() {
        // The indicator renders this step, so it redraws when the step changes.
        const indicator = this.parentElement;
        if (indicator?.localName === 'ptrn-step-indicator') (indicator as LitElement).requestUpdate();
    }
}

define('ptrn-step-indicator-item', PtrnStepIndicatorItem);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-step-indicator-item': PtrnStepIndicatorItem;
    }
}
