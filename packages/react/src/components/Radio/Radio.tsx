import './radio.scss';
import { ChangeEvent } from 'react';
import { ElementProps, FieldControlProps } from '-/types/common';

export type RadioProps = Omit<FieldControlProps<string, ChangeEvent<HTMLInputElement>>, 'onChange' | 'readOnly'> & {
    /**
     * Marks the radio as checked.
     *
     * @default false
     */
    checked?: boolean;
    /**
     * The function to call when the radio is checked.
     *
     * @param checked Whether it is now checked.
     * @param event The input's change event.
     * @required
     */
    onChange: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void;
};

/**
 * A round control that allows users to choose one option from a set. This is the base element: if you use it directly,
 * wrap it in a label. It is more often used inside the RadioOption or RadioGroup component.
 *
 * @example
 *     import { Radio } from '@ptrn/react/Radio';
 *
 *     () => {
 *         const [checked, setChecked] = useState(false);
 *
 *         return (
 *             <Radio
 *                 aria-label="Standard shipping"
 *                 checked={checked}
 *                 name="shipping"
 *                 onChange={setChecked}
 *                 value="standard"
 *             />
 *         );
 *     };
 *
 * @element
 *
 * @uswds Radio buttons
 * @name Radio
 * @phase Utility
 */
export function Radio(props: ElementProps<RadioProps, 'input'>) {
    const { checked = false, invalid, disabled, onChange, ...otherProps } = props;

    return (
        <span data-ptrn="radio">
            <input
                {...otherProps}
                checked={!!checked}
                data-invalid={invalid || undefined}
                disabled={disabled || undefined}
                onChange={(event) => onChange(!!event.target.checked, event)}
                type="radio"
            />
            <span aria-hidden />
        </span>
    );
}
