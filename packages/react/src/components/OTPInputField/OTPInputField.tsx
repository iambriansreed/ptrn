import { Field, ComposedFieldProps, propsWithAria } from '-/components/Field';
import { OTPInput, OTPInputProps } from '-/components/OTPInput';
import { useId } from '-/hooks/useId';

export type OTPInputFieldProps = ComposedFieldProps<OTPInputProps>;

/**
 * A field wrapper for the OTPInput component.
 *
 * This component takes properties from the FormField and OTPInput components.
 *
 * @example
 *     import { OTPInputField } from '@ptrn/react/OTPInputField';
 *
 *     () => {
 *         const [code, setCode] = useState<string>();
 *
 *         return (
 *             <div style={{ width: 320 }}>
 *                 <OTPInputField
 *                     defaultValue=""
 *                     helperText="Enter the 6-digit code we sent to your phone."
 *                     label="Verification code"
 *                     length={6}
 *                     name="verification-code"
 *                     onChange={setCode}
 *                 />
 *             </div>
 *         );
 *     };
 *
 * @name OTPInputField
 * @phase Stable
 *
 * @generated
 */
export function OTPInputField({
    label,
    helperText,
    labelTrailing,
    errorMessage,
    style,
    id: idProp,
    ...controlProps
}: OTPInputFieldProps) {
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
            <OTPInput
                {...propsWithAria({ id, controlProps, errorMessage, helperText })}
                invalid={controlProps.invalid || !!errorMessage}
            />
        </Field>
    );
}
