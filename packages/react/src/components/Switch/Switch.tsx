import './switch.scss';
import { ChangeEvent } from 'react';
import { CommonProps } from '-/types/common';

export type SwitchProps = CommonProps<'aria-label' | 'disabled' | 'id' | 'name'> & {
    /** The ids of the elements that describe the switch. */
    'aria-describedby'?: string;
    /**
     * Marks the control as checked.
     *
     * @default false
     */
    checked?: boolean;
    /**
     * The function to call when the control is checked or unchecked.
     *
     * @param checked Whether it is now checked.
     * @param event The input's change event.
     * @required
     */
    onChange: (checked: boolean, event: ChangeEvent<HTMLInputElement>) => void;
    /** The value of the switch. */
    value: string;
};

/**
 * A control that allows users to toggle between two states, usually on and off, and takes effect immediately. This is
 * the base element: if you use it directly, wrap it in a label. It is more often used inside the SwitchOption
 * component.
 *
 * @example
 *     import { Switch } from '@ptrn/react/Switch';
 *
 *     () => {
 *         const [isChecked, setIsChecked] = useState<boolean>(false);
 *
 *         return (
 *             <Switch aria-label="Dark mode" name="dark-mode" value="on" onChange={setIsChecked} checked={isChecked} />
 *         );
 *     };
 *
 * @element
 *
 * @name Switch
 * @phase Stable
 * @ptrnOnly
 * @uswdsSimilar Checkbox
 */
export function Switch({ checked = false, disabled = false, ...props }: SwitchProps) {
    return (
        <span data-ptrn="switch">
            <input
                {...props}
                aria-disabled={disabled || undefined}
                checked={!!checked}
                disabled={disabled || undefined}
                onChange={(event) => props.onChange(!!event.target.checked, event)}
                role="switch"
                type="checkbox"
            />
            <span aria-hidden />
        </span>
    );
}
