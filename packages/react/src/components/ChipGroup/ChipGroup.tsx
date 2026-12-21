import './chip-group.scss';

import { ComponentProps } from 'react';
import { Chip } from '-/components/Chip';

export type ChipGroupProps = {
    /**
     * Controls the overflow behavior of the chip group. If set to `scroll`, the chip group will be scrollable
     * horizontally. If set to `wrap`, the chip group will wrap to multiple lines as needed.
     *
     * @default wrap
     */
    overflow?: 'scroll' | 'wrap';
    /** Only Chip components should be used as items. */
    items?: ComponentProps<typeof Chip>[];
    /** Names the group. With it (or aria-labelledby) the chips are wrapped in a named role="group". */
    'aria-label'?: string;
    /** The id of an element that names the group. With it the chips are wrapped in a named role="group". */
    'aria-labelledby'?: string;
};
/**
 * A component that manages the layout of a group of chips.
 *
 * @example
 *     import { ChipGroup } from '@ptrn/react/ChipGroup';
 *
 *     <ChipGroup
 *         overflow="scroll"
 *         items={[
 *             { label: 'Chip 1', leadingIcon: <SvgLightbulb />, onClick: () => {}, trailingIcon: <SvgChevronRight /> },
 *             { label: 'Chip 2', leadingIcon: <SvgLocalCafe />, onClick: () => {}, trailingIcon: <SvgChevronRight /> },
 *             { label: 'Chip 3', leadingIcon: <SvgHearing />, onClick: () => {}, trailingIcon: <SvgClose /> },
 *         ]}
 *     />;
 *
 * @name ChipGroup
 * @phase Stable
 * @ptrnOnly
 * @uswdsSimilar Button group
 */
export function ChipGroup({
    overflow = 'wrap',
    items,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
}: ChipGroupProps) {
    const named = !!(ariaLabel || ariaLabelledBy);
    return (
        <div
            aria-label={ariaLabel || undefined}
            aria-labelledby={ariaLabelledBy || undefined}
            data-ptrn="chip-group"
            data-scroll={overflow === 'scroll' || undefined}
            role={named ? 'group' : undefined}
        >
            {items?.length ? items.map((item, idx) => <Chip {...item} key={item.label ?? idx} />) : null}
        </div>
    );
}
