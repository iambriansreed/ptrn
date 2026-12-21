import { Field, ComposedFieldProps, propsWithAria } from '-/components/Field';
import { Input, InputProps } from '-/components/Input';
import { useId } from '-/hooks/useId';

export type InputFieldProps = ComposedFieldProps<InputProps>;

/**
 * A field wrapper for the Input component.
 *
 * This component takes properties from the FormField and Input components.
 *
 * @example
 *     import { InputField } from '@ptrn/react/InputField';
 *
 *     () => {
 *         const [value, setValue] = useState<string>();
 *
 *         return (
 *             <div style={{ width: 320 }}>
 *                 <InputField
 *                     autoComplete="email"
 *                     helperText="We send the receipt to this address."
 *                     label="Email"
 *                     name="email"
 *                     onChange={setValue}
 *                     value={value}
 *                 />
 *             </div>
 *         );
 *     };
 *
 * @name InputField
 * @phase Stable
 *
 * @generated
 */
export function InputField({
    label,
    helperText,
    labelTrailing,
    errorMessage,
    style,
    id: idProp,
    ...controlProps
}: InputFieldProps) {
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
            <Input
                {...propsWithAria({ id, controlProps, errorMessage, helperText })}
                invalid={controlProps.invalid || !!errorMessage}
            />
        </Field>
    );
}
