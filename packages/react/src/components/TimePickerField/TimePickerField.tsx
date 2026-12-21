import { Field, ComposedFieldProps, propsWithAria } from '-/components/Field';
import { TimePicker, TimePickerProps } from '-/components/TimePicker';
import { useId } from '-/hooks/useId';

export type TimePickerFieldProps = ComposedFieldProps<TimePickerProps>;

/**
 * A field wrapper for the TimePicker component.
 *
 * This component takes properties from the FormField and TimePicker components.
 *
 * @example
 *     import { TimePickerField } from '@ptrn/react/TimePickerField';
 *
 *     () => {
 *         const [value, setValue] = useState<string | undefined>('');
 *
 *         return (
 *             <div style={{ width: 320 }}>
 *                 <TimePickerField
 *                     helperText="Times are in your local time zone."
 *                     label="Arrival time"
 *                     name="arrival-time"
 *                     onChange={setValue}
 *                     value={value}
 *                 />
 *             </div>
 *         );
 *     };
 *
 * @name TimePickerField
 * @phase Stable
 *
 * @generated
 */
export function TimePickerField({
    label,
    helperText,
    labelTrailing,
    errorMessage,
    style,
    id: idProp,
    ...controlProps
}: TimePickerFieldProps) {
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
            <TimePicker
                {...propsWithAria({ id, controlProps, errorMessage, helperText })}
                invalid={controlProps.invalid || !!errorMessage}
            />
        </Field>
    );
}
