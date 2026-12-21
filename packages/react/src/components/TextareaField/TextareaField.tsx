import { Field, ComposedFieldProps, propsWithAria } from '-/components/Field';
import { Textarea, TextareaProps } from '-/components/Textarea';
import { useId } from '-/hooks/useId';

export type TextareaFieldProps = ComposedFieldProps<TextareaProps>;

/**
 * A field wrapper for the Textarea component.
 *
 * This component takes properties from the FormField and Textarea components.
 *
 * @example
 *     import { TextareaField } from '@ptrn/react/TextareaField';
 *
 *     () => {
 *         const [value, setValue] = useState<string | undefined>('');
 *
 *         return (
 *             <div style={{ width: 320 }}>
 *                 <TextareaField
 *                     helperText="Include as much detail as you can."
 *                     label="Message"
 *                     name="message"
 *                     onChange={setValue}
 *                     value={value}
 *                 />
 *             </div>
 *         );
 *     };
 *
 * @name TextareaField
 * @phase Stable
 *
 * @generated
 */
export function TextareaField({
    label,
    helperText,
    labelTrailing,
    errorMessage,
    style,
    id: idProp,
    ...controlProps
}: TextareaFieldProps) {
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
            <Textarea
                {...propsWithAria({ id, controlProps, errorMessage, helperText })}
                invalid={controlProps.invalid || !!errorMessage}
            />
        </Field>
    );
}
