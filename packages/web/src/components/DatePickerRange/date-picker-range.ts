import { html, nothing } from 'lit';
import { define } from '../../utils/define';
import { emit } from '../../utils/emit';
import { FIELD_IDS, FieldControl } from '../../utils/field-control';
import '../DatePicker/date-picker';
import { parseUsDate } from '../DatePicker/date-picker';
import styles from './date-picker-range.scss';

/** The `detail` of `ptrn-change`: both dates as mm/dd/yyyy text. */
export type DatePickerRangeChangeDetail = { start: string; end: string };

/**
 * Two linked date pickers for a span of time: the start date limits the end date's calendar, and the end date limits
 * the start's.
 *
 * Both calendars highlight the days in between once both ends are set. A typed end date before the start date shows an
 * error under the end date. `label` draws a fieldset legend over the pair ("Event dates"); without it the group is
 * named by `aria-label` ("Date range" by default). It is a form control: it submits `name-start` and `name-end`.
 *
 * How the React props carry over:
 *
 * | React                     | Web Component              | Note                                      |
 * | ------------------------- | -------------------------- | ----------------------------------------- |
 * | `value.start`, `.end`     | `start`, `end` attributes  | mm/dd/yyyy text.                          |
 * | `onChange`                | `ptrn-change` event        | `detail.start` and `detail.end`.          |
 * | `startLabel`, `endLabel`  | `start-label`, `end-label` | "Start date" and "End date" by default.   |
 * | `helperText`              | `date-helper-text`         | Under each date, "mm/dd/yyyy" by default. |
 * | `minDate`, `maxDate`      | `min-date`, `max-date`     | mm/dd/yyyy.                               |
 * | `label`                   | `label`                    | A legend over both dates.                 |
 * | `errorMessage`, `invalid` | `error-message`, `invalid` | Mark both dates; the message shows once.  |
 *
 * @fires {CustomEvent<{ start: string; end: string }>} ptrn-change - When either date changes.
 * @element ptrn-date-picker-range
 */
export class PtrnDatePickerRange extends FieldControl {
    static properties = {
        start: { type: String },
        end: { type: String },
        startLabel: { type: String, attribute: 'start-label' },
        endLabel: { type: String, attribute: 'end-label' },
        dateHelperText: { type: String, attribute: 'date-helper-text' },
        minDate: { type: String, attribute: 'min-date' },
        maxDate: { type: String, attribute: 'max-date' },
        size: { type: String, reflect: true },
    };

    static styles = styles;

    /** The start date, mm/dd/yyyy. */
    declare start: string;
    /** The end date, mm/dd/yyyy. */
    declare end: string;
    /** The label of the start date. */
    declare startLabel: string;
    /** The label of the end date. */
    declare endLabel: string;
    /** The helper text under each date. */
    declare dateHelperText: string;
    /** The earliest date either calendar lets the user choose, mm/dd/yyyy. */
    declare minDate: string;
    /** The latest date either calendar lets the user choose, mm/dd/yyyy. */
    declare maxDate: string;
    /** The size of both fields. */
    declare size: 'large' | 'medium' | 'small';

    constructor() {
        super();
        this.start = '';
        this.end = '';
        this.startLabel = 'Start date';
        this.endLabel = 'End date';
        this.dateHelperText = 'mm/dd/yyyy';
        this.minDate = '';
        this.maxDate = '';
        this.size = 'medium';
    }

    protected _formValue() {
        const data = new FormData();
        const name = this.name || 'date';
        data.append(`${name}-start`, this.start);
        data.append(`${name}-end`, this.end);
        return data;
    }

    protected _resetValue() {
        this.start = this.getAttribute('start') ?? '';
        this.end = this.getAttribute('end') ?? '';
    }

    protected _syncValidity() {
        if (this.required && !(this.start && this.end)) {
            this._internals.setValidity({ valueMissing: true }, 'Enter a start and an end date.');
        } else if (this._endBeforeStart) {
            this._internals.setValidity({ rangeUnderflow: true }, this._endError);
        } else this._internals.setValidity({});
    }

    private get _endBeforeStart() {
        const start = parseUsDate(this.start);
        const end = parseUsDate(this.end);
        return !!start && !!end && end < start;
    }

    private get _endError() {
        return `Choose an end date on or after ${this.start}.`;
    }

    private _set(part: 'end' | 'start', event: Event) {
        event.stopPropagation();
        this[part] = String((event as CustomEvent<{ value: string }>).detail.value ?? '');
        emit<DatePickerRangeChangeDetail>(this, 'ptrn-change', { start: this.start, end: this.end });
        this.dispatchEvent(new Event('change', { bubbles: true }));
    }

    render() {
        const endBeforeStart = this._endBeforeStart;
        const shared = { disabled: this._isDisabled, readonly: this.readOnly, required: this.required };
        // invalid or error-message on the range marks both dates; the message shows once, under the pair.
        const invalid = this._isInvalid;
        const group = html`<div
            aria-label=${this.ariaLabel || (this.label ? nothing : 'Date range')}
            aria-labelledby=${this.label && !this.ariaLabel ? FIELD_IDS.label : nothing}
            data-ptrn="date-picker-range"
            role="group"
        >
            <ptrn-date-picker
                data-part="start"
                helper-text=${this.dateHelperText || nothing}
                label=${this.startLabel}
                max-date=${(this.end && !endBeforeStart ? this.end : this.maxDate) || nothing}
                min-date=${this.minDate || nothing}
                range-end=${this.end || nothing}
                range-start=${this.start || nothing}
                size=${this.size}
                .value=${this.start}
                ?disabled=${shared.disabled}
                ?invalid=${invalid}
                ?readonly=${shared.readonly}
                ?required=${shared.required}
                @ptrn-change=${(event: Event) => this._set('start', event)}
                @change=${(event: Event) => event.stopPropagation()}
            ></ptrn-date-picker>
            <ptrn-date-picker
                data-part="end"
                error-message=${endBeforeStart ? this._endError : nothing}
                helper-text=${this.dateHelperText || nothing}
                label=${this.endLabel}
                max-date=${this.maxDate || nothing}
                min-date=${this.start || this.minDate || nothing}
                range-end=${this.end || nothing}
                range-start=${this.start || nothing}
                size=${this.size}
                .value=${this.end}
                ?disabled=${shared.disabled}
                ?invalid=${invalid}
                ?readonly=${shared.readonly}
                ?required=${shared.required}
                @ptrn-change=${(event: Event) => this._set('end', event)}
                @change=${(event: Event) => event.stopPropagation()}
            ></ptrn-date-picker>
        </div>`;
        return this._renderField(group, { fieldset: true });
    }
}

define('ptrn-date-picker-range', PtrnDatePickerRange);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-date-picker-range': PtrnDatePickerRange;
    }
}
