import './toggle-option.scss';
import { ReactElement } from 'react';
import { ListItem, ListItemProps } from '-/components/ListItem';
import { CommonProps } from '-/types/common';

export type ToggleOptionControlProps<T extends { 'aria-label'?: string }> = Omit<T, 'aria-label'> &
    Pick<ToggleOptionProps, 'description' | 'label'>;

export type ToggleOptionProps = CommonProps<'disabled'> &
    Omit<ListItemProps, 'as' | 'label' | 'leading' | 'subtext' | 'trailing'> & {
        /**
         * The label of the option. Also used as the aria-label of the control.
         *
         * @required
         */
        label: string;
        /**
         * The description of the option.
         *
         * @type multiline
         */
        description?: string;
        /** The control element to use. */
        children?: ReactElement;
    };

/**
 * A utility component that wraps a checkbox, radio or switch.
 *
 * @example
 *     import { ToggleOption } from '@ptrn/react/ToggleOption';
 *     import { Checkbox } from '@ptrn/react/Checkbox';
 *
 *     () => {
 *         const [remember, setRemember] = useState(false);
 *
 *         return (
 *             <ToggleOption description="Stay signed in on this device for 30 days." label="Remember me">
 *                 <Checkbox checked={remember} name="remember" onChange={setRemember} value="yes" />
 *             </ToggleOption>
 *         );
 *     };
 *
 * @name ToggleOption
 * @phase Utility
 */
export function ToggleOption({ label, description, children, disabled, ...props }: ToggleOptionProps) {
    return (
        <ListItem
            {...props}
            aria-disabled={disabled || undefined}
            as="label"
            label={label}
            leading={children}
            owner="toggle-option"
            subText={description}
            width="hug"
        />
    );
}
