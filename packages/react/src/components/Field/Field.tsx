import './field.scss';
import { ReactNode, useMemo } from 'react';
import { FieldAriaContext, FieldControlIdContext } from './context';
import { labelledById, errorMessageId, describedById } from './utils';
import { InlineAlert } from '-/components/InlineAlert';
import { CommonProps } from '-/types/common';

/**
 * Props for Composed Field components.
 *
 * These are props that combine FieldProps with the props of a specific control component.
 */
export type ComposedFieldProps<P extends Record<string, unknown>> = Omit<FieldProps, 'children' | 'controlId'> &
    Omit<P, keyof FieldProps>;

export type FieldProps = CommonProps<'style'> & {
    /** Displays an error message and marks the field as invalid. */
    errorMessage?: string;
    /**
     * The label of the field.
     *
     * @required
     */
    label: string;
    /**
     * This text provides additional context or instructions for the field.
     *
     * If an errorMessage is present, the helperText will not be displayed.
     */
    helperText?: string;
    /** The trailing element of the label. */
    labelTrailing?: string;
    /** Marks the field as required. */
    required?: boolean;
    /**
     * The children of the field. This should be a control such as DatePicker, Input, InputNumber, InputPhone, Password,
     * Select, Textarea, or TimePicker.
     *
     * @required
     */
    children: ReactNode;
    /**
     * The id attribute of the form control rendered in children (for example Input, Select or Textarea). Used to
     * associate the label (htmlFor) with the control for accessibility. Must exactly match the control's id.
     *
     * The control with this id is then named by the label: through htmlFor for a native input, and through
     * aria-labelledby for Select, TimePicker and OTPInput. A default aria-label (DatePicker, InputNumber, InputPhone)
     * is left out; an aria-label passed to the control still wins over the label.
     *
     * @required
     */
    controlId: string;
};

/**
 * Wrapper component for form controls.
 *
 * Children should be one of the following: DatePicker, Input, InputNumber, InputPhone, Password, Select, Textarea,
 * RadioGroup, CheckboxGroup, or TimePicker.
 *
 * @example
 *     import { Input } from '@ptrn/react/Input';
 *     import { Field } from '@ptrn/react/Field';
 *
 *     () => {
 *         const [state, setState] = useState<string | undefined>(undefined);
 *
 *         return (
 *             <Field
 *                 controlId="example-control-id"
 *                 helperText="Use a short name your team will recognize."
 *                 label="Project name"
 *             >
 *                 <Input
 *                     id="example-control-id"
 *                     name="example-text"
 *                     onChange={(next) => {
 *                         setState(next);
 *                     }}
 *                     value={state}
 *                 />
 *             </Field>
 *         );
 *     };
 *
 * @uswds Form
 * @name Field
 * @phase Utility
 */
export function Field({
    children,
    label,
    helperText,
    labelTrailing,
    errorMessage,
    required,
    controlId: id,
    ...props
}: FieldProps) {
    // The error shows in place of the helper text, so an error leaves no description to point at.
    const aria = useMemo(
        () => ({
            describedBy: helperText && !errorMessage ? describedById(id) : undefined,
            errorMessage: errorMessage ? errorMessageId(id) : undefined,
        }),
        [errorMessage, helperText, id],
    );

    return (
        <div {...props} data-ptrn-utility="field">
            <label data-field-label htmlFor={id} id={labelledById(id)}>
                <span>{label}</span>
                {required && <span data-required>{' (Required)'}</span>}
                {labelTrailing && (
                    <span aria-hidden data-trailing>
                        {labelTrailing}
                    </span>
                )}
            </label>
            <FieldControlIdContext.Provider value={id}>
                <FieldAriaContext.Provider value={aria}>{children}</FieldAriaContext.Provider>
            </FieldControlIdContext.Provider>
            {errorMessage ? (
                <InlineAlert id={errorMessageId(id)} label={errorMessage} owner="field-error" variant="error" />
            ) : (
                helperText && (
                    <p data-field-description id={describedById(id)}>
                        {helperText}
                    </p>
                )
            )}
        </div>
    );
}
