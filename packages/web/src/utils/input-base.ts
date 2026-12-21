import cancelIcon from '@ptrn/icons/Cancel.svg';
import { PropertyDeclarations, PropertyValues, TemplateResult, html, nothing } from 'lit';
import { live } from 'lit/directives/live.js';
import { FIELD_IDS, FieldControl } from './field-control';
import {
    DelayedAnnouncement,
    HELPER_IDS,
    ValidationRequirement,
    checklistSummary,
    characterCountMessage,
    renderCharacterCount,
    renderValidationChecklist,
} from './field-helpers';
import { icon } from './icon';
import { filterMaskKey, nextMaskedValue, ResolvedInputMask } from './input-mask';

type Content = TemplateResult | typeof nothing;

/** What an element built on the Input box puts in it. */
export type InputBoxOptions = {
    /** The type of the native input. */
    type: string;
    /** Before the input, in `[data-leading]`; hidden when `leadingHidden`. */
    leading?: Content;
    leadingHidden?: boolean;
    /** After the input, in `[data-trailing]`; hidden when `trailingHidden`. */
    trailing?: Content;
    trailingHidden?: boolean;
    /** Whether the clear button can show (it also needs a value and an editable field). */
    clearable?: boolean;
    autocomplete?: string;
    inputmode?: string;
    /** The native maxlength, which stops typing at the limit. Left out while a character count shows. */
    maxLength?: number;
    /** The input's name when it has neither `aria-label` nor `label` (InputPhone's "Phone number input"). */
    fallbackLabel?: string;
    /** Combobox semantics for an input that controls a list (Search). */
    combobox?: { controls?: string; expanded: boolean; activeDescendant?: string };
    /** The text the input shows, when it is not `value` (ComboBox shows the label of the option its value names). */
    text?: string;
    /** `data-ptrn-owner` on the box, as the React Input's `owner`. */
    owner?: string;
    onKeyDown?: (event: KeyboardEvent) => void;
    onFocus?: (event: FocusEvent) => void;
};

const NO_MASK = undefined as ResolvedInputMask | undefined;

/**
 * The React Input box (`[data-ptrn='input']`: leading content, the native input, trailing content and the clear button)
 * for the elements that are an Input in React: Input itself, and Password, Search and InputPhone, which wrap one. It
 * keeps the string `value`, reports typing with `ptrn-change`, and is a form control through `FieldControl`. Pair it
 * with `src/styles/_input-box.scss`.
 */
export class InputBase extends FieldControl {
    static properties: PropertyDeclarations = {
        value: { type: String },
        placeholder: { type: String },
        size: { type: String, reflect: true },
    };

    /** The current value. The `value` attribute is the default value, which a form reset goes back to. */
    declare value: string;
    /** Shown while the input is empty. */
    declare placeholder: string;
    /** The size of the field. */
    declare size: 'large' | 'medium' | 'small';

    constructor() {
        super();
        this.value = '';
        this.placeholder = '';
        this.size = 'medium';
    }

    /** The limit a character count shows under the field, when the element shows one. */
    protected get _characterCountLimit(): number | undefined {
        return undefined;
    }

    /** The requirements a ValidationChecklist ticks off under the field, when the element shows one. */
    protected get _requirementList(): ValidationRequirement[] {
        return [];
    }

    /** The heading of the requirements checklist. */
    protected get _requirementListHeading() {
        return 'Requirements';
    }

    private readonly _countAnnouncement = new DelayedAnnouncement(this);
    private readonly _checklistAnnouncement = new DelayedAnnouncement(this);

    protected get _extraDescribedBy() {
        return [
            ...super._extraDescribedBy,
            ...(this._characterCountLimit ? [HELPER_IDS.characterCountHint] : []),
            ...(this._requirementList.length ? [HELPER_IDS.validationChecklist] : []),
        ];
    }

    /** Invalid as a field control is, or while the text runs past a character count's limit. */
    protected get _isInvalid() {
        const limit = this._characterCountLimit;
        return super._isInvalid || (!!limit && String(this.value ?? '').length > limit);
    }

    /** The character count and requirements checklist under the input box, when the element shows them. */
    protected _renderHelpers() {
        const value = String(this.value ?? '');
        const limit = this._characterCountLimit;
        const requirements = this._requirementList;
        return html`${limit ? renderCharacterCount(value, limit, this._countAnnouncement.text) : nothing}${
            requirements.length
                ? renderValidationChecklist(
                      value,
                      requirements,
                      this._requirementListHeading,
                      this._checklistAnnouncement.text,
                  )
                : nothing
        }`;
    }

    /** Announces the count and the checklist once the user pauses. */
    protected _scheduleHelperAnnouncements() {
        const limit = this._characterCountLimit;
        if (limit) this._countAnnouncement.schedule(() => characterCountMessage(String(this.value).length, limit));
        if (this._requirementList.length) {
            this._checklistAnnouncement.schedule(() => checklistSummary(String(this.value), this._requirementList));
        }
    }

    /** The native input. */
    protected get _input() {
        return this.renderRoot?.querySelector<HTMLInputElement>('[data-main-input]') ?? null;
    }

    protected get _validityAnchor() {
        return this._input;
    }

    protected _formValue(): string | FormData | null {
        return this.value;
    }

    protected _resetValue() {
        this.value = this.getAttribute('value') ?? '';
    }

    protected _restoreValue(state: string) {
        this.value = state;
    }

    protected willUpdate(changed: PropertyValues) {
        super.willUpdate(changed);
        if (this.value === null || this.value === undefined) this.value = '';
    }

    /**
     * The input mask (InputMask in React) the field formats with: `ptrn-input`'s `mask`, `ptrn-input-phone`'s country
     * format. It filters keys, sets the keyboard and length, and draws the unfilled template.
     */
    protected get _mask() {
        return NO_MASK;
    }

    /** The value after the user's edit, formatted by the mask, if any. */
    protected _nextValue(event: Event) {
        const next = (event.target as HTMLInputElement).value;
        const mask = this._mask;
        return mask ? nextMaskedValue(mask, String(this.value ?? ''), next) : next;
    }

    /** The value the user typed; an element that formats or filters it overrides this. */
    protected _onInput(event: Event) {
        this.value = this._nextValue(event);
        this._emitChange(this.value);
        this._scheduleHelperAnnouncements();
    }

    protected _clear() {
        this.value = '';
        this._emitChange(this.value);
        this._input?.focus();
    }

    protected _renderInputBox(options: InputBoxOptions) {
        const disabled = this._isDisabled;
        const value = options.text ?? String(this.value ?? '');
        const showClearButton = !!options.clearable && !this.readOnly && !disabled && value.length > 0;
        const aria = this._controlAria;
        const combobox = options.combobox;
        const mask = this._mask;
        const onKeyDown = (event: KeyboardEvent) => {
            if (mask) filterMaskKey(mask, event);
            options.onKeyDown?.(event);
        };

        const input = html`<input
            aria-activedescendant=${combobox?.activeDescendant ?? nothing}
            aria-autocomplete=${combobox ? 'list' : nothing}
            aria-controls=${combobox?.controls ?? nothing}
            aria-describedby=${aria.describedBy}
            aria-errormessage=${aria.errorMessage}
            aria-expanded=${combobox ? String(combobox.expanded) : nothing}
            aria-haspopup=${combobox ? 'listbox' : nothing}
            aria-invalid=${aria.invalid}
            aria-label=${this.ariaLabel || (this.label ? nothing : (options.fallbackLabel ?? nothing))}
            autocomplete=${options.autocomplete ?? 'off'}
            data-main-input
            id=${FIELD_IDS.control}
            inputmode=${mask?.inputMode ?? options.inputmode ?? nothing}
            maxlength=${mask?.maxLength ?? options.maxLength ?? nothing}
            name=${this.name || nothing}
            placeholder=${(mask?.placeholder ? '' : this.placeholder) || ' '}
            role=${combobox ? 'combobox' : nothing}
            spellcheck=${combobox ? 'false' : nothing}
            type=${options.type}
            .value=${live(value)}
            ?disabled=${disabled}
            ?readonly=${this.readOnly}
            ?required=${this.required}
            @focus=${options.onFocus}
            @input=${this._onInput}
            @keydown=${onKeyDown}
        />`;

        return html`
            <div
                data-ptrn="input"
                data-ptrn-owner=${options.owner ?? nothing}
                data-size=${this.size}
                ?data-disabled=${disabled}
                ?data-empty=${!value.length}
                ?data-invalid=${this._isInvalid}
                ?data-readonly=${this.readOnly}
                ?data-show-clear-button=${showClearButton}
            >
                ${
                    options.leading === undefined
                        ? nothing
                        : html`<span data-leading ?hidden=${!!options.leadingHidden}>${options.leading}</span>`
                }
                ${
                    mask?.placeholder
                        ? html`<span data-input-mask-shell>
                              ${input}
                              <span aria-hidden="true" data-ptrn-utility="input-mask"
                                  ><span data-typed>${value}</span>${mask.placeholder.slice(value.length)}</span
                              >
                          </span>`
                        : input
                }
                ${
                    options.trailing === undefined
                        ? nothing
                        : html`<span data-trailing ?hidden=${!!options.trailingHidden}>${options.trailing}</span>`
                }
                ${
                    // A pointer shortcut only, as USWDS keeps it: in the Tab order it put a second stop after every
                    // filled field. From the keyboard, select the text and delete it.
                    showClearButton
                        ? html`<button
                              aria-label="Clear"
                              data-button
                              data-clear-button
                              data-size=${this.size}
                              data-variant="tertiary"
                              tabindex="-1"
                              type="button"
                              @click=${this._clear}
                          >
                              <span aria-hidden="true" data-button-icon>${icon(cancelIcon)}</span>
                              <span aria-hidden="true" data-touch-target></span>
                          </button>`
                        : nothing
                }
            </div>
        `;
    }
}
