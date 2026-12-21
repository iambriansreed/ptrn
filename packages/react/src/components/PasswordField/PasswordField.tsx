import { Field, ComposedFieldProps, propsWithAria } from '-/components/Field';
import { Password, PasswordProps } from '-/components/Password';
import { useId } from '-/hooks/useId';

export type PasswordFieldProps = ComposedFieldProps<PasswordProps>;

/**
 * A field wrapper for the Password component.
 *
 * This component takes properties from the FormField and Password components.
 *
 * @example
 *     import { PasswordField } from '@ptrn/react/PasswordField';
 *
 *     () => {
 *         const [value, setValue] = useState<string | undefined>('');
 *
 *         return (
 *             <div style={{ width: 320 }}>
 *                 <PasswordField
 *                     autoComplete="new-password"
 *                     helperText="Use at least 12 characters."
 *                     label="Password"
 *                     name="password"
 *                     onChange={(next) => setValue(next)}
 *                     value={value}
 *                 />
 *             </div>
 *         );
 *     };
 *
 * @name PasswordField
 * @phase Stable
 *
 * @generated
 */
export function PasswordField({
    label,
    helperText,
    labelTrailing,
    errorMessage,
    style,
    id: idProp,
    ...controlProps
}: PasswordFieldProps) {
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
            <Password
                {...propsWithAria({ id, controlProps, errorMessage, helperText })}
                invalid={controlProps.invalid || !!errorMessage}
            />
        </Field>
    );
}
