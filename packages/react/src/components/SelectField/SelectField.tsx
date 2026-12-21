import { Field, ComposedFieldProps, propsWithAria } from '-/components/Field';
import { Select, SelectProps } from '-/components/Select';
import { useId } from '-/hooks/useId';

export type SelectFieldProps = ComposedFieldProps<SelectProps>;

/**
 * A field wrapper for the Select component.
 *
 * This component takes properties from the FormField and Select components.
 *
 * @example
 *     import { SelectField } from '@ptrn/react/SelectField';
 *
 *     () => {
 *         const OPTIONS = [
 *             { label: 'Email', value: 'email' },
 *             { label: 'Phone', value: 'phone' },
 *             { label: 'Mail', value: 'mail' },
 *         ];
 *         const [value, setValue] = useState<string | undefined>();
 *
 *         return (
 *             <div style={{ width: 320 }}>
 *                 <SelectField
 *                     helperText="You can change this later."
 *                     label="Contact method"
 *                     name="contact-method"
 *                     onChange={setValue}
 *                     options={OPTIONS}
 *                     value={value}
 *                 />
 *             </div>
 *         );
 *     };
 *
 * @name SelectField
 * @phase Stable
 *
 * @generated
 */
export function SelectField({
    label,
    helperText,
    labelTrailing,
    errorMessage,
    style,
    id: idProp,
    ...controlProps
}: SelectFieldProps) {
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
            <Select
                {...propsWithAria({ id, controlProps, errorMessage, helperText })}
                invalid={controlProps.invalid || !!errorMessage}
            />
        </Field>
    );
}
