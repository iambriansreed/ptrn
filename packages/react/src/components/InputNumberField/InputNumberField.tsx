import { Field, ComposedFieldProps, propsWithAria } from '-/components/Field';
import { InputNumber, InputNumberProps } from '-/components/InputNumber';
import { useId } from '-/hooks/useId';

export type InputNumberFieldProps = ComposedFieldProps<InputNumberProps>;

/**
 * A field wrapper for the InputNumber component.
 *
 * This component takes properties from the FormField and InputNumber components.
 *
 * @example
 *     import { InputNumberField } from '@ptrn/react/InputNumberField';
 *
 *     () => {
 *         const [value, setValue] = useState<number | undefined>();
 *
 *         return (
 *             <div style={{ width: 320 }}>
 *                 <InputNumberField
 *                     helperText="Count everyone who needs access."
 *                     label="Team size"
 *                     name="team-size"
 *                     onChange={(next) => setValue(next)}
 *                     value={value}
 *                 />
 *             </div>
 *         );
 *     };
 *
 * @name InputNumberField
 * @phase Stable
 *
 * @generated
 */
export function InputNumberField({
    label,
    helperText,
    labelTrailing,
    errorMessage,
    style,
    id: idProp,
    ...controlProps
}: InputNumberFieldProps) {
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
            <InputNumber
                {...propsWithAria({ id, controlProps, errorMessage, helperText })}
                invalid={controlProps.invalid || !!errorMessage}
            />
        </Field>
    );
}
