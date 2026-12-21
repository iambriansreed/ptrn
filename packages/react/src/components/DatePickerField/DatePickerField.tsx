import { DatePicker, DatePickerProps } from '-/components/DatePicker';
import { Field, ComposedFieldProps, propsWithAria } from '-/components/Field';
import { useId } from '-/hooks/useId';

export type DatePickerFieldProps = ComposedFieldProps<DatePickerProps>;

/**
 * A field wrapper for the DatePicker component.
 *
 * This component takes properties from the FormField and DatePicker components.
 *
 * @example
 *     import { DatePickerField } from '@ptrn/react/DatePickerField';
 *
 *     () => {
 *         const [value, setValue] = useState<string>();
 *
 *         return (
 *             <div style={{ width: 320 }}>
 *                 <DatePickerField
 *                     helperText="Type the date as mm/dd/yyyy, or pick it from the calendar."
 *                     label="Start date"
 *                     name="start-date"
 *                     onChange={setValue}
 *                     value={value}
 *                 />
 *             </div>
 *         );
 *     };
 *
 * @name DatePickerField
 * @phase Stable
 *
 * @generated
 */
export function DatePickerField({
    label,
    helperText,
    labelTrailing,
    errorMessage,
    style,
    id: idProp,
    ...controlProps
}: DatePickerFieldProps) {
    const id = useId(idProp);
    return (
        <Field
            controlId={id}
            errorMessage={errorMessage}
            helperText={helperText}
            label={label}
            labelTrailing={labelTrailing}
            required={controlProps.required}
            style={style}
        >
            {/* An error marks the control invalid: aria-invalid on what the label names, and the error style. */}
            <DatePicker
                {...propsWithAria({ id, controlProps, errorMessage, helperText })}
                invalid={controlProps.invalid || !!errorMessage}
            />
        </Field>
    );
}
