import { html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import { checkboxBox } from '../../utils/checkbox-box';
import { define } from '../../utils/define';
import { FieldControl } from '../../utils/field-control';
import { OPTION_DESCRIPTION_ID } from '../../utils/id';
import { PtrnCheckboxGroupItem } from './checkbox-group-item';
import styles from './checkbox-group.scss';

type Option = { value: string; label: string; description: string; disabled: boolean; checked: boolean };

/** The name of the select-all checkbox when `select-all-label` gives none, as in React. */
const ALL_LABEL = 'All';

/**
 * A group of checkboxes that allows users to choose one or more items from a list or turn a feature on or off.
 *
 * Each option is a `ptrn-checkbox-group-item` child; the group draws them all as native checkboxes sharing one name in
 * its own shadow root. A label too long for one line wraps onto more lines, and its row grows to hold it. Name the
 * group with `aria-label`, or with `label`, which renders the CheckboxGroupField parts: a fieldset named by its legend,
 * with `helper-text` or `error-message` under the options, which reach every checkbox. It is a form control: it submits
 * each checked value under `name` with its form, `required` blocks submission until an option is checked, and a form
 * reset goes back to the items' `checked` attributes.
 *
 * How the React props carry over:
 *
 * - `options` becomes `ptrn-checkbox-group-item` child elements (`value`, `label`, `description`, `disabled`).
 * - `value` becomes the `checked` attribute of the items, or the `value` property (an array) from script.
 * - `selectAll` becomes the `select-all` attribute; `selectAllProps` becomes the `select-all-label` and
 *   `select-all-description` attributes.
 * - `name`, `disabled`, `invalid`, `required` and `aria-label` become attributes of the same name.
 * - `onChange(values)` becomes the `ptrn-change` event (`detail.value` is the new array) and a `change` event.
 * - CheckboxGroupField's `label`, `helperText`, `errorMessage` and `labelTrailing` become the `label`, `helper-text`,
 *   `error-message` and `label-trailing` attributes on this element.
 *
 * @fires {CustomEvent<{ value: string[] }>} ptrn-change - After the user toggles an option or the select-all checkbox.
 *   `detail.value` is the values now checked.
 * @fires {Event} change - With `ptrn-change`, so code that listens for the native event works too.
 * @element ptrn-checkbox-group
 * @slot - `ptrn-checkbox-group-item` elements, one per option.
 */
export class PtrnCheckboxGroup extends FieldControl {
    static properties = {
        selectAll: { type: Boolean, reflect: true, attribute: 'select-all' },
        selectAllLabel: { type: String, attribute: 'select-all-label' },
        selectAllDescription: { type: String, attribute: 'select-all-description' },
    };

    static styles = styles;

    /** Adds an "All" checkbox before the options: checked when every enabled option is, mixed when some are. */
    declare selectAll: boolean;
    /** The label of the select-all checkbox. */
    declare selectAllLabel: string;
    /** A description under the select-all label. */
    declare selectAllDescription: string;

    constructor() {
        super();
        this.selectAll = false;
        this.selectAllLabel = ALL_LABEL;
        this.selectAllDescription = '';
    }

    /** The values of the checked options. Setting it checks exactly the options whose values it lists. */
    get value(): string[] {
        return this._items.filter((item) => item.checked).map((item) => item.value);
    }

    set value(values: string[]) {
        const chosen = new Set(values ?? []);
        for (const item of this._items) item.checked = chosen.has(item.value);
        this.requestUpdate();
    }

    private get _items() {
        return [...this.children].filter(
            (child): child is PtrnCheckboxGroupItem => child.localName === 'ptrn-checkbox-group-item',
        );
    }

    private get _options(): Option[] {
        return this._items.map((item) => ({
            value: item.value ?? '',
            label: item.label ?? '',
            description: item.description ?? '',
            disabled: !!item.disabled,
            checked: !!item.checked,
        }));
    }

    protected _formValue() {
        const values = this.value;
        if (!this.name || !values.length) return null;
        const data = new FormData();
        for (const value of values) data.append(this.name, value);
        return data;
    }

    protected _resetValue() {
        for (const item of this._items) item.checked = item.defaultChecked;
        this.requestUpdate();
    }

    formStateRestoreCallback(state: string | File | FormData | null) {
        if (state instanceof FormData) this.value = state.getAll(this.name).map(String);
    }

    /** Required means at least one option is checked; the first enabled checkbox carries the browser's message. */
    protected _syncValidity() {
        const first = this.renderRoot?.querySelector<HTMLInputElement>('input[data-option]:not(:disabled)');
        if (!this.required || this.value.length || !first) {
            this._internals.setValidity({});
            return;
        }
        this._internals.setValidity({ valueMissing: true }, first.validationMessage || 'Check an option.', first);
    }

    private _toggle(option: Option, checked: boolean) {
        const item = this._items.find((candidate) => candidate.value === option.value);
        if (item) item.checked = checked;
        this._changed();
    }

    private _toggleAll(checked: boolean) {
        // The React select-all chooses every enabled option, or none.
        for (const item of this._items) item.checked = checked && !item.disabled;
        this._changed();
    }

    private _changed() {
        this.requestUpdate();
        this._emitChange(this.value);
    }

    private _renderCheckbox({
        checked,
        disabled,
        indeterminate = false,
        label,
        description,
        value,
        option,
        descriptionId,
        onChange,
    }: {
        checked: boolean;
        disabled: boolean;
        indeterminate?: boolean;
        label: string;
        description: string;
        value: string;
        option: boolean;
        /** The id of the description, unique in the group. */
        descriptionId: string;
        onChange: (checked: boolean) => void;
    }) {
        const aria = this._controlAria;
        return html`<label
            data-ptrn="list-item"
            data-ptrn-owner="checkbox-option"
            data-width="hug"
            ?data-disabled=${disabled}
        >
            <span data-leading>
                <span data-ptrn="checkbox">
                    <input
                        aria-describedby=${description ? descriptionId : nothing}
                        aria-errormessage=${aria.errorMessage}
                        aria-invalid=${aria.invalid}
                        aria-label=${label}
                        name=${this.name || nothing}
                        type="checkbox"
                        .checked=${live(checked)}
                        .indeterminate=${live(indeterminate)}
                        .value=${value}
                        ?data-indeterminate=${indeterminate}
                        ?data-option=${option}
                        ?data-select-all=${!option}
                        ?disabled=${disabled}
                        ?required=${option && this.required}
                        @change=${(event: Event) => onChange((event.target as HTMLInputElement).checked)}
                    />
                    ${checkboxBox(checked, indeterminate)}
                </span>
            </span>
            <span data-item-label>
                <span data-text>${label}</span>
                ${description ? html`<span data-sub-text id=${descriptionId}>${description}</span>` : nothing}
            </span>
        </label>`;
    }

    render() {
        const aria = this._controlAria;
        const options = this._options;
        const available = options.filter((option) => !option.disabled);
        const count = options.filter((option) => option.checked).length;

        const group = html`<div
            aria-describedby=${aria.describedBy}
            aria-label=${aria.label}
            data-ptrn="checkbox-group"
            role="group"
        >
            ${
                this.selectAll
                    ? this._renderCheckbox({
                          checked: !!count && count === available.length,
                          indeterminate: !!count && count < available.length,
                          disabled: this._isDisabled,
                          label: this.selectAllLabel || ALL_LABEL,
                          description: this.selectAllDescription,
                          value: 'all',
                          option: false,
                          descriptionId: `${OPTION_DESCRIPTION_ID}-all`,
                          onChange: (checked) => this._toggleAll(checked),
                      })
                    : nothing
            }
            ${options.map((option, index) =>
                this._renderCheckbox({
                    ...option,
                    descriptionId: `${OPTION_DESCRIPTION_ID}-${index}`,
                    disabled: this._isDisabled || option.disabled,
                    option: true,
                    onChange: (checked) => this._toggle(option, checked),
                }),
            )}
        </div>`;

        // The options are read from the children; the hidden slot only reports when they change.
        return html`${this._renderField(group, { fieldset: true })}<slot
                hidden
                @slotchange=${() => this.requestUpdate()}
            ></slot>`;
    }
}

define('ptrn-checkbox-group', PtrnCheckboxGroup);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-checkbox-group': PtrnCheckboxGroup;
    }
}
