import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { PtrnCheckbox } from '../Checkbox/checkbox';
import { checkboxBox } from '../../utils/checkbox-box';
import { define } from '../../utils/define';
import { OPTION_DESCRIPTION_ID } from '../../utils/id';
import styles from './checkbox-option.scss';

/**
 * A control that allows users to choose one or more items from a list or turn a feature on or off.
 *
 * If only a checkbox is needed, consider using the ptrn-checkbox element directly.
 *
 * How the React props carry over:
 *
 * - `label` and `description` become attributes of the same name. The checkbox is named by the label, and by the label
 *   and the description together when there is one.
 * - The props of Checkbox (`checked`, `indeterminate`, `disabled`, `invalid`, `required`, `name`, `value`, `onChange`)
 *   work as on ptrn-checkbox: the same attributes, the `ptrn-change` and `change` events, and the form participation.
 * - `style` becomes the element's own `style` attribute.
 *
 * @fires {CustomEvent<{ checked: boolean }>} ptrn-change - After the user toggles the checkbox. `detail.checked` is the
 *   new state.
 * @fires {Event} change - After the user toggles the checkbox, as a native checkbox fires it.
 * @element ptrn-checkbox-option
 */
export class PtrnCheckboxOption extends PtrnCheckbox {
    static properties = {
        ...PtrnCheckbox.properties,
        label: { type: String },
        description: { type: String },
    };

    static styles = styles;

    /** The label of the option, and the accessible name of the checkbox. A long label wraps onto more lines. */
    declare label: string;
    /** A second line under the label, added to the accessible name. */
    declare description: string;

    constructor() {
        super();
        this.label = '';
        this.description = '';
    }

    render() {
        // The label names the checkbox and the description describes it, so a screen reader reads the name alone and
        // the description after it.
        const describedBy = this.description ? OPTION_DESCRIPTION_ID : undefined;
        return html`<label
            data-disabled=${ifDefined(this._isDisabled ? '' : undefined)}
            data-ptrn="list-item"
            data-ptrn-owner="checkbox-option"
            data-width="hug"
        >
            <span data-leading>
                <span data-ptrn="checkbox">
                    ${this._renderInput(this.accessibleLabel || this.label, describedBy)}
                    ${checkboxBox(this.checked, this.indeterminate)}
                </span>
            </span>
            <span data-item-label>
                <span data-text>${this.label}</span>
                ${this.description ? html`<span data-sub-text id=${OPTION_DESCRIPTION_ID}>${this.description}</span>` : nothing}
            </span>
        </label>`;
    }
}

define('ptrn-checkbox-option', PtrnCheckboxOption);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-checkbox-option': PtrnCheckboxOption;
    }
}
