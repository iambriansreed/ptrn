import { Field, ComposedFieldProps, propsWithAria } from '-/components/Field';
import { InputPhone, InputPhoneProps } from '-/components/InputPhone';
import { useId } from '-/hooks/useId';

export type InputPhoneFieldProps = ComposedFieldProps<InputPhoneProps>;

/**
 * A field wrapper for the InputPhone component.
 *
 * This component takes properties from the FormField and InputPhone components.
 *
 * @example
 *     import { InputPhoneField } from '@ptrn/react/InputPhoneField';
 *
 *     () => {
 *         const [value, setValue] = useState<string | undefined>();
 *
 *         return (
 *             <div style={{ width: 320 }}>
 *                 <InputPhoneField
 *                     autoComplete="tel"
 *                     helperText="Include the area code."
 *                     initialCountryCode="US"
 *                     label="Phone number"
 *                     name="phone"
 *                     onChange={setValue}
 *                     value={value}
 *                 />
 *             </div>
 *         );
 *     };
 *
 * @name InputPhoneField
 * @phase Stable
 *
 * @generated
 */
export function InputPhoneField({
    label,
    helperText,
    labelTrailing,
    errorMessage,
    style,
    id: idProp,
    ...controlProps
}: InputPhoneFieldProps) {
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
            <InputPhone
                {...propsWithAria({ id, controlProps, errorMessage, helperText })}
                invalid={controlProps.invalid || !!errorMessage}
            />
        </Field>
    );
}
