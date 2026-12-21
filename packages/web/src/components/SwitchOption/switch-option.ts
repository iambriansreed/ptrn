import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import { PtrnSwitch } from '../Switch/switch';
import { define } from '../../utils/define';
import { OPTION_DESCRIPTION_ID } from '../../utils/id';
import styles from './switch-option.scss';

/**
 * A control that allows users to choose one or more items from a list or turn a feature on or off.
 *
 * If only a switch is needed, consider using the ptrn-switch element directly.
 *
 * How the React props carry over:
 *
 * - `label` and `description` become attributes of the same name. The switch is named by the label, and by the label and
 *   the description together when there is one.
 * - The props of Switch (`checked`, `disabled`, `name`, `value`, `onChange`) work as on ptrn-switch: the same attributes,
 *   the `ptrn-change` and `change` events, and the form participation.
 * - `style` becomes the element's own `style` attribute.
 *
 * @fires {CustomEvent<{ checked: boolean }>} ptrn-change - After the user toggles the switch. `detail.checked` is the
 *   new state.
 * @fires {Event} change - After the user toggles the switch, as a native checkbox fires it.
 * @element ptrn-switch-option
 */
export class PtrnSwitchOption extends PtrnSwitch {
    static properties = {
        ...PtrnSwitch.properties,
        label: { type: String },
        description: { type: String },
    };

    static styles = styles;

    /** The label of the option, and the accessible name of the switch. */
    declare label: string;
    /** A second line under the label, added to the accessible name. */
    declare description: string;

    constructor() {
        super();
        this.label = '';
        this.description = '';
    }

    render() {
        const disabled = this._isDisabled;
        // The label names the switch and the description describes it, so a screen reader reads the name alone and the
        // description after it.
        return html`<label
            data-disabled=${ifDefined(disabled ? '' : undefined)}
            data-ptrn="list-item"
            data-ptrn-owner="switch-option"
            data-width="hug"
        >
            <span data-leading>
                <span data-ptrn="switch">
                    <input
                        aria-describedby=${ifDefined(this.description ? OPTION_DESCRIPTION_ID : undefined)}
                        aria-disabled=${ifDefined(disabled ? 'true' : undefined)}
                        aria-label=${ifDefined(this.accessibleLabel || this.label || undefined)}
                        name=${ifDefined(this.name || undefined)}
                        role="switch"
                        type="checkbox"
                        value=${this.value}
                        .checked=${live(this.checked)}
                        ?disabled=${disabled}
                        @change=${this._onChange}
                    />
                    <span aria-hidden="true"></span>
                </span>
            </span>
            <span data-item-label>
                <span data-text data-truncated>${this.label}</span>
                ${this.description ? html`<span data-sub-text id=${OPTION_DESCRIPTION_ID}>${this.description}</span>` : nothing}
            </span>
        </label>`;
    }
}

define('ptrn-switch-option', PtrnSwitchOption);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-switch-option': PtrnSwitchOption;
    }
}
