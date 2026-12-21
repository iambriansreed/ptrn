import './date-memorable.scss';
import { Field } from '-/components/Field';
import { useFieldLabelId } from '-/components/Field/context';
import { Input } from '-/components/Input';
import { Select, SelectOption } from '-/components/Select';
import { useId } from '-/hooks/useId';
import { CommonProps, FieldControlProps } from '-/types/common';

/** The three parts of a memorable date, each as the user typed or chose it. Month is '01' to '12'. */
export type DateMemorableValue = { month: string; day: string; year: string };

export const EMPTY_DATE_MEMORABLE: DateMemorableValue = { month: '', day: '', year: '' };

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

const MONTH_OPTIONS: SelectOption[] = MONTHS.map((label, index) => ({
    label: `${String(index + 1).padStart(2, '0')} - ${label}`,
    value: String(index + 1).padStart(2, '0'),
}));

/**
 * The Date a memorable date names, or undefined while it is incomplete or not a real day (February 30).
 *
 * @param value The month, day and year.
 */
export function dateMemorableToDate(value: DateMemorableValue | undefined): Date | undefined {
    if (!value) return undefined;
    const month = Number(value.month);
    const day = Number(value.day);
    const year = Number(value.year);
    if (!month || !day || !/^\d{4}$/.test(value.year)) return undefined;
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return undefined;
    return date;
}

export type DateMemorableProps = CommonProps<'size'> &
    Omit<FieldControlProps<DateMemorableValue>, 'aria-label' | 'onChange'> & {
        /**
         * Fires when any part changes, with all three parts.
         *
         * @required
         */
        onChange: (next: DateMemorableValue) => void;
        /**
         * Names the group when there is no DateMemorableField or Fieldset label, as in "Date of birth".
         *
         * @default Date
         */
        'aria-label'?: string;
    };

/**
 * A date the user already knows, such as a birthday, entered as a month, a day and a year rather than picked from a
 * calendar.
 *
 * Paging through a calendar to 1984 is slow; typing three short fields is not. The month is a select so the order of
 * month and day is never in doubt, and the day and year bring up the number keypad on a phone. For a date the user has
 * to look up or compare against the week, use DatePicker.
 *
 * For a more complete example with a label and an error message, see the DateMemorableField component.
 *
 * @example
 *     import { DateMemorable } from '@ptrn/react/DateMemorable';
 *
 *     () => {
 *         const [value, setValue] = useState({ month: '', day: '', year: '' });
 *
 *         return (
 *             <DateMemorable
 *                 aria-label="Date of birth"
 *                 id="example-birthday"
 *                 name="birthday"
 *                 onChange={setValue}
 *                 value={value}
 *             />
 *         );
 *     };
 *
 * @uswds Memorable date
 * @name DateMemorable
 * @phase Stable
 */
export function DateMemorable({
    id: idProp,
    name,
    value: valueProp,
    onChange,
    size,
    disabled,
    readOnly,
    required,
    invalid,
    'aria-label': ariaLabelProp,
    'aria-describedby': ariaDescribedBy,
    'aria-errormessage': ariaErrorMessage,
}: DateMemorableProps) {
    const id = useId(idProp);
    const value = valueProp ?? EMPTY_DATE_MEMORABLE;
    const fieldLabelId = useFieldLabelId(idProp);
    const ariaLabel = ariaLabelProp ?? (fieldLabelId ? undefined : 'Date');

    const set = (part: keyof DateMemorableValue) => (next: string | undefined) => {
        // The day and year keep digits only, so a stray letter never reaches the value.
        const text = next ?? '';
        onChange({ ...value, [part]: part === 'month' ? text : text.replace(/\D/g, '') });
    };

    const shared = {
        'aria-describedby': ariaDescribedBy,
        'aria-errormessage': ariaErrorMessage,
        disabled,
        invalid,
        readOnly,
        required,
        size,
    };

    return (
        <div
            aria-label={ariaLabel}
            aria-labelledby={ariaLabel ? undefined : fieldLabelId}
            data-ptrn="date-memorable"
            id={id}
            role="group"
        >
            <Field controlId={`${id}-month`} data-part="month" label="Month">
                <Select
                    {...shared}
                    id={`${id}-month`}
                    name={`${name}-month`}
                    onChange={set('month')}
                    options={MONTH_OPTIONS}
                    placeholder="- Select -"
                    value={value.month}
                />
            </Field>
            <Field controlId={`${id}-day`} data-part="day" label="Day">
                <Input
                    {...shared}
                    autoComplete="off"
                    id={`${id}-day`}
                    inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }}
                    maxLength={2}
                    name={`${name}-day`}
                    onChange={set('day')}
                    showClearButton={false}
                    value={value.day}
                />
            </Field>
            <Field controlId={`${id}-year`} data-part="year" label="Year">
                <Input
                    {...shared}
                    autoComplete="off"
                    id={`${id}-year`}
                    inputProps={{ inputMode: 'numeric', pattern: '[0-9]*' }}
                    maxLength={4}
                    name={`${name}-year`}
                    onChange={set('year')}
                    showClearButton={false}
                    value={value.year}
                />
            </Field>
        </div>
    );
}
