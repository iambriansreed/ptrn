import './date-picker.scss';
import { SvgEvent } from '@ptrn/icons/Event';
import { format } from 'date-fns';
import { useMemo, useState } from 'react';
import { Button } from '-/components/Button';
import { Calendar, parseDate } from '-/components/Calendar';
import { useFieldLabelId } from '-/components/Field/context';
import { Input, InputProps } from '-/components/Input';
import { useFloating } from '-/hooks/useFloating';
import { useOutsideClick } from '-/hooks/useOutsideClick';
import { FieldControlProps } from '-/types/common';

export type DatePickerProps = Omit<FieldControlProps, 'aria-label' | 'onChange' | 'value'> &
    Pick<InputProps, 'size'> & {
        /**
         * If the calendar should close when a date is selected.
         *
         * @default true
         */
        closeCalendarOnChange?: boolean;
        /**
         * The placeholder text for the date input field.
         *
         * @default mm/dd/yyyy
         */
        placeholder?: string;
        /**
         * The currently selected date formatted as 'MM/dd/yyyy'.
         *
         * @type string
         */
        value?: string;
        /** Fires when the date changes with the new date */
        onChange: (next: string) => void;
        /**
         * The aria-label attribute for the date input field. Inside a Field whose controlId is the DatePicker's id, the
         * Field label names the input instead of the default; an aria-label given here still wins over it.
         *
         * @default Enter or choose date
         */
        'aria-label'?: string;
        /**
         * The earliest date the calendar lets the user choose, as 'MM/dd/yyyy'. Earlier days show as unavailable.
         * Typing is not limited, so check typed dates when the form is submitted.
         */
        minDate?: string;
        /**
         * The latest date the calendar lets the user choose, as 'MM/dd/yyyy'. Later days show as unavailable. Typing is
         * not limited, so check typed dates when the form is submitted.
         */
        maxDate?: string;
        /**
         * Highlights the days from start to end in the calendar, each as 'MM/dd/yyyy', as DatePickerRange does.
         *
         * @type {start?: string; end?: string}
         */
        range?: { start?: string; end?: string };
    };

/**
 * An input that lets a customer type a specific date or open the Calendar component to select a date.
 *
 * For a more complete example with field usage, see the DatePickerField component.
 *
 * @example
 *     import { DatePicker } from '@ptrn/react/DatePicker';
 *
 *     () => {
 *         const [fieldDate, setFieldDate] = useState<string>();
 *
 *         return (
 *             <div style={{ width: 320 }}>
 *                 <Field
 *                     controlId="date1"
 *                     helperText="Type the date as mm/dd/yyyy, or pick it from the calendar."
 *                     label="Date"
 *                 >
 *                     <DatePicker id="date1" name="date1" onChange={setFieldDate} required value={fieldDate} />
 *                 </Field>
 *             </div>
 *         );
 *     };
 *
 * @uswds Date picker
 * @name DatePicker
 * @phase Stable
 */
export function DatePicker({
    value,
    onChange,
    disabled,
    readOnly,
    closeCalendarOnChange = true,
    name,
    placeholder,
    invalid,
    required = false,
    size,
    id,
    'aria-label': ariaLabelProp,
    'aria-describedby': ariaDescribedBy,
    'aria-errormessage': ariaErrorMessage,
    minDate,
    maxDate,
    range,
}: DatePickerProps) {
    const [calendarVisible, setCalendarVisible] = useState(false);

    const { elements, floatingStyles } = useFloating({
        placement: 'bottom-start',
        strategy: 'absolute',
        offsetOptions: 4,
        refWidth: false,
    });

    // The field (with its toggle) counts as inside: the toggle's own click closes the calendar.
    useOutsideClick({
        elements: [elements.floating, elements.reference],
        callback: () => setCalendarVisible(false),
        disabled: !calendarVisible,
    });

    const calendarId = `${id}-calendar`;

    // aria-label would win over the Field label, so the default is only for a DatePicker without one.
    const fieldLabelId = useFieldLabelId(id);
    const ariaLabel = ariaLabelProp ?? (fieldLabelId ? undefined : 'Enter or choose date');

    // Without a valid date nothing is selected; the calendar then opens on today by itself.
    const selectedDate = useMemo(() => parseDate(value), [value]);

    return (
        <div
            data-ptrn="date-picker"
            ref={(node) => {
                elements.setReference(node);
            }}
        >
            <Input
                aria-describedby={ariaDescribedBy || undefined}
                aria-errormessage={ariaErrorMessage || undefined}
                aria-label={ariaLabel}
                disabled={disabled || undefined}
                id={id}
                invalid={invalid || undefined}
                name={name}
                onChange={onChange}
                placeholder={placeholder || 'mm/dd/yyyy'}
                readOnly={readOnly}
                required={required}
                showClearButton={false}
                size={size}
                trailing={
                    !disabled &&
                    !readOnly && (
                        <Button
                            icon={<SvgEvent />}
                            iconOnly
                            label="Toggle calendar"
                            onClick={() => setCalendarVisible((prev) => !prev)}
                            variant="tertiary"
                        />
                    )
                }
                value={typeof value === 'string' ? value : ''}
            />
            {calendarVisible && (
                <div
                    aria-label="Choose date"
                    aria-modal="true"
                    data-ptrn="calendar-popup"
                    ref={(node) => elements.setFloating(node)}
                    role="dialog"
                    style={{ ...floatingStyles }}
                >
                    <Calendar
                        focusTrap
                        id={calendarId}
                        maxDate={parseDate(maxDate)}
                        minDate={parseDate(minDate)}
                        onChange={(next) => {
                            if (closeCalendarOnChange) setCalendarVisible(false);
                            onChange(format(next, 'MM/dd/yyyy'));
                        }}
                        range={range && { start: parseDate(range.start), end: parseDate(range.end) }}
                        value={selectedDate}
                    />
                </div>
            )}
        </div>
    );
}
