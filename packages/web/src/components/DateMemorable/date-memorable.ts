import { html, nothing } from 'lit';
import { define } from '../../utils/define';
import { emit } from '../../utils/emit';
import { FIELD_IDS, FieldControl } from '../../utils/field-control';
import '../Input/input';
import '../Select/select';
import styles from './date-memorable.scss';

const MONTHS = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
];

/** The `detail` of `ptrn-change`: the three parts, and the date as `yyyy-mm-dd` once it is a real day. */
export type DateMemorableChangeDetail = { month: string; day: string; year: string; value: string };

/** The date as `yyyy-mm-dd`, or an empty string while it is incomplete or not a real day (February 30). */
export function dateMemorableToIso(month: string, day: string, year: string) {
    const m = Number(month);
    const d = Number(day);
    const y = Number(year);
    if (!m || !d || !/^\d{4}$/.test(year)) return '';
    const date = new Date(y, m - 1, d);
    if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return '';
    return `${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/**
 * A date the user already knows, such as a birthday, entered as a month, a day and a year rather than picked from a
 * calendar.
 *
 * The month is a `ptrn-select` ("01 - January"), and the day and year are `ptrn-input` fields that bring up the number
 * keypad and keep digits only. `label` draws a fieldset legend over the three, as the React DateMemorableField does;
 * without it the group is named by `aria-label` ("Date" by default). `helper-text` and `error-message` describe the
 * group. It is a form control: it submits `name-month`, `name-day` and `name-year`, and with `required` it is invalid
 * until all three are filled.
 *
 * How the React props carry over:
 *
 * | React                          | Web Component                           | Note                                  |
 * | ------------------------------ | --------------------------------------- | ------------------------------------- |
 * | `value.month`, `.day`, `.year` | `month`, `day`, `year` attributes       | Month is `01` to `12`.                |
 * | `onChange`                     | `ptrn-change` event                     | `detail` has the parts and `value`.   |
 * | DateMemorableField             | `label`, `helper-text`, `error-message` | As on `ptrn-input`.                   |
 * | `dateMemorableToDate`          | `detail.value`, `valueAsIso`            | `yyyy-mm-dd`, empty until a real day. |
 *
 * @fires {CustomEvent<{ month: string; day: string; year: string; value: string }>} ptrn-change - When any part
 *   changes.
 * @element ptrn-date-memorable
 */
export class PtrnDateMemorable extends FieldControl {
    static properties = {
        month: { type: String },
        day: { type: String },
        year: { type: String },
        size: { type: String, reflect: true },
    };

    static styles = styles;

    /** The month, `01` to `12`. */
    declare month: string;
    /** The day of the month, as typed. */
    declare day: string;
    /** The year, as typed. */
    declare year: string;
    /** The size of the three fields. */
    declare size: 'large' | 'medium' | 'small';

    constructor() {
        super();
        this.month = '';
        this.day = '';
        this.year = '';
        this.size = 'medium';
    }

    /** The date as `yyyy-mm-dd`, or an empty string while it is incomplete or not a real day. */
    get valueAsIso() {
        return dateMemorableToIso(this.month, this.day, this.year);
    }

    protected _formValue() {
        const data = new FormData();
        const name = this.name || 'date';
        data.append(`${name}-month`, this.month);
        data.append(`${name}-day`, this.day);
        data.append(`${name}-year`, this.year);
        return data;
    }

    protected _resetValue() {
        this.month = this.getAttribute('month') ?? '';
        this.day = this.getAttribute('day') ?? '';
        this.year = this.getAttribute('year') ?? '';
    }

    protected _syncValidity() {
        const missing = this.required && !(this.month && this.day && this.year);
        if (missing) this._internals.setValidity({ valueMissing: true }, 'Enter a month, day and year.');
        else this._internals.setValidity({});
    }

    private _set(part: 'day' | 'month' | 'year', event: Event) {
        // The inner field's own event stops here; the element fires one with all three parts.
        event.stopPropagation();
        const next = String((event as CustomEvent<{ value: string }>).detail.value ?? '');
        this[part] = part === 'month' ? next : next.replace(/\D/g, '');
        // Put the digits-only text back in the field, in case a letter was typed.
        if (part !== 'month') {
            const field = event.target as HTMLElement & { value: string };
            if (field.value !== this[part]) field.value = this[part];
        }
        emit<DateMemorableChangeDetail>(this, 'ptrn-change', {
            month: this.month,
            day: this.day,
            year: this.year,
            value: this.valueAsIso,
        });
        this.dispatchEvent(new Event('change', { bubbles: true }));
    }

    render() {
        const disabled = this._isDisabled;
        const aria = this._controlAria;
        const shared = {
            disabled,
            invalid: this._isInvalid,
            readonly: this.readOnly,
            required: this.required,
        };
        const group = html`<div
            aria-describedby=${aria.describedBy}
            aria-label=${this.ariaLabel || (this.label ? nothing : 'Date')}
            aria-labelledby=${this.label && !this.ariaLabel ? FIELD_IDS.label : nothing}
            data-ptrn="date-memorable"
            role="group"
        >
            <ptrn-select
                data-part="month"
                label="Month"
                placeholder="- Select -"
                size=${this.size}
                .value=${this.month}
                ?disabled=${shared.disabled}
                ?invalid=${shared.invalid}
                ?readonly=${shared.readonly}
                @ptrn-change=${(event: Event) => this._set('month', event)}
                @change=${(event: Event) => event.stopPropagation()}
            >
                ${MONTHS.map((month, index) => {
                    const value = String(index + 1).padStart(2, '0');
                    return html`<ptrn-select-item label=${`${value} - ${month}`} value=${value}></ptrn-select-item>`;
                })}
            </ptrn-select>
            <ptrn-input
                data-part="day"
                hide-clear-button
                inputmode="numeric"
                label="Day"
                maxlength="2"
                size=${this.size}
                .value=${this.day}
                ?disabled=${shared.disabled}
                ?invalid=${shared.invalid}
                ?readonly=${shared.readonly}
                @ptrn-change=${(event: Event) => this._set('day', event)}
                @change=${(event: Event) => event.stopPropagation()}
            ></ptrn-input>
            <ptrn-input
                data-part="year"
                hide-clear-button
                inputmode="numeric"
                label="Year"
                maxlength="4"
                size=${this.size}
                .value=${this.year}
                ?disabled=${shared.disabled}
                ?invalid=${shared.invalid}
                ?readonly=${shared.readonly}
                @ptrn-change=${(event: Event) => this._set('year', event)}
                @change=${(event: Event) => event.stopPropagation()}
            ></ptrn-input>
        </div>`;
        return this._renderField(group, { fieldset: true });
    }
}

define('ptrn-date-memorable', PtrnDateMemorable);

declare global {
    interface HTMLElementTagNameMap {
        'ptrn-date-memorable': PtrnDateMemorable;
    }
}
