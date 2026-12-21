import { html } from 'lit';
import { define } from '../../utils/define';
import { ValidationRequirement } from '../../utils/field-helpers';
import { InputBase } from '../../utils/input-base';
import { maskFromAttribute, resolveInputMask } from '../../utils/input-mask';
import styles from './input.scss';

/**
 * An input that allows users to enter text, numbers or symbols in a singular line.
 *
 * The input needs a name: `label` (the visible label a Field gives the React Input) or `aria-label`. A field that asks
 * for the user's own details names its purpose with `autocomplete`, such as `email`. It is a form control: it submits
 * `name` and `value` with its form, mirrors the native input's validity, and goes back to its `value` attribute on form
 * reset.
 *
 * @fires {CustomEvent<{ value: string }>} ptrn-change - After the user types or clears the field. `detail.value` is the
 *   new value.
 * @fires {Event} change - With `ptrn-change`, so code that listens for the native event works too.
 * @element ptrn-input
 * @slot leading - Shown before the input: a symbol, an icon or a button.
 * @slot trailing - Shown after the input.
 */
export class PtrnInput extends InputBase {
    static properties = {
        type: { type: String },
        autocomplete: { type: String },
        inputmode: { type: String },
        hideClearButton: { type: Boolean, attribute: 'hide-clear-button' },
        maxLength: { type: Number, attribute: 'maxlength' },
        showCharacterCount: { type: Boolean, attribute: 'show-character-count' },
        requirements: { attribute: false },
        requirementsHeading: { type: String, attribute: 'requirements-heading' },
        mask: { type: String },
        _hasLeading: { state: true },
        _hasTrailing: { state: true },
    };

    static styles = styles;

    /** The type of the native input. */
    declare type: 'email' | 'number' | 'password' | 'search' | 'tel' | 'text' | 'url';
    /**
     * The [autocomplete](https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete) attribute of the
     * input: `off` (the default), `on`, or the tokens naming what the field holds, such as `name`, `email`, `tel` or
     * `shipping postal-code`. Name the purpose of a field that asks for the user's own details, so the browser can fill
     * it in and assistive technology can tell what it is for.
     */
    declare autocomplete: AutoFill;
    /** The `inputmode` of the native input: `numeric` brings up the number keypad on a phone. */
    declare inputmode: string;
    /** Hides the button that clears the field. Keep it unless there is a reason not to. */
    declare hideClearButton: boolean;
    /**
     * The most characters the field holds. Without `show-character-count` the input enforces it and stops typing at the
     * limit.
     */
    declare maxLength: number | undefined;
    /**
     * Shows a character count under the field ("12 characters left", then "3 characters over limit"). Needs
     * `maxlength`, which becomes a soft limit: text past it is kept and marks the field invalid.
     */
    declare showCharacterCount: boolean;
    /**
     * Requirements to tick off under the field as the value meets them, set as a property: `[{ label, test }]`, where
     * `test` is a regular expression or a function of the value.
     */
    declare requirements: ValidationRequirement[];
    /** The heading of the requirements checklist, "Requirements" by default. */
    declare requirementsHeading: string;
    /**
     * Formats the value as it is typed, as the USWDS input mask does: a preset (`phone`, `ssn`, `zip`, `alphanumeric`,
     * `card`) or a template of your own such as `99/99` (`9` a digit, `A` a letter, `*` either). The field writes the
     * spaces and dashes, ignores keys the mask does not take, and shows what is left to type as underscores in place of
     * the placeholder. The mask is hidden from assistive technology, so give an example of the format in
     * `helper-text`.
     */
    declare mask: string | undefined;
    declare _hasLeading: boolean;
    declare _hasTrailing: boolean;

    constructor() {
        super();
        this.type = 'text';
        this.autocomplete = 'off';
        this.inputmode = '';
        this.hideClearButton = false;
        this.maxLength = undefined;
        this.showCharacterCount = false;
        this.requirements = [];
        this.requirementsHeading = 'Requirements';
        this.mask = undefined;
        this._hasLeading = false;
        this._hasTrailing = false;
    }

    protected get _mask() {
        const mask = maskFromAttribute(this.mask);
        return mask ? resolveInputMask(mask) : undefined;
    }

    private _onSlotChange(event: Event, key: '_hasLeading' | '_hasTrailing') {
        this[key] = (event.target as HTMLSlotElement).assignedNodes({ flatten: true }).length > 0;
    }

    protected get _characterCountLimit() {
        return this.showCharacterCount && this.maxLength ? this.maxLength : undefined;
    }

    protected get _requirementList() {
        return this.requirements ?? [];
    }

    protected get _requirementListHeading() {
        return this.requirementsHeading || 'Requirements';
    }

    render() {
        return this._renderField(
            html`${this._renderInputBox({
                maxLength: this._characterCountLimit ? undefined : this.maxLength,
                type: this.type,
                autocomplete: this.autocomplete,
                inputmode: this.inputmode || undefined,
                clearable: !this.hideClearButton,
                leading: html`<slot
                    name="leading"
                    @slotchange=${(e: Event) => this._onSlotChange(e, '_hasLeading')}
                ></slot>`,
                leadingHidden: !this._hasLeading,
                trailing: html`<slot
                    name="trailing"
                    @slotchange=${(e: Event) => this._onSlotChange(e, '_hasTrailing')}
                ></slot>`,
                trailingHidden: !this._hasTrailing,
            })}${this._renderHelpers()}`,
        );
    }
}

define('ptrn-input', PtrnInput);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-input': PtrnInput;
    }
}
