import { ListItem } from '-/components/ListItem';
import { SwitchProps, Switch } from '-/components/Switch';
import { useId } from '-/hooks/useId';
import { CommonProps } from '-/types/common';

export type SwitchOptionProps = CommonProps<'style'> &
    SwitchProps & {
        /**
         * The label of the option. Also used as the aria-label of the control; the description describes it.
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
    };

/**
 * A control that allows users to choose one or more items from a list or turn a feature on or off.
 *
 * If only a switch is needed, consider using the Switch component directly.
 *
 * @example
 *     import { SwitchOption } from '@ptrn/react/SwitchOption';
 *
 *     () => {
 *         const [alerts, setAlerts] = useState(true);
 *
 *         return (
 *             <SwitchOption
 *                 checked={alerts}
 *                 description="We text you when a park you follow closes."
 *                 label="Closure alerts"
 *                 name="alerts"
 *                 onChange={setAlerts}
 *                 value="on"
 *             />
 *         );
 *     };
 *
 * @name SwitchOption
 * @phase Stable
 * @ptrnOnly
 * @uswdsSimilar Checkbox
 */
export function SwitchOption({ label: labelProp, description, disabled, style, ...switchProps }: SwitchOptionProps) {
    // The label names the control and the description describes it, so a screen reader reads the name alone and the
    // description after it, as it does for any field's help text.
    const itemId = useId();
    const describedBy =
        [switchProps['aria-describedby'], description && `${itemId}-sub-text`].filter(Boolean).join(' ') || undefined;

    return (
        <ListItem
            aria-disabled={disabled || undefined}
            as="label"
            id={itemId}
            label={labelProp}
            leading={
                <Switch {...switchProps} aria-describedby={describedBy} aria-label={labelProp} disabled={disabled} />
            }
            owner="switch-option"
            style={style}
            subText={description}
            width="hug"
        />
    );
}
