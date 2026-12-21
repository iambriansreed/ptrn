import { ListItem } from '-/components/ListItem';
import { RadioProps, Radio } from '-/components/Radio';

export type RadioOptionProps = RadioProps & {
    /** The label of the option. Also used as the aria-label of the control. */
    label: string;
    /** The description of the option. */
    description?: string;
};

/**
 * A control that allows users to choose one option from a list.
 *
 * If only a radio button is needed, consider using the Radio component directly.
 *
 * @uswds Radio buttons
 * @name RadioOption
 * @phase Utility
 */
export function RadioOption({ label: labelProp, description, disabled, ...radioProps }: RadioOptionProps) {
    const ariaLabel = description ? `${labelProp} - ${description}` : labelProp;
    return (
        <ListItem
            aria-disabled={disabled || undefined}
            as="label"
            label={labelProp}
            leading={<Radio {...radioProps} aria-label={ariaLabel} disabled={disabled} />}
            owner="radio-option"
            subText={description}
            truncate={false}
            width="hug"
        />
    );
}
