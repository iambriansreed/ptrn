import { ListItem } from '-/components/ListItem';
import { RadioProps, Radio } from '-/components/Radio';
import { useId } from '-/hooks/useId';

export type RadioOptionProps = RadioProps & {
    /** The label of the option. Also used as the aria-label of the control; the description describes it. */
    label: string;
    /** The description of the option. */
    description?: string;
};

/**
 * A control that allows users to choose one option from a list.
 *
 * If only a radio button is needed, consider using the Radio component directly.
 *
 * @example
 *     import { RadioOption } from '@ptrn/react/RadioOption';
 *
 *     () => {
 *         const [checked, setChecked] = useState(false);
 *
 *         return (
 *             <RadioOption
 *                 checked={checked}
 *                 description="Arrives in 5 to 7 business days."
 *                 label="Standard shipping"
 *                 name="shipping"
 *                 onChange={setChecked}
 *                 value="standard"
 *             />
 *         );
 *     };
 *
 * @uswds Radio buttons
 * @name RadioOption
 * @phase Utility
 */
export function RadioOption({ label: labelProp, description, disabled, ...radioProps }: RadioOptionProps) {
    // The label names the control and the description describes it, so a screen reader reads the name alone and the
    // description after it, as it does for any field's help text.
    const itemId = useId();
    const describedBy =
        [radioProps['aria-describedby'], description && `${itemId}-sub-text`].filter(Boolean).join(' ') || undefined;
    return (
        <ListItem
            aria-disabled={disabled || undefined}
            as="label"
            id={itemId}
            label={labelProp}
            leading={
                <Radio {...radioProps} aria-describedby={describedBy} aria-label={labelProp} disabled={disabled} />
            }
            owner="radio-option"
            subText={description}
            truncate={false}
            width="hug"
        />
    );
}
