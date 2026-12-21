import './chip.scss';
import { ReactNode, isValidElement } from 'react';
import { Badge, BadgeProps } from '-/components/Badge';
import { ElementProps } from '-/types/common';

export type BadgeItem = Pick<BadgeProps, 'count' | 'size' | 'surfaceBorder'>;

export type ChipProps = {
    /**
     * Whether the chip is disabled.
     *
     * @default false
     */
    disabled?: boolean;
    /**
     * Whether the chip is flat instead of elevated. If flat, the drop shadow is removed.
     *
     * @default false
     */
    flat?: boolean;
    /**
     * The label of the chip.
     *
     * @example
     *     Chip 1
     *
     * @required
     */
    label: string;
    /** The function to call when the chip is clicked. */
    onClick?: (event: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
    /**
     * Visual indication of whether the chip is currently selected.
     *
     * @default false
     */
    selected?: boolean;
    /**
     * The leading icon of the chip.
     *
     * @type PtrnIcon
     */
    leadingIcon?: ReactNode;
    /**
     * The trailing icon of the chip.
     *
     * You can only have one of the trailing options, trailingIcon **or** trailingBadge. If both are present, the
     * trailingIcon is shown.
     *
     * @type PtrnIcon
     */
    trailingIcon?: ReactNode;
    /**
     * The trailing Badge for use in the ChipFilter.
     *
     * If a trailingIcon is provided, the Badge is **not** shown.
     */
    trailingBadge?: BadgeItem;
};

/**
 * Dynamically generated options that are suggested to the user as responses or prompts.
 *
 * Other button attributes, such as `aria-label`, go on the button.
 *
 * @example
 *     import { Chip } from '@ptrn/react/Chip';
 *
 *     <Chip label="Chip 1" onClick={() => sendSnackbar('Chip clicked')} />;
 *
 * @name Chip
 * @phase Stable
 * @ptrnOnly
 * @uswdsSimilar Tag, Button
 */
export function Chip({
    flat = false,
    disabled = false,
    label,
    selected,
    leadingIcon,
    onClick,
    trailingIcon,
    trailingBadge,
    ...buttonProps
}: ElementProps<ChipProps, 'button', 'children' | 'type'>) {
    return (
        <button
            {...buttonProps}
            // A chip whose selection is managed is a toggle; one without the prop is a plain action.
            aria-pressed={selected === undefined ? undefined : selected}
            data-disabled={disabled || undefined}
            data-flat={flat || undefined}
            data-ptrn="chip"
            data-selected={selected || undefined}
            data-touch-target-parent
            disabled={disabled}
            onClick={disabled ? undefined : onClick}
            type="button"
        >
            {isValidElement(leadingIcon) && (
                <span aria-hidden="true" data-chip-icon>
                    {leadingIcon}
                </span>
            )}
            <span>{label}</span>
            {isValidElement(trailingIcon) && (
                <span aria-hidden="true" data-chip-icon>
                    {trailingIcon}
                </span>
            )}
            {trailingBadge && !trailingIcon && (
                <Badge
                    count={trailingBadge.count}
                    size={trailingBadge.size}
                    surfaceBorder={trailingBadge.surfaceBorder}
                />
            )}
            <span data-touch-target />
        </button>
    );
}
