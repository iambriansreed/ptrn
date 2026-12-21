import './date-picker-range.scss';
import { isBefore } from 'date-fns';
import { parseDate } from '-/components/Calendar';
import { DatePicker } from '-/components/DatePicker';
import { Field } from '-/components/Field';
import { useFieldLabelId } from '-/components/Field/context';
import { useId } from '-/hooks/useId';
import { CommonProps } from '-/types/common';

/** The two ends of a date range, each as 'MM/dd/yyyy' or an empty string. */
export type DatePickerRangeValue = { start: string; end: string };

export const EMPTY_DATE_PICKER_RANGE: DatePickerRangeValue = { start: '', end: '' };

export type DatePickerRangeProps = CommonProps<'disabled' | 'id' | 'readOnly' | 'required' | 'size'> & {
    /**
     * The start and end dates, each as 'MM/dd/yyyy'.
     *
     * @type {start: string; end: string}
     * @required
     */
    value: DatePickerRangeValue | undefined;
    /**
     * Fires when either date changes, with both.
     *
     * @required
     */
    onChange: (next: DatePickerRangeValue) => void;
    /**
     * The name of the form fields; the dates submit as `${name}-start` and `${name}-end`.
     *
     * @required
     */
    name: string;
    /**
     * The label of the start date.
     *
     * @default Start date
     */
    startLabel?: string;
    /**
     * The label of the end date.
     *
     * @default End date
     */
    endLabel?: string;
    /**
     * The helper text under each date.
     *
     * @default mm/dd/yyyy
     */
    helperText?: string;
    /** The earliest date either calendar lets the user choose, as 'MM/dd/yyyy'. */
    minDate?: string;
    /** The latest date either calendar lets the user choose, as 'MM/dd/yyyy'. */
    maxDate?: string;
    /**
     * Names the group when there is no Fieldset label around it.
     *
     * @default Date range
     */
    'aria-label'?: string;
};

/**
 * Two linked date pickers for a span of time: the start date limits the end date's calendar, and the end date limits
 * the start's.
 *
 * Both calendars highlight the days in between once both ends are set. A typed end date before the start date shows an
 * error under the end date. Wrap it in a Fieldset to give the pair a visible name, such as "Event dates".
 *
 * @example
 *     import { DatePickerRange } from '@ptrn/react/DatePickerRange';
 *
 *     () => {
 *         const [value, setValue] = useState({ start: '', end: '' });
 *
 *         return (
 *             <div style={{ width: 320 }}>
 *                 <DatePickerRange
 *                     aria-label="Event dates"
 *                     id="event-dates"
 *                     name="event"
 *                     onChange={setValue}
 *                     value={value}
 *                 />
 *             </div>
 *         );
 *     };
 *
 * @uswds Date range picker
 * @name DatePickerRange
 * @phase Stable
 */
export function DatePickerRange({
    id: idProp,
    name,
    value: valueProp,
    onChange,
    startLabel = 'Start date',
    endLabel = 'End date',
    helperText = 'mm/dd/yyyy',
    minDate,
    maxDate,
    disabled,
    readOnly,
    required,
    size,
    'aria-label': ariaLabelProp,
}: DatePickerRangeProps) {
    const id = useId(idProp);
    const value = valueProp ?? EMPTY_DATE_PICKER_RANGE;
    const fieldLabelId = useFieldLabelId(idProp);
    const ariaLabel = ariaLabelProp ?? (fieldLabelId ? undefined : 'Date range');

    const start = parseDate(value.start);
    const end = parseDate(value.end);
    const endBeforeStart = !!start && !!end && isBefore(end, start);
    const range = { start: value.start, end: value.end };

    const shared = { disabled, readOnly, required, size };

    return (
        <div
            aria-label={ariaLabel}
            aria-labelledby={ariaLabel ? undefined : fieldLabelId}
            data-ptrn="date-picker-range"
            id={id}
            role="group"
        >
            <Field controlId={`${id}-start`} helperText={helperText} label={startLabel} required={required}>
                <DatePicker
                    {...shared}
                    aria-describedby={helperText ? `${id}-start-description` : undefined}
                    id={`${id}-start`}
                    maxDate={value.end && !endBeforeStart ? value.end : maxDate}
                    minDate={minDate}
                    name={`${name}-start`}
                    onChange={(next) => onChange({ ...value, start: next })}
                    range={range}
                    value={value.start}
                />
            </Field>
            <Field
                controlId={`${id}-end`}
                errorMessage={endBeforeStart ? `Choose an end date on or after ${value.start}.` : undefined}
                helperText={helperText}
                label={endLabel}
                required={required}
            >
                <DatePicker
                    {...shared}
                    aria-describedby={helperText && !endBeforeStart ? `${id}-end-description` : undefined}
                    aria-errormessage={endBeforeStart ? `${id}-end-field-error` : undefined}
                    id={`${id}-end`}
                    invalid={endBeforeStart}
                    maxDate={maxDate}
                    minDate={value.start || minDate}
                    name={`${name}-end`}
                    onChange={(next) => onChange({ ...value, end: next })}
                    range={range}
                    value={value.end}
                />
            </Field>
        </div>
    );
}
