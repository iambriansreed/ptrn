import './field.scss';

import { FieldProps } from './Field';
import { FieldControlIdContext } from './context';
import { labelledById, errorMessageId, describedById } from './utils';
import { InlineAlert } from '-/components/InlineAlert';

/**
 * Wrapper component for form controls.
 *
 * Children should be one of the following: DatePicker, Input, InputNumber, InputPhone, Password, Select, Textarea,
 * RadioGroup, CheckboxGroup, or TimePicker.
 *
 * @example
 *     import { Input } from '@ptrn/react/Input';
 *     import { Fieldset } from '@ptrn/react/Field';
 *
 *     () => {
 *         const [state, setState] = useState<string | undefined>(undefined);
 *         const [error, setError] = useState<string | undefined>(undefined);
 *
 *         return (
 *             <Fieldset
 *                 label="Project details"
 *                 helperText="You can change these later in settings."
 *                 errorMessage={error}
 *                 required
 *             >
 *                 <Input
 *                     aria-label="Project name"
 *                     name="example-text"
 *                     onChange={(next) => {
 *                         setState(next);
 *                     }}
 *                     value={state}
 *                 />
 *             </Fieldset>
 *         );
 *     };
 *
 * @name Fieldset
 * @phase Utility
 */
export function Fieldset({
    children,
    label,
    helperText,
    labelTrailing,
    errorMessage,
    required,
    controlId: id,
    ...props
}: FieldProps) {
    return (
        <div {...props} data-ptrn-utility="field">
            <fieldset role="group">
                <legend>
                    <span data-field-label id={labelledById(id)}>
                        <span>{label}</span>
                        {required && <span data-required>{' (Required)'}</span>}
                        {labelTrailing && (
                            <span aria-hidden data-trailing>
                                {labelTrailing}
                            </span>
                        )}
                    </span>
                </legend>
                {/* A control whose id is controlId (DateMemorable, say) is named by the legend, as one in a Field is. */}
                <FieldControlIdContext.Provider value={id}>{children}</FieldControlIdContext.Provider>
                {errorMessage ? (
                    <InlineAlert id={errorMessageId(id)} label={errorMessage} owner="field-error" variant="error" />
                ) : (
                    helperText && (
                        <p data-field-description id={describedById(id)}>
                            {helperText}
                        </p>
                    )
                )}
            </fieldset>
        </div>
    );
}
