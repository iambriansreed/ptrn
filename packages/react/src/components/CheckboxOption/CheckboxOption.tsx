import { CheckboxProps, Checkbox } from '-/components/Checkbox';
import { ListItem } from '-/components/ListItem';
import { CommonProps } from '-/types/common';

export type CheckboxOptionProps = CheckboxProps &
    CommonProps<'style'> & {
        /**
         * The label of the option. Also used as the aria-label of the control.
         *
         * @example
         *     Subscribe to the newsletter
         *
         * @required
         */
        label: string;
        /**
         * The description of the option.
         *
         * @example
         *     One email a week. You can unsubscribe at any time.
         *
         * @type multiline
         */
        description?: string;
    };

/**
 * A control that allows users to choose one or more items from a list or turn a feature on or off.
 *
 * If only a Checkbox is needed, consider using the Checkbox component directly.
 *
 * @example
 *     import { CheckboxOption } from '@ptrn/react/CheckboxOption';
 *
 *     () => {
 *         const [checked, setChecked] = useState(false);
 *
 *         return (
 *             <CheckboxOption
 *                 checked={checked}
 *                 description="One email a week. You can unsubscribe at any time."
 *                 label="Subscribe to the newsletter"
 *                 name="newsletter"
 *                 onChange={(nextChecked, event) => {
 *                     setChecked(nextChecked);
 *                 }}
 *                 value="subscribed"
 *             />
 *         );
 *     };
 *
 * @uswds Checkbox
 * @name CheckboxOption
 * @phase Stable
 */
export function CheckboxOption({
    label: labelProp,
    description,
    disabled,
    style,
    ...checkboxProps
}: CheckboxOptionProps) {
    const ariaLabel = description ? `${labelProp} - ${description}` : labelProp;
    return (
        <ListItem
            aria-disabled={disabled || undefined}
            as="label"
            label={labelProp}
            leading={<Checkbox {...checkboxProps} aria-label={ariaLabel} disabled={disabled} />}
            owner="checkbox-option"
            style={style}
            subText={description}
            truncate={false}
            width="hug"
        />
    );
}
