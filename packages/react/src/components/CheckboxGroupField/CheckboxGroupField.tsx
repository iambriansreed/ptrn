import { CheckboxGroup, CheckboxGroupProps } from '-/components/CheckboxGroup';
import { Fieldset, propsWithAria, ComposedFieldProps } from '-/components/Field';
import { useId } from '-/hooks/useId';

export type CheckboxGroupFieldProps = ComposedFieldProps<CheckboxGroupProps>;

/**
 * A field wrapper for the CheckboxGroup component.
 *
 * This component takes properties from the FormField and CheckboxGroup components.
 *
 * @example
 *     import { CheckboxGroupField } from '@ptrn/react/CheckboxGroupField';
 *
 *     () => {
 *         const [topics, setTopics] = useState<string[]>([]);
 *
 *         return (
 *             <CheckboxGroupField
 *                 helperText="Choose any that apply."
 *                 label="Email me about"
 *                 name="topics"
 *                 onChange={setTopics}
 *                 options={[
 *                     { label: 'Permit updates', value: 'permits' },
 *                     { label: 'Park closures', value: 'closures' },
 *                     { label: 'Events', value: 'events' },
 *                 ]}
 *                 value={topics}
 *             />
 *         );
 *     };
 *
 * @name CheckboxGroupField
 * @phase Stable
 *
 * @generated
 */
export function CheckboxGroupField({
    label,
    helperText,
    labelTrailing,
    errorMessage,
    style,
    id: idProp,
    ...controlProps
}: CheckboxGroupFieldProps) {
    const id = useId(idProp);
    return (
        <Fieldset
            controlId={id}
            errorMessage={errorMessage}
            helperText={helperText}
            label={label}
            labelTrailing={labelTrailing}
            required={controlProps.required}
            style={style}
        >
            {/* An error marks every checkbox invalid, so each one carries aria-errormessage to the alert. */}
            <CheckboxGroup
                {...propsWithAria({ controlProps, id, errorMessage, helperText })}
                invalid={controlProps.invalid || !!errorMessage}
            />
        </Fieldset>
    );
}
